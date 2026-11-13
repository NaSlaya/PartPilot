import fs from "node:fs";

const htmlPath = "assets/partpilot.html";
const connectorPath = "scripts/connect-local-engine.mjs";

if (!fs.existsSync(htmlPath) || !fs.existsSync(connectorPath)) {
  throw new Error("Required PartPilot files could not be found.");
}

let html = fs.readFileSync(htmlPath, "utf8");
const connector = fs.readFileSync(connectorPath, "utf8");

// Extract the original template blocks without rewriting their logic.
function extractTemplate(name) {
  const marker = `const ${name} = \``;
  const start = connector.indexOf(marker);

  if (start === -1) {
    throw new Error(`Could not find original ${name} template.`);
  }

  const contentStart = start + marker.length;
  const end = connector.indexOf("\n`;", contentStart);

  if (end === -1) {
    throw new Error(`Could not find the end of ${name} template.`);
  }

  return connector.slice(contentStart, end);
}

const renderer = extractTemplate("renderer");
const research = extractTemplate("research");
const upgrade = extractTemplate("upgrade");

// Replace a function region using stable neighbouring function names.
function replaceRegion(source, startText, endText, replacement, label) {
  const start = source.indexOf(startText);

  if (start === -1) {
    throw new Error(`Could not find the beginning of ${label}.`);
  }

  const end = source.indexOf(endText, start + startText.length);

  if (end === -1) {
    throw new Error(`Could not find the end of ${label}.`);
  }

  return source.slice(0, start) + replacement + "\n\n" + source.slice(end);
}

// Replace Research, preserving savePC and everything after it.
html = replaceRegion(
  html,
  "async function researchSpecifications",
  "function savePC()",
  research,
  "Research"
);

// Replace Upgrade, preserving priceSearch and everything after it.
html = replaceRegion(
  html,
  "async function makePlan",
  "function priceSearch()",
  upgrade,
  "Upgrade"
);

// Insert the renderer before Research.
if (!html.includes("function renderLocalRecommendations(")) {
  html = replaceRegion(
    html,
    "async function researchSpecifications",
    "function savePC()",
    renderer + "\n\n" + research,
    "Renderer insertion"
  );
}

// Replace donation functions with reliable window handlers.
const donationStart = html.indexOf("let selectedDonationAmount=0;");
const donationEnd = html.indexOf(
  "async function makePlan",
  donationStart
);

if (donationStart === -1 || donationEnd === -1) {
  throw new Error("Could not locate the donation function section.");
}

const donationCode = `
let selectedDonationAmount = 0;

window.selectDonation = function(amount) {
  const value = Number(amount);
  const custom = document.getElementById("customDonation");
  const status = document.getElementById("donateStatus");

  if (!Number.isInteger(value) || value < 1 || value > 1000) {
    if (status) status.textContent = "Choose an amount between $1 and $1000.";
    return;
  }

  selectedDonationAmount = value;
  window.selectedDonationAmount = value;

  if (custom) custom.value = "";

  if (status) {
    status.textContent = "Selected donation: $" + value + " AUD";
  }
};

window.selectCustomDonation = function() {
  const custom = document.getElementById("customDonation");
  const status = document.getElementById("donateStatus");

  const raw = custom ? custom.value.trim() : "";
  const amount = raw === "" ? 0 : Number(raw);

  selectedDonationAmount = amount;
  window.selectedDonationAmount = amount;

  if (!status) return;

  status.textContent =
    Number.isInteger(amount) && amount >= 1 && amount <= 1000
      ? "Selected donation: $" + amount + " AUD"
      : "Enter an amount between $1 and $1000.";
};

window.processDonation = async function() {
  const custom = document.getElementById("customDonation");
  const status = document.getElementById("donateStatus");
  const button = document.getElementById("donateButton");

  const raw = custom ? custom.value.trim() : "";
  const amount = raw !== "" ? Number(raw) : Number(selectedDonationAmount);

  if (!Number.isInteger(amount) || amount < 1 || amount > 1000) {
    if (status) {
      status.textContent =
        "Please select or enter an amount between $1 and $1000.";
    }
    return;
  }

  if (!button || !status) {
    console.error("PartPilot donation elements could not be found.");
    return;
  }

  selectedDonationAmount = amount;
  window.selectedDonationAmount = amount;

  button.disabled = true;
  button.textContent = "Connecting to Stripe...";
  status.textContent = "Preparing secure checkout...";

  try {
    const response = await fetch(API_BASE + "/donate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amountCents: amount * 100
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || data.message || "Could not create payment session"
      );
    }

    if (
      !data.checkoutUrl ||
      !data.checkoutUrl.startsWith("https://")
    ) {
      throw new Error("Stripe did not return a valid checkout link.");
    }

    status.textContent = "Opening secure Stripe checkout...";
    window.location.href = data.checkoutUrl;

  } catch (error) {
    status.textContent =
      error.message || "Payment could not be started. Please try again.";

    button.disabled = false;
    button.textContent = "Continue to secure payment";
  }
};
`;

html =
  html.slice(0, donationStart) +
  donationCode +
  "\n\n" +
  html.slice(donationEnd);

// Check that all required functions exist exactly once.
const requiredFunctions = [
  "function renderLocalRecommendations(",
  "async function researchSpecifications",
  "async function makePlan",
  "window.selectDonation =",
  "window.selectCustomDonation =",
  "window.processDonation ="
];

for (const marker of requiredFunctions) {
  if (!html.includes(marker)) {
    throw new Error("Validation failed: missing " + marker);
  }
}

if ((html.match(/function renderLocalRecommendations\(/g) || []).length !== 1) {
  throw new Error("Renderer count is incorrect.");
}

if ((html.match(/async function researchSpecifications/g) || []).length !== 1) {
  throw new Error("Research function count is incorrect.");
}

if ((html.match(/async function makePlan/g) || []).length !== 1) {
  throw new Error("Upgrade function count is incorrect.");
}

// Validate every inline JavaScript block before writing anything.
const scriptPattern = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
let match;
let scriptCount = 0;

while ((match = scriptPattern.exec(html)) !== null) {
  const code = match[1].trim();

  if (!code) continue;

  try {
    new Function(code);
    scriptCount++;
  } catch (error) {
    throw new Error(
      `JavaScript syntax validation failed in script ${scriptCount + 1}: ${error.message}`
    );
  }
}

// Preserve the original HTML before making the change.
const backupPath =
  htmlPath + ".before-repair-" + new Date().toISOString().replace(/[:.]/g, "-");

fs.copyFileSync(htmlPath, backupPath);

// Save only after all checks pass.
fs.writeFileSync(htmlPath, html, "utf8");

console.log("");
console.log("PARTPILOT LOCAL ENGINE REPAIR SUCCESSFUL");
console.log("Renderer inserted: yes");
console.log("Research function corrected: yes");
console.log("Upgrade function corrected: yes");
console.log("Donation handlers repaired: yes");
console.log("JavaScript blocks validated:", scriptCount);
console.log("Backup:", backupPath);
console.log("");
