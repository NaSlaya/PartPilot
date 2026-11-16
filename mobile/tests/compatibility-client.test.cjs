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
  "compatibility.ts"
);
const compiledPath = path.join(
  os.tmpdir(),
  "partpilot-compatibility-client-" + process.pid + ".cjs"
);

const source = fs.readFileSync(sourcePath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
});

fs.writeFileSync(compiledPath, compiled.outputText);
const api = require(compiledPath);

process.on("exit", () => {
  try {
    fs.rmSync(compiledPath, { force: true });
  } catch {}
});

const validReport = {
  status: "needs_verification",
  checks: [
    {
      code: "data_missing",
      title: "More information required",
      status: "needs_verification",
      detail: "Some component specifications are unknown.",
    },
  ],
  disclaimer: "Preliminary rule-engine result only.",
};

function makeResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

function makeOptions(fetchImpl, apiBaseUrl = "https://api.partpilot.test/") {
  return {
    apiBaseUrl,
    fetchImpl,
  };
}

test("existing-build check posts to the existing compatibility endpoint", async () => {
  let capturedUrl;
  let capturedInit;

  const build = {
    cpu: {
      model: "Example CPU",
      socket: "AM5",
    },
  };

  const report = await api.checkCompatibility(
    build,
    makeOptions(async (url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return makeResponse(validReport);
    })
  );

  assert.equal(
    capturedUrl,
    "https://api.partpilot.test/v1/compatibility/check"
  );
  assert.equal(capturedInit.method, "POST");
  assert.equal(capturedInit.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(capturedInit.body), build);
  assert.deepEqual(report, validReport);
});

test("upgrade check sends current build and only the selected replacements", async () => {
  let capturedUrl;
  let capturedInit;

  const request = {
    current_build: {
      cpu: {
        model: "Existing CPU",
        socket: "AM4",
      },
      motherboard: {
        model: "Existing motherboard",
        socket: "AM4",
      },
    },
    candidate_upgrades: {
      cpu: {
        model: "Candidate CPU",
        socket: "AM5",
      },
    },
  };

  const report = await api.checkUpgradeCompatibility(
    request,
    makeOptions(async (url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return makeResponse(validReport);
    })
  );

  assert.equal(
    capturedUrl,
    "https://api.partpilot.test/v1/compatibility/check-upgrade"
  );
  assert.equal(capturedInit.method, "POST");
  assert.deepEqual(JSON.parse(capturedInit.body), request);
  assert.deepEqual(report, validReport);
});

test("upgrade check preserves unknown fields as omitted instead of inventing them", async () => {
  let capturedBody;

  const request = {
    current_build: {},
    candidate_upgrades: {
      gpu: {
        model: "Candidate GPU",
      },
    },
  };

  await api.checkUpgradeCompatibility(
    request,
    makeOptions(async (_url, init) => {
      capturedBody = JSON.parse(init.body);
      return makeResponse(validReport);
    })
  );

  assert.deepEqual(capturedBody, request);
  assert.equal(
    Object.prototype.hasOwnProperty.call(
      capturedBody.candidate_upgrades.gpu,
      "length_mm"
    ),
    false
  );
});

test("HTTP errors retain the server status and useful validation detail", async () => {
  await assert.rejects(
    () =>
      api.checkUpgradeCompatibility(
        {
          current_build: {},
          candidate_upgrades: {},
        },
        makeOptions(async () =>
          makeResponse(
            {
              detail: [
                {
                  loc: ["body", "candidate_upgrades"],
                  msg: "At least one component is required.",
                },
              ],
            },
            422
          )
        )
      ),
    error =>
      error instanceof api.CompatibilityApiError &&
      error.code === "http" &&
      error.status === 422 &&
      error.message.includes("candidate_upgrades")
  );
});

test("network errors are returned as typed compatibility errors", async () => {
  await assert.rejects(
    () =>
      api.checkCompatibility(
        {},
        makeOptions(async () => {
          throw new Error("offline");
        })
      ),
    error =>
      error instanceof api.CompatibilityApiError &&
      error.code === "network" &&
      error.message.includes("offline")
  );
});

test("HTTP is rejected unless local development explicitly enables it", async () => {
  await assert.rejects(
    () =>
      api.checkUpgradeCompatibility(
        {
          current_build: {},
          candidate_upgrades: {
            gpu: {
              model: "Candidate GPU",
            },
          },
        },
        makeOptions(async () => makeResponse(validReport), "http://localhost:8000")
      ),
    error =>
      error instanceof api.CompatibilityApiError &&
      error.code === "configuration"
  );
});

test("malformed successful responses are rejected", async () => {
  await assert.rejects(
    () =>
      api.checkUpgradeCompatibility(
        {
          current_build: {},
          candidate_upgrades: {
            gpu: {
              model: "Candidate GPU",
            },
          },
        },
        makeOptions(async () => makeResponse({ status: "maybe", checks: [] }))
      ),
    error =>
      error instanceof api.CompatibilityApiError &&
      error.code === "invalid_response"
  );
});
