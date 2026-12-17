import fs from "node:fs";

const htmlPath = "assets/partpilot.html";
let html = fs.readFileSync(htmlPath, "utf8");

const database = fs.readFileSync("assets/hardware-database.js", "utf8");
const engine = fs.readFileSync("assets/hardware-engine.js", "utf8");
const priceRanking = fs.readFileSync("assets/price-ranking.js", "utf8");
const priceSearch = fs.readFileSync("assets/price-search.js", "utf8");

html = html.replace(
  /<script>\s*window\.PARTPILOT_HARDWARE_DB\s*=[\s\S]*?<\/script>/g,
  ""
);
html = html.replace(
  /<script>\s*\(function\s*\(\)\s*\{\s*"use strict";[\s\S]*?window\.PartPilotEngine[\s\S]*?<\/script>/g,
  ""
);
html = html.replace(
  /<script>\s*\/\* PartPilot price ranking:[\s\S]*?root\.PartPilotPriceRanking[\s\S]*?<\/script>/g,
  ""
);

html = html.replace(/<script>\s*\/\* PartPilot exact-term search and source directory\.[\s\S]*?<\/script>/g, "");

const injection =
  "\n<script>\n" + database + "\n</script>\n" +
  "<script>\n" + engine + "\n</script>\n" +
  "<script>\n" + priceRanking + "\n</script>\n" +
  "<script>\n" + priceSearch + "\n</script>\n";

if (!html.includes("</head>")) {
  throw new Error("HTML head closing tag not found.");
}

html = html.replace("</head>", injection + "</head>");

fs.writeFileSync(htmlPath, html, "utf8");
fs.writeFileSync(
  "partpilotHtml.ts",
  `export const partPilotHtml = ${JSON.stringify(html)};\n`,
  "utf8"
);

console.log("PartPilot HTML successfully generated.");
console.log(`HTML size: ${Buffer.byteLength(html)} bytes`);
console.log("Local hardware database, engine and postcode-aware price ranking embedded.");
