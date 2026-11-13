from pathlib import Path
import re

html_path = Path("assets/partpilot.html")
js_path = Path("partpilot-upgrade-functions.js")

html = html_path.read_text(encoding="utf-8")
js = js_path.read_text(encoding="utf-8")

start = html.find("function renderLocalRecommendations(")
end = html.find("function savePC()", start)

if start < 0 or end < 0:
    raise SystemExit("Could not find recommendation function boundaries.")

html = html[:start] + js + "\n\n" + html[end:]

research_start = html.find("async function researchSpecifications()")
research_end = html.find("function savePC()", research_start)

if research_start < 0 or research_end < 0:
    raise SystemExit("Could not find research function boundaries.")

research = r'''
async function researchSpecifications() {
  const fields = ["cpu","gpu","motherboard","ram","cooler","storage","psu","case"];
  const parts = fields
    .map(type => ({type, model: document.getElementById(type).value.trim()}))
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
    const build = Object.fromEntries(parts.map(({type,model}) => [type,model]));
    const selected = parts.map(item => item.type.toUpperCase());
    const result = window.PartPilotEngine.analyse(build, selected);

    output.innerHTML = renderLocalRecommendations(result, selected);
  } catch (error) {
    status.textContent = "Research failed: " + error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Research my PC specifications";
  }
}
'''

html = html[:research_start] + research + "\n\n" + html[research_end:]

html_path.write_text(html, encoding="utf-8")
print("PartPilot upgrade recommendations installed.")
