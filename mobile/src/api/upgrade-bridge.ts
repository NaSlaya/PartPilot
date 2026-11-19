import type { BuildSpec, UpgradeCheckRequest } from "./compatibility";
import {
  createUpgradeCheckRequest,
  type HardwareUpgradeSelection,
} from "./hardware-normalizer";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const CURRENT_COMPONENT_FIELDS = [
  ["cpu", "cpu"],
  ["motherboard", "motherboard"],
  ["ram", "ram"],
  ["gpu", "gpu"],
  ["psu", "psu"],
  ["case", "case"],
  ["cooler", "cpu_cooler"],
  ["storage", "storage"],
] as const;

function createModelOnlyBuild(value: unknown): BuildSpec {
  if (!isRecord(value)) {
    throw new Error("The current PC build sent by the app is invalid.");
  }

  const build: Record<string, { model: string }> = {};

  for (const [sourceKey, targetKey] of CURRENT_COMPONENT_FIELDS) {
    const supplied = value[sourceKey];

    if (supplied === undefined || supplied === null || supplied === "") {
      continue;
    }

    if (typeof supplied !== "string") {
      throw new Error(
        "The current " + sourceKey + " value must be a component model name."
      );
    }

    const model = supplied.trim();
    if (model) build[targetKey] = { model };
  }

  return build as unknown as BuildSpec;
}

/**
 * Validates a message from the existing WebView and creates a strict API
 * request. Current components are retained as model labels only. Candidate
 * CPU/GPU specifications are normalised from exact researched catalogue
 * records by hardware-normalizer.ts. No socket, dimensions, connectors,
 * BIOS support or power estimate is inferred here.
 */
export function createUpgradeCheckRequestFromWebViewMessage(
  value: unknown
): UpgradeCheckRequest {
  if (!isRecord(value) || value.type !== "prepareUpgradeCheck") {
    throw new Error("Unsupported PartPilot WebView message.");
  }

  const currentBuild = createModelOnlyBuild(value.currentBuild);

  if (!isRecord(value.selection)) {
    throw new Error("Choose at least one replacement component.");
  }

  const allowedKeys = new Set(["cpu", "gpu"]);
  for (const key of Object.keys(value.selection)) {
    if (!allowedKeys.has(key)) {
      throw new Error(
        "Compatibility request preparation currently supports CPU and GPU replacements only."
      );
    }
  }

  const selection: HardwareUpgradeSelection = {};

  if (value.selection.cpu !== undefined) {
    selection.cpu = value.selection.cpu as HardwareUpgradeSelection["cpu"];
  }

  if (value.selection.gpu !== undefined) {
    selection.gpu = value.selection.gpu as HardwareUpgradeSelection["gpu"];
  }

  return createUpgradeCheckRequest(currentBuild, selection);
}
