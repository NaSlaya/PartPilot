import fs from "node:fs";

const htmlPath = "assets/partpilot.html";
let html = fs.readFileSync("assets/partpilot.html.before-local-engine", "utf8");

const renderer = `
function renderLocalRecommendations(result, selected, budget, mode, missing) {
  const esc = value => escapeHTML(String(value ?? ""));
  let html = '<h3>Local hardware analysis</h3>';
  html += '<p class="muted">Generated on your device using PartPilot hardware database v' +
    esc(result.databaseVersion) + '. No AI request was used.</p>';

  if (selected && selected.length) {
    html += '<p><b>Components analysed:</b> ' + selected.map(esc).join(', ') + '</p>';
  }
  if (budget) {
    html += '<p><b>Upgrade budget:</b> $' +
      Number(budget).toLocaleString('en-AU') + ' AUD</p>';
  }
  if (mode) {
    html += '<p><b>Priority:</b> ' + esc(mode) + '</p>';
  }
  if (missing && missing.length) {
    html += '<div class="notice">Enter the current models for: ' +
      missing.map(esc).join(', ') +
      '. Recommendations for these components may be limited.</div>';
  }

  const bottlenecks = Array.isArray(result.possibleBottlenecks)
    ? result.possibleBottlenecks : [];
  const recommendations = Array.isArray(result.componentRecommendations)
    ? result.componentRecommendations : [];
  const warnings = Array.isArray(result.compatibilityWarnings)
    ? result.compatibilityWarnings : [];
  const unknown = Array.isArray(result.unknownComponents)
    ? result.unknownComponents : [];

  html += '<h3>Possible upgrade priorities</h3>';
  if (bottlenecks.length) {
    bottlenecks.forEach(item => {
      html += '<article class="price-card"><h3>' +
        esc(item.component || 'Component') + '</h3>';
      if (item.severity) html += '<p><b>Priority:</b> ' + esc(item.severity) + '</p>';
      if (item.reason) html += '<p>' + esc(item.reason) + '</p>';
      if (item.upgrade) html += '<p><b>Upgrade direction:</b> ' + esc(item.upgrade) + '</p>';
      html += '</article>';
    });
  } else {
    html += '<p>No major upgrade priority was identified from the known hardware.</p>';
  }

  html += '<h3>Recommended component upgrades</h3>';
  if (recommendations.length) {
    recommendations.forEach(group => {
      html += '<article class="price-card"><h3>' +
        esc(group.component || 'Component') + '</h3>';
      const options = Array.isArray(group.options) ? group.options : [];
      if (!options.length) html += '<p>No verified upgrade options found.</p>';

      options.forEach(option => {
        const model = String(option.model || 'Recommended model');
        const score = Math.max(1, Math.min(10, Math.round(Number(option.score) || 1)));
        const hue = 120 - ((score - 1) * 13.333);
        const roles = {
          maximum_performance: 'Maximum performance',
          best_value: 'Balanced upgrade',
          alternative: 'Alternative option'
        };
        html += '<div class="check-row" style="margin-top:10px">';
        html += '<strong>' + esc(roles[option.role] || 'Recommended option') + '</strong>';
        html += '<h3>' + esc(model) + '</h3>';
        html += '<div style="display:flex;align-items:center;gap:9px;margin:8px 0">';
        html += '<span style="font-size:12px">Upgrade priority</span>';
        html += '<b style="color:hsl(' + hue + ',75%,65%)">' + score + '/10</b>';
        html += '<div style="height:8px;flex:1;background:#263650;border-radius:8px;overflow:hidden">';
        html += '<div style="height:100%;width:' + (score * 10) +
          '%;background:hsl(' + hue + ',75%,45%);border-radius:8px"></div>';
        html += '</div></div>';
        if (option.reason) html += '<p>' + esc(option.reason) + '</p>';
        if (option.compatibility) {
          html += '<p><b>Compatibility:</b> ' + esc(option.compatibility) + '</p>';
        }
        html += '<a href="https://www.google.com/search?q=' +
          encodeURIComponent(model) +
          '" target="_blank" rel="noopener noreferrer">Search for this upgrade ↗</a>';
        html += '</div>';
      });
      html += '</article>';
    });
  } else {
    html += '<p>No verified upgrade recommendations are available for these components yet.</p>';
  }

  if (unknown.length) {
    html += '<h3>Hardware not yet in the database</h3>';
    unknown.forEach(item => {
      html += '<div class="notice"><b>' + esc(item.component) +
        ':</b> ' + esc(item.model) + ' — ' + esc(item.message) + '</div>';
    });
  }

  html += '<h3>Compatibility notes</h3>';
  if (warnings.length) {
    warnings.forEach(item => {
      html += '<div class="notice">' +
        esc(typeof item === 'string' ? item : item.message || item.warning || 'Review this warning') +
        '</div>';
    });
  } else {
    html += '<p>No additional compatibility warnings were generated.</p>';
  }

  html += '<p class="muted">Performance scores are indicative catalogue comparisons, not guaranteed benchmark results. Check exact motherboard BIOS support, PSU requirements, dimensions and current Australian prices before buying.</p>';
  return html;
}

`;

