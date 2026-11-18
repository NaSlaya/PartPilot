const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const enginePath = path.join(__dirname, "..", "assets", "hardware-engine.js");
const htmlPath = path.join(__dirname, "..", "assets", "partpilot.html");
const engineSource = fs.readFileSync(enginePath, "utf8");
const htmlSource = fs.readFileSync(htmlPath, "utf8");

function loadEngine(database) {
  const window = { PARTPILOT_HARDWARE_DB: database };
  vm.runInNewContext(engineSource, { window, console }, { timeout: 5000 });
  return window.PartPilotEngine;
}

function baseDatabase(overrides = {}) {
  return {
    version: 1,
    cpus: [],
    gpus: [],
    motherboards: [],
    ram: [],
    storage: [],
    psus: [],
    coolers: [],
    cases: [],
    fans: [],
    monitors: [],
    networking: [],
    peripherals: [],
    audio: [],
    webcams: [],
    ups: [],
    captureCards: [],
    ...overrides,
  };
}

test("hardware engine accepts an exact catalogue model", () => {
  const cpu = {
    name: "AMD Ryzen 5 5600",
    socket: "AM4",
    score: 60,
  };
  const engine = loadEngine(baseDatabase({ cpus: [cpu] }));

  assert.equal(engine.findHardware("AMD Ryzen 5 5600", engine.database.cpus).name, cpu.name);
});

test("hardware engine does not fuzzy-match a partial model name", () => {
  const cpu = {
    name: "AMD Ryzen 5 5600",
    socket: "AM4",
    score: 60,
  };
  const engine = loadEngine(baseDatabase({ cpus: [cpu] }));

  assert.equal(engine.findHardware("Ryzen 5 5600", engine.database.cpus), null);
  assert.equal(engine.findHardware("AMD Ryzen 5", engine.database.cpus), null);
});

test("punctuation and spacing differences do not prevent an otherwise exact model match", () => {
  const cpu = {
    name: "AMD Ryzen 5 5600",
    socket: "AM4",
    score: 60,
  };
  const engine = loadEngine(baseDatabase({ cpus: [cpu] }));

  assert.equal(engine.findHardware("AMD Ryzen 5-5600", engine.database.cpus).name, cpu.name);
});

test("CPU recommendations require a verified socket on the current CPU", () => {
  const engine = loadEngine(
    baseDatabase({
      cpus: [
        { name: "Example CPU with unknown socket", score: 50, socket: null, productSegment: "desktop", researchStatus: "researched" },
        { name: "Another CPU with unknown socket", score: 80, socket: null, productSegment: "desktop", researchStatus: "researched" },
        { name: "Known AM4 CPU", score: 90, socket: "AM4", productSegment: "desktop", researchStatus: "researched" },
      ],
    })
  );

  const result = engine.analyse(
    { cpu: "Example CPU with unknown socket" },
    ["CPU"]
  );

  assert.equal(result.componentRecommendations.length, 0);
  assert.ok(result.compatibilityWarnings.length > 0);
});

test("CPU recommendations remain within the exact known socket", () => {
  const engine = loadEngine(
    baseDatabase({
      cpus: [
        { name: "Current AM4 CPU", score: 50, socket: "AM4", productSegment: "desktop", researchStatus: "researched" },
        { name: "Upgrade AM4 CPU", score: 75, socket: "AM4", productSegment: "desktop", researchStatus: "researched" },
        { name: "Unrelated AM5 CPU", score: 95, socket: "AM5", productSegment: "desktop", researchStatus: "researched" },
      ],
    })
  );

  const result = engine.analyse({ cpu: "Current AM4 CPU" }, ["CPU"]);
  const options = result.componentRecommendations.flatMap(item => item.options);

  assert.ok(options.length > 0);
  assert.ok(options.every(option => option.details.socket === "AM4"));
});

test("manual PC component matching in the HTML is exact-only", () => {
  const match = htmlSource.match(/function findPart\(id\)\{[^}]*\}/);
  assert.ok(match, "findPart helper should exist");
  assert.match(match[0], /p\.name\.toLowerCase\(\)===value/);
  assert.doesNotMatch(match[0], /\.includes\(value\)/);
});

test("HTML compatibility overview no longer infers CPU socket from a typed name", () => {
  assert.doesNotMatch(htmlSource, /function parseSocket\(text\)/);
  assert.match(htmlSource, /const cpuSocket=parts\.cpu\?\.socket\|\|null;/);
  assert.match(htmlSource, /const boardSocket=parts\.motherboard\?\.socket\|\|null;/);
});

test("researched desktop CPU and GPU records are exposed to component autocomplete", () => {
  assert.ok(
    htmlSource.includes(
      `['cpu',(db.cpus||[]).filter(x=>x.productSegment==="desktop"&&x.researchStatus==="researched")`
    )
  );
  assert.ok(
    htmlSource.includes(
      `['gpu',(db.gpus||[]).filter(x=>x.productSegment==="desktop"&&x.researchStatus==="researched"&&["desktop_card","desktop_integrated"].includes(x.desktopEligibility))`
    )
  );
});


test("unresearched current CPUs are not used as recommendation baselines", () => {
  const engine = loadEngine(
    baseDatabase({
      cpus: [
        { name: "Manual review CPU", score: 50, socket: "AM4", productSegment: "desktop", researchStatus: "manual_review" },
        { name: "Researched AM4 CPU", score: 90, socket: "AM4", productSegment: "desktop", researchStatus: "researched" },
      ],
    })
  );

  const result = engine.analyse({ cpu: "Manual review CPU" }, ["CPU"]);

  assert.equal(result.componentRecommendations.length, 0);
  assert.equal(result.unknownComponents.length, 1);
});

test("GPU recommendations exclude unresearched and non-desktop candidates", () => {
  const engine = loadEngine(
    baseDatabase({
      gpus: [
        { name: "Current desktop GPU", score: 40, productSegment: "desktop", researchStatus: "researched", desktopEligibility: "desktop_card" },
        { name: "Researched desktop GPU", score: 75, productSegment: "desktop", researchStatus: "researched", desktopEligibility: "desktop_card" },
        { name: "Manual review desktop GPU", score: 95, productSegment: "desktop", researchStatus: "manual_review", desktopEligibility: "desktop_card" },
        { name: "Researched mobile GPU", score: 110, productSegment: "mobile", researchStatus: "researched", desktopEligibility: "desktop_card" },
      ],
    })
  );

  const result = engine.analyse({ gpu: "Current desktop GPU" }, ["GPU"]);
  const options = result.componentRecommendations.flatMap(item => item.options);

  assert.ok(options.length > 0);
  assert.ok(options.every(option =>
    option.details.productSegment === "desktop" &&
    option.details.researchStatus === "researched" &&
    ["desktop_card", "desktop_integrated"].includes(option.details.desktopEligibility)
  ));
});
