import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.env.PARTPILOT_HARDWARE_ROOT || process.cwd();
const dataDir = path.join(root, "hardware-source-data");
const databasePath = path.join(root, "assets", "hardware-database.js");

const CPU_BATCH_PATHS = Array.from(
  { length: 8 },
  (_, index) =>
    `cpu-research-batches/cpu-research-batch-${String(index + 1).padStart(3, "0")}.json`
);
const CPU_MASTER_PATH = "cpu-specification-worklist.json";
const GPU_SOURCE_PATH = "desktop-gpu-missing-clock-worklist-upload.json";

const MIN_CPU_SOURCE_RECORDS = 800;
const MIN_GPU_SOURCE_RECORDS = 600;
const MIN_RESEARCHED_DESKTOP_CPUS = 150;
const MIN_RESEARCHED_DESKTOP_GPUS = 400;

function fail(message) {
  throw new Error(message);
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readJson(relativePath) {
  const filePath = path.join(dataDir, relativePath);

  if (!fs.existsSync(filePath)) {
    fail(`Missing hardware source file: ${relativePath}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    fail(
      `Could not parse ${relativePath}: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  if (!isRecord(parsed) || !Array.isArray(parsed.records)) {
    fail(`Hardware source file has no records array: ${relativePath}`);
  }

  return parsed;
}

function normaliseName(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function assertUniqueNames(items, label) {
  const seen = new Set();

  for (const item of items) {
    const key = normaliseName(item?.name);

    if (!key) {
      fail(`${label} contains an item without a usable name.`);
    }

    if (seen.has(key)) {
      fail(`${label} contains duplicate normalised name: ${item.name}`);
    }

    seen.add(key);
  }
}

function loadDatabase() {
  if (!fs.existsSync(databasePath)) {
    fail("Generated assets/hardware-database.js is missing.");
  }

  const source = fs.readFileSync(databasePath, "utf8");
  const sandbox = { window: {} };

  try {
    vm.runInNewContext(source, sandbox, { timeout: 5000 });
  } catch (error) {
    fail(
      `Generated hardware database could not be evaluated: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  const database = sandbox.window.PARTPILOT_HARDWARE_DB;

  if (
    !isRecord(database) ||
    !Array.isArray(database.cpus) ||
    !Array.isArray(database.gpus)
  ) {
    fail("Generated hardware database does not contain CPU and GPU arrays.");
  }

  return database;
}

function countResearchItems(items, label, eligibilityCheck) {
  const researched = items.filter(
    item =>
      item?.productSegment === "desktop" &&
      item?.researchStatus === "researched" &&
      eligibilityCheck(item)
  );

  for (const item of researched) {
    if (!item.id || !item.name) {
      fail(`${label} contains a researched record without an id or name.`);
    }

    if (
      item.specificationSources !== undefined &&
      !Array.isArray(item.specificationSources)
    ) {
      fail(`${label} record "${item.name}" has invalid source metadata.`);
    }

    if (
      item.score !== undefined &&
      item.score !== null &&
      !Number.isFinite(Number(item.score))
    ) {
      fail(`${label} record "${item.name}" has a non-numeric performance score.`);
    }
  }

  return researched;
}

function runAudit() {
  const cpuMaster = readJson(CPU_MASTER_PATH);
  const cpuBatches = CPU_BATCH_PATHS.map(readJson);
  const gpuSource = readJson(GPU_SOURCE_PATH);

  const allCpuRecords = [
    ...cpuMaster.records,
    ...cpuBatches.flatMap(batch => batch.records),
  ];
  const totalGpuSourceRecords = gpuSource.records.length;

  if (allCpuRecords.length < MIN_CPU_SOURCE_RECORDS) {
    fail(
      `CPU source is incomplete: found ${allCpuRecords.length}, expected at least ${MIN_CPU_SOURCE_RECORDS} records.`
    );
  }

  if (totalGpuSourceRecords < MIN_GPU_SOURCE_RECORDS) {
    fail(
      `GPU source is incomplete: found ${totalGpuSourceRecords}, expected at least ${MIN_GPU_SOURCE_RECORDS} records.`
    );
  }

  const database = loadDatabase();
  const catalogue = database.researchCatalogue;

  if (!isRecord(catalogue)) {
    fail("Generated database is missing researchCatalogue build metadata.");
  }

  const generatedAt = Date.parse(catalogue.generatedAt);
  if (!Number.isFinite(generatedAt)) {
    fail("Generated database has a missing or invalid research timestamp.");
  }

  if (catalogue.cpuSourceRecords !== allCpuRecords.length) {
    fail(
      `CPU source count mismatch: metadata says ${catalogue.cpuSourceRecords}, files contain ${allCpuRecords.length}.`
    );
  }

  if (catalogue.gpuSourceFile !== GPU_SOURCE_PATH) {
    fail("Generated database metadata points to an unexpected GPU source file.");
  }

  const expectedCpuFiles = [CPU_MASTER_PATH, ...CPU_BATCH_PATHS];
  const recordedCpuFiles = Array.isArray(catalogue.cpuSourceFiles)
    ? catalogue.cpuSourceFiles
    : [];

  for (const expectedPath of expectedCpuFiles) {
    if (!recordedCpuFiles.includes(expectedPath)) {
      fail(`Generated database metadata is missing CPU source: ${expectedPath}`);
    }
  }

  const researchedCpus = countResearchItems(
    database.cpus,
    "CPU catalogue",
    () => true
  );
  const researchedGpus = countResearchItems(
    database.gpus,
    "GPU catalogue",
    item =>
      item.desktopEligibility === "desktop_card" ||
      item.desktopEligibility === "desktop_integrated"
  );

  const extra = JSON.parse(fs.readFileSync(path.join(root,'catalogue/desktop-cpus.json'),'utf8'));
  const worklistNames = new Set(allCpuRecords.filter(x=>x.id && x.name &&
    x.productSegment==='desktop' && x.researchStatus==='researched').map(x=>normaliseName(x.name)));
  const supplement = extra.filter(x=>!worklistNames.has(normaliseName(x.name)));
  if(catalogue.additionalCpuSource!=='catalogue/desktop-cpus.json' ||
      catalogue.additionalCpuCount!==supplement.length) fail('Supplemental desktop CPU totals do not match.');
  for(const x of supplement){
    const row=researchedCpus.find(r=>r.id===x.id && normaliseName(r.name)===normaliseName(x.name));
    if(!row || !row.socket || row.socket!==x.socket || row.cores!==x.coreCount ||
       !row.specificationSources?.length) fail('Missing CPU data for '+x.name);
  }

  if (researchedCpus.length < MIN_RESEARCHED_DESKTOP_CPUS) {
    fail(
      `Imported desktop CPU count is too low: ${researchedCpus.length}; expected at least ${MIN_RESEARCHED_DESKTOP_CPUS}.`
    );
  }

  if (researchedGpus.length < MIN_RESEARCHED_DESKTOP_GPUS) {
    fail(
      `Imported desktop GPU count is too low: ${researchedGpus.length}; expected at least ${MIN_RESEARCHED_DESKTOP_GPUS}.`
    );
  }

  if (
    !Number.isInteger(catalogue.researchedDesktopCpus) ||
    catalogue.researchedDesktopCpus < MIN_RESEARCHED_DESKTOP_CPUS
  ) {
    fail("Generated database has invalid researched desktop CPU count metadata.");
  }

  if (
    !Number.isInteger(catalogue.researchedDesktopGpus) ||
    catalogue.researchedDesktopGpus < MIN_RESEARCHED_DESKTOP_GPUS
  ) {
    fail("Generated database has invalid researched desktop GPU count metadata.");
  }

  if (researchedCpus.length < catalogue.researchedDesktopCpus) {
    fail(
      `CPU catalogue is smaller than its source metadata: metadata says ${catalogue.researchedDesktopCpus}, database contains ${researchedCpus.length} researched desktop CPUs.`
    );
  }

  if (researchedGpus.length < catalogue.researchedDesktopGpus) {
    fail(
      `GPU catalogue is smaller than its source metadata: metadata says ${catalogue.researchedDesktopGpus}, database contains ${researchedGpus.length} researched desktop GPUs.`
    );
  }

  assertUniqueNames(database.cpus, "CPU catalogue");
  assertUniqueNames(database.gpus, "GPU catalogue");

  const unscoredCpus = researchedCpus.filter(
    item => item.score === undefined || item.score === null
  ).length;
  const unscoredGpus = researchedGpus.filter(
    item => item.score === undefined || item.score === null
  ).length;

  return {
    success: true,
    sourceRecords: {
      cpu: allCpuRecords.length,
      gpu: totalGpuSourceRecords,
      cpuFiles: expectedCpuFiles.length,
    },
    researchedDesktopHardware: {
      cpus: researchedCpus.length,
      gpus: researchedGpus.length,
    },
    finalCatalogueSizes: {
      cpus: database.cpus.length,
      gpus: database.gpus.length,
    },
    existingScoresNotPresent: {
      cpus: unscoredCpus,
      gpus: unscoredGpus,
    },
    generatedAt: catalogue.generatedAt,
    note:
      "Audit passed. Unresearched/manual-review source records are not counted as researched recommendations. Missing scores remain missing; this audit does not generate performance scores.",
  };
}

try {
  const report = runAudit();
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.error(
    JSON.stringify(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      null,
      2
    )
  );
  process.exitCode = 1;
}
