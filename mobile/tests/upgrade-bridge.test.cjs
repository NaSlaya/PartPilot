const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");

const mobileRoot = path.join(__dirname, "..");
const tempRoot = fs.mkdtempSync(
  path.join(os.tmpdir(), "partpilot-upgrade-bridge-")
);
const compiledApiDir = path.join(tempRoot, "src", "api");
fs.mkdirSync(compiledApiDir, { recursive: true });

for (const file of ["hardware-normalizer.ts", "upgrade-bridge.ts"]) {
  const sourcePath = path.join(mobileRoot, "src", "api", file);
  const source = fs.readFileSync(sourcePath, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });
  fs.writeFileSync(
    path.join(compiledApiDir, file.replace(/\.ts$/, ".js")),
    compiled.outputText
  );
}

const bridge = require(path.join(compiledApiDir, "upgrade-bridge.js"));
const html = fs.readFileSync(
  path.join(mobileRoot, "assets", "partpilot.html"),
  "utf8"
);

process.on("exit", () => {
  try {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  } catch {}
});

test("WebView message retains current PC parts and prepares CPU plus GPU replacements", () => {
  const request = bridge.createUpgradeCheckRequestFromWebViewMessage({
    type: "prepareUpgradeCheck",
    currentBuild: {
      cpu: "Existing CPU",
      motherboard: "Existing motherboard",
      ram: "Existing RAM",
      gpu: "Existing GPU",
      psu: "Existing PSU",
      case: "Existing case",
      cooler: "Existing cooler",
      storage: "Existing storage",
    },
    selection: {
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
    },
  });

  assert.deepEqual(request.current_build, {
    cpu: { model: "Existing CPU" },
    motherboard: { model: "Existing motherboard" },
    ram: { model: "Existing RAM" },
    gpu: { model: "Existing GPU" },
    psu: { model: "Existing PSU" },
    case: { model: "Existing case" },
    cpu_cooler: { model: "Existing cooler" },
    storage: { model: "Existing storage" },
  });

  assert.deepEqual(request.candidate_upgrades, {
    cpu: { model: "Replacement CPU", socket: "AM5" },
    gpu: { model: "Replacement GPU" },
  });
});

test("blank existing components are omitted instead of represented as invented parts", () => {
  const request = bridge.createUpgradeCheckRequestFromWebViewMessage({
    type: "prepareUpgradeCheck",
    currentBuild: {
      cpu: "   ",
      motherboard: "",
      gpu: "Existing GPU",
    },
    selection: {
      gpu: {
        name: "Replacement GPU",
        productSegment: "desktop",
        researchStatus: "researched",
        desktopEligibility: "desktop_card",
      },
    },
  });

  assert.deepEqual(request.current_build, {
    gpu: { model: "Existing GPU" },
  });
});

test("unresearched CPU candidates are rejected", () => {
  assert.throws(
    () =>
      bridge.createUpgradeCheckRequestFromWebViewMessage({
        type: "prepareUpgradeCheck",
        currentBuild: {},
        selection: {
          cpu: {
            name: "CPU awaiting review",
            productSegment: "desktop",
            researchStatus: "manual_review",
            socket: "AM5",
          },
        },
      }),
    /has not passed the research process/
  );
});

test("unresearched GPU candidates are rejected", () => {
  assert.throws(
    () =>
      bridge.createUpgradeCheckRequestFromWebViewMessage({
        type: "prepareUpgradeCheck",
        currentBuild: {},
        selection: {
          gpu: {
            name: "GPU awaiting review",
            productSegment: "desktop",
            researchStatus: "manual_review",
            desktopEligibility: "desktop_card",
          },
        },
      }),
    /has not passed the research process/
  );
});

test("unsupported replacement categories are rejected rather than silently ignored", () => {
  assert.throws(
    () =>
      bridge.createUpgradeCheckRequestFromWebViewMessage({
        type: "prepareUpgradeCheck",
        currentBuild: {},
        selection: {
          motherboard: {
            name: "Candidate motherboard",
          },
        },
      }),
    /supports CPU and GPU replacements only/
  );
});

test("malformed WebView messages are rejected", () => {
  assert.throws(
    () => bridge.createUpgradeCheckRequestFromWebViewMessage({ type: "accountAction" }),
    /Unsupported PartPilot WebView message/
  );

  assert.throws(
    () =>
      bridge.createUpgradeCheckRequestFromWebViewMessage({
        type: "prepareUpgradeCheck",
        currentBuild: { cpu: 42 },
        selection: {
          gpu: {
            name: "Replacement GPU",
            productSegment: "desktop",
            researchStatus: "researched",
            desktopEligibility: "desktop_card",
          },
        },
      }),
    /must be a component model name/
  );
});

test("upgrade planner exposes candidate selection and clearly labels the local request preview", () => {
  assert.match(html, /Select for compatibility check/);
  assert.match(html, /prepareCompatibilityRequestPreview/);
  assert.match(html, /partPilotReceiveUpgradeRequest/);
  assert.match(html, /Request preview only/);
  assert.match(html, /not sent to a server/i);
});