const research = `
async function researchSpecifications() {
  const fields = ["cpu", "gpu", "motherboard", "ram", "cooler", "storage", "psu", "case"];
  const parts = fields
    .map(type => ({ type, model: document.getElementById(type).value.trim() }))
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
  button.textContent = "Analysing your PC...";
  status.textContent = "Analysing your hardware with the offline database...";
  output.innerHTML = "";

  try {
    const build = Object.fromEntries(parts.map(({ type, model }) => [type, model]));
    const selected = parts.map(item => item.type.toUpperCase());
    const result = window.PartPilotEngine.analyse(build, selected);
    output.innerHTML = renderLocalRecommendations(result, selected, null, null, []);
    status.textContent = "Local PC analysis complete. No AI quota or online analysis required.";
  } catch (error) {
    status.textContent = "Local research failed: " + error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Research my PC specifications";
  }
}

`;

const upgrade = `
async function makePlan() {
  const chosen = [...document.querySelectorAll('.checks input:checked')].map(item => item.value);
  const budget = document.getElementById('budget').value;
  const mode = document.getElementById('mode').value;
  const output = document.getElementById('planResult');

  if (!chosen.length) {
    output.textContent = "Choose at least one component to upgrade.";
    return;
  }

  if (!window.PartPilotEngine) {
    output.textContent = "The local hardware engine could not be loaded.";
    return;
  }

  const fieldMap = {
    CPU: "cpu",
    GPU: "gpu",
    Motherboard: "motherboard",
    RAM: "ram",
    Storage: "storage",
    PSU: "psu",
    Cooler: "cooler",
    Case: "case"
  };

  const build = {};
  const missing = [];

  chosen.forEach(name => {
    const field = fieldMap[name];
    const value = field ? document.getElementById(field)?.value.trim() : "";
    if (value) build[field] = value;
    else missing.push(name);
  });

  if (!Object.keys(build).length) {
    output.textContent = "Enter your current component models in My PC before requesting upgrades.";
    return;
  }

  output.innerHTML = "<p>Building your upgrade recommendations locally...</p>";

  try {
    const result = window.PartPilotEngine.analyse(build, chosen);
    output.innerHTML = renderLocalRecommendations(result, chosen, budget, mode, missing);
  } catch (error) {
    output.textContent = "Upgrade analysis failed: " + error.message;
  }
}

`;


function replaceBetween(source, startMarker, endMarker, replacement, label) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error("Missing " + label + " start marker.");
  const end = source.indexOf(endMarker, start + startMarker.length);
  if (end < 0) throw new Error("Missing " + label + " end marker.");
  return source.slice(0, start) + replacement + source.slice(end);
}

html = replaceBetween(
  html,
  "async function researchSpecifications(){",
  "function savePC()",
  research + "\n",
  "Research"
);

html = replaceBetween(
  html,
  "async function makePlan(){",
  "function priceSearch()",
  upgrade + "\n",
  "Upgrade"
);

if ((html.match(/function researchSpecifications\(/g) || []).length !== 1) {
  throw new Error("Research function count is incorrect.");
}
if ((html.match(/function makePlan\(/g) || []).length !== 1) {
  throw new Error("Upgrade function count is incorrect.");
}
if (!html.includes("function savePC()") || !html.includes("function priceSearch()")) {
  throw new Error("A neighbouring function was lost.");
}

fs.writeFileSync(htmlPath, html, "utf8");
console.log("Research and Upgrade now use the local hardware engine.");
