
cat > update-upgrade-recommendations.py <<'PY'
from pathlib import Path
import re
import shutil

path = Path("assets/partpilot.html")

if not path.exists():
    raise SystemExit("ERROR: assets/partpilot.html was not found.")

html = path.read_text(encoding="utf-8")

backup = path.with_name("partpilot.html.before-upgrade-recommendations")
shutil.copy2(path, backup)

start = html.find("function renderLocalRecommendations(")
end = html.find("function savePC()", start)

if start == -1 or end == -1:
    raise SystemExit("ERROR: Could not locate the recommendation functions. Original file was not changed.")

replacement = r'''
function loadUpgradeBestPrice(id, model) {
  const target = document.getElementById(id);
  if (!target) return;

  fetch(API_BASE + "/prices?q=" + encodeURIComponent(model), {
    headers: { "Accept": "application/json" }
  })
  .then(response => {
    if (!response.ok) throw new Error("Price lookup failed");
    return response.json();
  })
  .then(data => {
    const products = Array.isArray(data.products) ? data.products : [];

    const prices = products.map(product => {
      const raw = product.price ??
        product.displayed_price ??
        product.amount ??
        product.current_price;

      if (raw == null) return null;

      const number = typeof raw === "number"
        ? raw
        : Number(String(raw).replace(/[^0-9.]/g, ""));

      return Number.isFinite(number) && number > 0 ? number : null;
    }).filter(price => price !== null);

    if (!target.isConnected) return;

    if (!prices.length) {
      target.textContent = "Price unavailable";
      return;
    }

    const lowest = Math.min(...prices);

    target.textContent = "From " +
      new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: "AUD"
      }).format(lowest);

  })
  .catch(() => {
    if (target.isConnected) {
      target.textContent = "Price unavailable";
    }
  });
}

function selectUpgradeForPriceSearch(model) {
  const input = document.getElementById("product");

  if (!input || !model) return;

  showTab("prices");

  input.value = model;

  const results = document.getElementById("priceResults");
  if (results) results.innerHTML = "";

  priceSearch();
}

function renderLocalRecommendations(result, selected, budget, mode, missing) {
  const esc = value => escapeHTML(String(value ?? ""));

  const recommendations = Array.isArray(result.componentRecommendations)
    ? result.componentRecommendations
    : [];

  const groups = recommendations.map(group => ({
    component: group.component,
    options: Array.isArray(group.options) ? group.options.slice(0, 3) : []
  }));

  // RAM recommendations are generated only when both the installed
  // capacity and DDR generation can be identified.
  const ramText = String(
    document.getElementById("ram")?.value || ""
  );

  const ramCapacityMatch = ramText.match(/(\d+)\s*gb/i);
  const ramDdrMatch = ramText.match(/ddr\s*([45])/i);

  const ramCapacity = ramCapacityMatch
    ? Number(ramCapacityMatch[1])
    : null;

  const ramGeneration = ramDdrMatch
    ? "DDR" + ramDdrMatch[1]
    : null;

  const selectedNames = (selected || []).map(value =>
    String(value).toLowerCase()
  );

  if (
    selectedNames.includes("ram") &&
    ramCapacity !== null &&
    ramGeneration
  ) {
    const ramOptions = [];

    [8, 16].forEach(capacity => {
      if (capacity <= ramCapacity) return;

      ramOptions.push({
        model: capacity + "GB " + ramGeneration +
          " desktop RAM kit",
        role: "RAM capacity upgrade",
        performanceScore: capacity,
        score: capacity === 16 ? 9 : 7,
        compatibility:
          "Matches the DDR generation of your installed RAM. " +
          "Verify motherboard maximum capacity, slots and memory configuration."
      });
    });

    if (ramOptions.length) {
      groups.push({
        component: "RAM",
        options: ramOptions.slice(0, 3)
      });
    }
  }

  if (!groups.length) {
    return '<p class="muted">No upgrade options could be identified from the entered hardware.</p>';
  }

  let html = '<div class="upgrade-recommendations">';

  let optionCounter = 0;

  groups.forEach(group => {
    const options = group.options || [];

    if (!options.length) return;

    const category = String(group.component || "Component");

    html += '<details class="price-card upgrade-category">';
    html += '<summary style="cursor:pointer;font-weight:700;padding:8px">';
    html += esc(category) + ' upgrades (' + options.length + ')';
    html += '</summary>';

    options.forEach(option => {
      const model = String(option.model || "Unknown component");
      const performance = Number(option.performanceScore || 0);

      const db = window.PartPilotEngine?.database || {};

      let catalogue = [];

      if (category.toLowerCase() === "cpu") {
        catalogue = db.cpus || [];
      } else if (category.toLowerCase() === "gpu") {
        catalogue = db.gpus || [];
      }

      const maximum = catalogue.length
        ? Math.max(...catalogue.map(item => Number(item.score) || 0))
        : 16;

      const rating = Math.max(
        1,
        Math.min(10, Math.round((performance / (maximum || 1)) * 100) / 10)
      );

      const percentage = Math.round(rating * 10);

      const id = "upgrade-price-" + (++optionCounter);

      const encodedModel = encodeURIComponent(model).replace(/'/g, "%27");

      html += '<div class="check-row" style="margin-top:12px;padding:12px">';

      html += '<strong>' + esc(model) + '</strong>';

      html += '<div style="display:flex;align-items:center;gap:8px;margin-top:9px">';
      html += '<span style="font-size:13px">Performance rating</span>';
      html += '<b>' + rating.toFixed(1) + '/10</b>';
      html += '</div>';

      html += '<div style="height:8px;background:#263650;border-radius:8px;overflow:hidden;margin:7px 0 12px">';
      html += '<div style="height:100%;width:' + percentage + '%;background:#35bd83;border-radius:8px"></div>';
      html += '</div>';

      html += '<div style="font-size:13px;margin-bottom:12px">';
      html += '<b>Best available price:</b> ';
      html += '<span id="' + id + '">Checking prices...</span>';
      html += '</div>';

      html += '<button type="button" class="btn" onclick="selectUpgradeForPriceSearch(decodeURIComponent(\'' +
        encodedModel + '\'))">';
      html += 'Compare prices';
      html += '</button>';

      if (option.compatibility) {
        html += '<p class="muted" style="font-size:12px;margin-top:9px">' +
          esc(option.compatibility) + '</p>';
      }

      html += '</div>';

      // Look up the lowest available Australian catalogue price.
      setTimeout(() => loadUpgradeBestPrice(id, model), 0);
    });

    html += '</details>';
  });

  html += '</div>';

  const warnings = Array.isArray(result.compatibilityWarnings)
    ? result.compatibilityWarnings
    : [];

  if (warnings.length) {
    html += '<details class="notice" style="margin-top:12px">';
    html += '<summary style="cursor:pointer">Compatibility notes</summary>';

    warnings.forEach(warning => {
      html += '<p>' + esc(
        typeof warning === "string"
          ? warning
          : warning.message || warning.warning || ""
      ) + '</p>';
    });

    html += '</details>';
  }

  return html;
}

async function researchSpecifications() {
  const fields = [
    "cpu",
    "gpu",
    "motherboard",
    "ram",
    "cooler",
    "storage",
    "psu",
    "case"
  ];

  const parts = fields
    .map(type => ({
      type,
      model: document.getElementById(type).value.trim()
    }))
    .filter(item => item.model);

  const status = document.getElementById("researchStatus");
  const output = document.getElementById("researchResults");
  const button = document.getElementById("researchButton");

  if (!parts.length) {
    status.textContent = "Enter at least one component first.";
    return;
  }

  if (!window.PartPilotEngine) {
    status.textContent = "The local hardware engine could not be loaded.";
    return;
  }

  button.disabled = true;
  button.textContent = "Analysing...";
  status.textContent = "";
  output.innerHTML = "";

  try {
    const build = Object.fromEntries(
      parts.map(({ type, model }) => [type, model])
    );

    const selected = parts.map(item => item.type.toUpperCase());

    const result = window.PartPilotEngine.analyse(build, selected);

    output.innerHTML = renderLocalRecommendations(
      result,
      selected,
      null,
      null,
      []
    );

  } catch (error) {
    status.textContent = "Research failed: " + error.message;

  } finally {
    button.disabled = false;
    button.textContent = "Research my PC specifications";
  }
}

'''

html = html[:start] + replacement + html[end:]

path.write_text(html, encoding="utf-8")

print("Upgrade recommendations successfully updated.")
print("Backup saved as:", backup)
PY

python update-upgrade-recommendations.py

