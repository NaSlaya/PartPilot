import type {
  BuildSpec,
  CPU,
  GPU,
  UpgradeCheckRequest,
} from "./compatibility";

export type HardwareCatalogueRecord = Readonly<Record<string, unknown>>;

export interface HardwareUpgradeSelection {
  cpu?: HardwareCatalogueRecord;
  gpu?: HardwareCatalogueRecord;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredText(
  record: Record<string, unknown>,
  field: string,
  label: string
): string {
  const value = record[field];

  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${label} is missing its verified ${field} value.`);
  }

  return value.trim();
}

function assertResearchedDesktop(
  value: unknown,
  label: string
): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`${label} catalogue entry is invalid.`);
  }

  if (value.researchStatus !== "researched") {
    throw new Error(
      `${label} has not passed the research process and cannot be used for compatibility checks.`
    );
  }

  if (value.productSegment !== "desktop") {
    throw new Error(
      `${label} is not classified as a desktop component.`
    );
  }

  return value;
}

/**
 * Convert a researched desktop CPU catalogue record into the strict FastAPI
 * CPU schema. A missing socket stays missing; no socket is inferred from a name.
 */
export function normaliseCpuCatalogueEntry(value: unknown): CPU {
  const record = assertResearchedDesktop(value, "CPU");
  const model = requiredText(record, "name", "CPU");
  const socket =
    typeof record.socket === "string" && record.socket.trim()
      ? record.socket.trim()
      : undefined;

  return {
    model,
    ...(socket ? { socket } : {}),
  };
}

/**
 * Convert a researched desktop GPU catalogue record into the strict FastAPI
 * GPU schema. The current imported GPU catalogue does not provide the
 * per-card length or connector facts required by that schema, so they are
 * deliberately omitted and the backend must return needs_verification.
 */
export function normaliseGpuCatalogueEntry(value: unknown): GPU {
  const record = assertResearchedDesktop(value, "GPU");
  const eligibility = record.desktopEligibility;

  if (
    eligibility !== "desktop_card" &&
    eligibility !== "desktop_integrated"
  ) {
    throw new Error(
      "GPU is not classified as an eligible desktop graphics component."
    );
  }

  return {
    model: requiredText(record, "name", "GPU"),
  };
}

/**
 * Build a multi-component upgrade request from selected researched catalogue
 * entries. Only selected replacements are included in candidate_upgrades;
 * all other existing parts remain in current_build.
 */
export function createUpgradeCheckRequest(
  currentBuild: BuildSpec,
  selection: HardwareUpgradeSelection
): UpgradeCheckRequest {
  const candidateUpgrades: BuildSpec = {};

  if (selection.cpu !== undefined) {
    candidateUpgrades.cpu = normaliseCpuCatalogueEntry(selection.cpu);
  }

  if (selection.gpu !== undefined) {
    candidateUpgrades.gpu = normaliseGpuCatalogueEntry(selection.gpu);
  }

  if (Object.keys(candidateUpgrades).length === 0) {
    throw new Error(
      "Select at least one researched desktop CPU or GPU upgrade."
    );
  }

  return {
    current_build: currentBuild,
    candidate_upgrades: candidateUpgrades,
  };
}
