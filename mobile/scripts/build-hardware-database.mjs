import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const root = process.cwd();
const dataDir = path.join(root, "hardware-source-data");
const sourceFiles = [
  "cpu-specification-worklist.json",
  ...Array.from({ length: 8 }, (_, i) =>
    `cpu-research-batches/cpu-research-batch-${String(i + 1).padStart(3, "0")}.json`
  ),
  "desktop-gpu-missing-clock-worklist-upload.json",
];

function readJson(relativePath) {
  const file = path.join(dataDir, relativePath);
  if (!fs.existsSync(file)) throw new Error(`Missing source dataset: ${relativePath}`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}
function norm(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
function confidenceRank(value) {
  return ({ high: 3, medium: 2, low: 1 })[String(value || "").toLowerCase()] || 0;
}
function completeness(record) {
  return Object.values(record).filter(v => v !== null && v !== undefined && v !== "").length;
}
function dedupe(records) {
  const byId = new Map();
  for (const record of records) {
    if (!record || !record.id || !record.name) continue;
    const old = byId.get(String(record.id));
    if (!old || completeness(record) > completeness(old)) byId.set(String(record.id), record);
  }
  const byName = new Map();
  for (const record of byId.values()) {
    const key = norm(record.name);
    const old = byName.get(key);
    if (!old ||
        confidenceRank(record.specificationConfidence || record.clockConfidence) >
          confidenceRank(old.specificationConfidence || old.clockConfidence) ||
        completeness(record) > completeness(old)) {
      byName.set(key, record);
    }
  }
  return [...byName.values()];
}
function loadExistingDatabase() {
  const source = fs.readFileSync(path.join(root, "assets/hardware-database.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { timeout: 5000 });
  const db = sandbox.window.PARTPILOT_HARDWARE_DB;
  if (!db || !Array.isArray(db.cpus) || !Array.isArray(db.gpus)) {
    throw new Error("Existing PartPilot hardware database could not be loaded.");
  }
  return JSON.parse(JSON.stringify(db));
}
function keepKnownScore(oldItem, newItem) {
  if (Number.isFinite(Number(oldItem?.score)) && oldItem.score !== null) {
    newItem.score = Number(oldItem.score);
  }
  return newItem;
}

const cpuMaster = readJson("cpu-specification-worklist.json");
const cpuBatches = sourceFiles
  .filter(p => p.startsWith("cpu-research-batches/"))
  .map(readJson);
const allCpuRecords = [
  ...(cpuMaster.records || []),
  ...cpuBatches.flatMap(batch => batch.records || []),
];
const worklistCpus = dedupe(allCpuRecords.filter(record =>
  record.productSegment === "desktop" &&
  record.researchStatus === "researched"
));
const cpuNames = new Set(worklistCpus.map(x=>norm(x.name)));
const additionalCpus = JSON.parse(fs.readFileSync(path.join(root,'catalogue/desktop-cpus.json'),'utf8'))
  .filter(x=>!cpuNames.has(norm(x.name)) && x.productSegment==='desktop' &&
    x.researchStatus==='researched' && x.socket && x.coreCount && x.specificationSources?.length);
const desktopCpus = dedupe([...worklistCpus,...additionalCpus]);

const gpuSource = readJson("desktop-gpu-missing-clock-worklist-upload.json");
const desktopGpus = dedupe((gpuSource.records || []).filter(record =>
  record.researchStatus === "researched" &&
  ["desktop_card", "desktop_integrated"].includes(record.desktopEligibility)
));

const db = loadExistingDatabase();
const oldCpuByName = new Map(db.cpus.map(item => [norm(item.name), item]));
const oldGpuByName = new Map(db.gpus.map(item => [norm(item.name), item]));

const mappedCpus = desktopCpus.map(record => {
  const item = {
    id: record.id,
    name: record.name,
    brand: record.manufacturer || (/^intel/i.test(record.name) ? "Intel" : "AMD"),
    productSegment: "desktop",
    generation: record.architecture || null,
    socket: record.socket || null,
    baseClockGHz: record.baseClockGHz ?? null,
    boostClockGHz: record.boostClockGHz ?? null,
    cores: record.coreCount ?? null,
    threads: record.threadCount ?? null,
    cacheL1KB: record.cacheL1KB ?? null,
    cacheL2MB: record.cacheL2MB ?? null,
    cacheL3MB: record.cacheL3MB ?? null,
    tdp: record.tdpWatts ?? null,
    maxTurboPowerWatts: record.maxTurboPowerWatts ?? null,
    maxMemoryType: record.maxMemoryType ?? null,
    maxMemorySpeed: record.maxMemorySpeed ?? null,
    memoryChannels: record.memoryChannels ?? null,
    pciExpressVersion: record.pciExpressVersion ?? null,
    integratedGraphics: record.integratedGraphicsModel ?? record.integratedGraphics ?? null,
    releaseDate: record.releaseDate ?? null,
    specificationConfidence: record.specificationConfidence || null,
    specificationSources: record.specificationSources || [],
    specificationNotes: record.specificationNotes || "",
    researchStatus: "researched",
  };
  if (Number.isFinite(Number(record.partpilotScore)) && record.partpilotScore !== null) {
    item.score = Number(record.partpilotScore);
  }
  return keepKnownScore(oldCpuByName.get(norm(record.name)), item);
});

const mappedGpus = desktopGpus.map(record => {
  const item = {
    id: record.id,
    name: record.name,
    brand: record.manufacturer || null,
    productSegment: "desktop",
    architecture: record.architecture || null,
    releaseDate: record.releaseDate || null,
    coreClockMHz: record.coreClock ?? record.baseClock ?? record.boostClock ?? null,
    baseClockMHz: record.baseClock ?? null,
    boostClockMHz: record.boostClock ?? null,
    memoryMB: record.memory ?? null,
    memoryType: record.memoryType ?? null,
    memoryClockMHz: record.memoryClock ?? null,
    memoryBusWidth: record.memoryBusWidth ?? null,
    memoryBandwidthGBs: record.memoryBandwidth ?? null,
    busInterface: record.busInterface ?? null,
    fp32PerformanceTFLOPS: record.fp32Performance ?? null,
    specificationConfidence: record.clockConfidence || null,
    specificationSources: record.specificationSources || [],
    specificationNotes: record.specificationNotes || "",
    researchStatus: "researched",
    desktopEligibility: record.desktopEligibility,
  };
  return keepKnownScore(oldGpuByName.get(norm(record.name)), item);
});

const mergeByName = (existing, incoming) => {
  const map = new Map(existing.map(item => [norm(item.name), item]));
  for (const item of incoming) {
    const key = norm(item.name);
    const previous = map.get(key);
    map.set(key, previous ? { ...previous, ...item, score: item.score ?? previous.score } : item);
  }
  return [...map.values()];
};
db.cpus = mergeByName(db.cpus, mappedCpus);
db.gpus = mergeByName(db.gpus, mappedGpus);
db.version = Number(db.version || 1) + 1;
db.note = "PartPilot local catalogue. CPU and desktop GPU specifications are imported from the linked research worklists. Missing fields remain unknown; performance scores are not fabricated.";
db.researchCatalogue = {
  generatedAt: new Date().toISOString(),
  cpuSourceRecords: allCpuRecords.length,
  additionalCpuSource: "catalogue/desktop-cpus.json",
  additionalCpuCount: additionalCpus.length,
  researchedDesktopCpus: desktopCpus.length,
  researchedDesktopGpus: desktopGpus.length,
  cpuSourceFiles: sourceFiles.filter(p => p.endsWith(".json") && p.includes("cpu")),
  gpuSourceFile: "desktop-gpu-missing-clock-worklist-upload.json",
  performanceScoresAreEstimated: false,
};

const output = "window.PARTPILOT_HARDWARE_DB = " + JSON.stringify(db, null, 2) + ";\n";
fs.writeFileSync(path.join(root, "assets/hardware-database.js"), output);
console.log(JSON.stringify({
  success: true,
  totalCpuSourceRecords: allCpuRecords.length,
  researchedDesktopCpus: desktopCpus.length,
  researchedDesktopGpus: desktopGpus.length,
  finalCpuCatalogueCount: db.cpus.length,
  finalGpuCatalogueCount: db.gpus.length,
  note: "Unresearched/manual-review records excluded. Missing specifications and performance scores are not invented."
}, null, 2));
