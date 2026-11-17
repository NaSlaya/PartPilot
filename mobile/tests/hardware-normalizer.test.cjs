const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");

const sourcePath = path.join(
  __dirname,
  "..",
  "src",
  "api",
  "hardware-normalizer.ts"
);
const compiledPath = path.join(
  os.tmpdir(),
  "partpilot-hardware-normalizer-" + process.pid + ".cjs"
);

const source = fs.readFileSync(sourcePath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
});

fs.writeFileSync(compiledPath, compiled.outputText);
const normalizer = require(compiledPath);

process.on("exit", () => {
  try {
    fs.rmSync(compiledPath, { force: true });
  } catch {}
});

test("researched desktop CPU maps its exact name and supplied socket", () => {
  const result = normalizer.normaliseCpuCatalogueEntry({
    id: "cpu-1",
    name: "Example Ryzen CPU",
    productSegment: "desktop",
    researchStatus: "researched",
    socket: "AM5",
    cores: 8,
    threads: 16,
  });

  assert.deepEqual(result, {
    model: "Example Ryzen CPU",
    socket: "AM5",
  });
});

test("unknown CPU socket remains omitted instead of being inferred", () => {
  const result = normalizer.normaliseCpuCatalogueEntry({
    id: "cpu-2",
    name: "Example CPU with unknown socket",
    productSegment: "desktop",
    researchStatus: "researched",
  });

  assert.deepEqual(result, {
    model: "Example CPU with unknown socket",
  });
  assert.equal(Object.hasOwn(result, "socket"), false);
});

test("unresearched and non-desktop CPUs are rejected", () => {
  assert.throws(
    () =>
      normalizer.normaliseCpuCatalogueEntry({
        name: "Unresearched CPU",
        productSegment: "desktop",
        researchStatus: "manual_review",
      }),
    /has not passed the research process/
  );

  assert.throws(
    () =>
      normalizer.normaliseCpuCatalogueEntry({
        name: "Laptop CPU",
        productSegment: "mobile",
        researchStatus: "researched",
      }),
    /not classified as a desktop component/
  );
});

test("researched desktop GPU maps only facts supported by the current API schema", () => {
  const result = normalizer.normaliseGpuCatalogueEntry({
    id: "gpu-1",
    name: "Example Desktop GPU",
    productSegment: "desktop",
    researchStatus: "researched",
    desktopEligibility: "desktop_card",
    memoryMB: 16384,
    tdp: 250,
  });

  assert.deepEqual(result, {
    model: "Example Desktop GPU",
  });
  assert.equal(Object.hasOwn(result, "length_mm"), false);
  assert.equal(Object.hasOwn(result, "required_power_connectors"), false);
});

test("GPU manual-review and ineligible records are rejected", () => {
  assert.throws(
    () =>
      normalizer.normaliseGpuCatalogueEntry({
        name: "GPU needing review",
        productSegment: "desktop",
        researchStatus: "manual_review",
        desktopEligibility: "desktop_card",
      }),
    /has not passed the research process/
  );

  assert.throws(
    () =>
      normalizer.normaliseGpuCatalogueEntry({
        name: "Unclassified GPU",
        productSegment: "desktop",
        researchStatus: "researched",
        desktopEligibility: "manual_review",
      }),
    /not classified as an eligible desktop graphics component/
  );
});

test("multi-component selection creates only selected candidate replacements", () => {
  const currentBuild = {
    motherboard: {
      model: "Existing motherboard",
      socket: "AM4",
    },
    psu: {
      model: "Existing PSU",
      rated_watts: 750,
    },
  };

  const request = normalizer.createUpgradeCheckRequest(currentBuild, {
    cpu: {
      name: "Replacement CPU",
      productSegment: "desktop",
      researchStatus: "researched",
      socket: "AM5",
    },
    gpu: {
      name: "Replacement GPU",
      productSegment: "desktop",
      researchStatus: "researched",
      desktopEligibility: "desktop_card",
    },
  });

  assert.deepEqual(request, {
    current_build: currentBuild,
    candidate_upgrades: {
      cpu: {
        model: "Replacement CPU",
        socket: "AM5",
      },
      gpu: {
        model: "Replacement GPU",
      },
    },
  });
});

test("empty upgrade selection is rejected", () => {
  assert.throws(
    () => normalizer.createUpgradeCheckRequest({}, {}),
    /Select at least one researched desktop CPU or GPU upgrade/
  );
});
