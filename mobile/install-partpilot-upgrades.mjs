import fs from "node:fs";

const source = fs.readFileSync("update-upgrade-recommendations.py", "utf8");
const match = source.match(/replacement\s*=\s*r'''([\s\S]*?)'''/);

if (!match) {
  console.error("ERROR: Could not recover the JavaScript functions.");
  process.exit(1);
}

const htmlPath = "assets/partpilot.html";
let html = fs.readFileSync(htmlPath, "utf8");

const start = html.indexOf("function renderLocalRecommendations(");
const end = html.indexOf("function savePC()", start);

if (start === -1 || end === -1) {
  console.error("ERROR: Could not find HTML replacement boundaries.");
  process.exit(1);
}

const backup = "assets/partpilot.html.before-node-install";
fs.copyFileSync(htmlPath, backup);

html = html.slice(0, start) + match[1] + "\n\n" + html.slice(end);

fs.writeFileSync(htmlPath, html, "utf8");

console.log("Upgrade recommendations installed successfully.");
console.log("Recovered JavaScript:", match[1].length, "bytes");
console.log("Backup:", backup);
