export type ResultStatus =
  | "compatible"
  | "incompatible"
  | "needs_verification";

export interface CPU {
  model?: string | null;
  socket?: string | null;
}

export interface Motherboard {
  model?: string | null;
  socket?: string | null;
  cpu_support_status?: ResultStatus | null;
  memory_type?: string | null;
  max_memory_gb?: number | null;
  memory_slots?: number | null;
  supported_storage_interfaces?: string[] | null;
  form_factor?: string | null;
}

export interface RAM {
  model?: string | null;
  memory_type?: string | null;
  capacity_gb?: number | null;
  module_count?: number | null;
}

export interface GPU {
  model?: string | null;
  length_mm?: number | null;
  required_power_connectors?: string[] | null;
}

export interface PSU {
  model?: string | null;
  rated_watts?: number | null;
  available_connectors?: string[] | null;
}

export interface PCCase {
  model?: string | null;
  max_gpu_length_mm?: number | null;
  max_cpu_cooler_height_mm?: number | null;
  supported_motherboard_form_factors?: string[] | null;
}

export interface CPUCooler {
  model?: string | null;
  supported_sockets?: string[] | null;
  height_mm?: number | null;
}

export interface Storage {
  model?: string | null;
  interface?: string | null;
}

/**
 * Mirrors backend/app/schemas.py BuildSpec.
 * Omit unknown components and unknown fields rather than guessing them.
 */
export interface BuildSpec {
  cpu?: CPU | null;
  motherboard?: Motherboard | null;
  ram?: RAM | null;
  gpu?: GPU | null;
  psu?: PSU | null;
  case?: PCCase | null;
  cpu_cooler?: CPUCooler | null;
  storage?: Storage | null;
  estimated_system_power_w?: number | null;
}

export interface CheckResult {
  code: string;
  title: string;
  status: ResultStatus;
  detail: string;
}

export interface CompatibilityReport {
  status: ResultStatus;
  checks: CheckResult[];
  disclaimer: string;
}

export type CompatibilityApiErrorCode =
  | "configuration"
  | "network"
  | "http"
  | "invalid_response";

export class CompatibilityApiError extends Error {
  readonly code: CompatibilityApiErrorCode;
  readonly status?: number;

  constructor(
    code: CompatibilityApiErrorCode,
    message: string,
    status?: number
  ) {
    super(message);
    this.name = "CompatibilityApiError";
    this.code = code;
    this.status = status;
  }
}

export interface CompatibilityRequestOptions {
  /** Base URL of the deployed FastAPI service, e.g. https://api.example.com */
  apiBaseUrl: string;
  /** Only set true for a deliberately chosen local development HTTP server. */
  allowInsecureHttp?: boolean;
  /** Optional injection point for tests. */
  fetchImpl?: typeof fetch;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isResultStatus(value: unknown): value is ResultStatus {
  return (
    value === "compatible" ||
    value === "incompatible" ||
    value === "needs_verification"
  );
}

function isCompatibilityReport(value: unknown): value is CompatibilityReport {
  if (!isRecord(value)) return false;
  if (!isResultStatus(value.status)) return false;
  if (typeof value.disclaimer !== "string") return false;
  if (!Array.isArray(value.checks)) return false;

  return value.checks.every((check: unknown) => {
    if (!isRecord(check)) return false;
    return (
      typeof check.code === "string" &&
      typeof check.title === "string" &&
      isResultStatus(check.status) &&
      typeof check.detail === "string"
    );
  });
}

function getBaseUrl(
  apiBaseUrl: string,
  allowInsecureHttp: boolean
): string {
  const trimmed = apiBaseUrl.trim().replace(/\/+$/, "");

  if (!trimmed) {
    throw new CompatibilityApiError(
      "configuration",
      "The PartPilot FastAPI base URL has not been configured."
    );
  }

  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    throw new CompatibilityApiError(
      "configuration",
      "The PartPilot FastAPI base URL must be a valid absolute URL."
    );
  }

  if (
    parsed.protocol !== "https:" &&
    !(allowInsecureHttp && parsed.protocol === "http:")
  ) {
    throw new CompatibilityApiError(
      "configuration",
      "Use HTTPS for the compatibility API. HTTP is allowed only when allowInsecureHttp is explicitly enabled for local development."
    );
  }

  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new CompatibilityApiError(
      "configuration",
      "The API base URL must not contain credentials, a query string or a fragment."
    );
  }

  return trimmed;
}

function describeApiError(payload: unknown): string {
  if (!isRecord(payload)) return "The compatibility API returned an error.";

  if (typeof payload.error === "string" && payload.error.trim()) {
    return payload.error;
  }

  if (typeof payload.message === "string" && payload.message.trim()) {
    return payload.message;
  }

  if (typeof payload.detail === "string" && payload.detail.trim()) {
    return payload.detail;
  }

  if (Array.isArray(payload.detail)) {
    const messages = payload.detail.map((item: unknown) => {
      if (!isRecord(item)) return "Invalid request";
      const location = Array.isArray(item.loc)
        ? item.loc.map(String).join(".")
        : "";
      const message =
        typeof item.msg === "string" ? item.msg : "Invalid request";
      return location ? `${location}: ${message}` : message;
    });

    if (messages.length) return messages.join("; ");
  }

  return "The compatibility API rejected the request.";
}

/**
 * Sends a normalised candidate build to FastAPI.
 *
 * This client deliberately does not convert free-text component names into
 * specifications. The caller must supply facts from a trusted catalogue or
 * leave unknown fields/components out of the request.
 */
export async function checkCompatibility(
  build: BuildSpec,
  options: CompatibilityRequestOptions
): Promise<CompatibilityReport> {
  const baseUrl = getBaseUrl(
    options.apiBaseUrl,
    options.allowInsecureHttp === true
  );
  const fetchImpl = options.fetchImpl ?? fetch;

  let response: Response;

  try {
    response = await fetchImpl(`${baseUrl}/v1/compatibility/check`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(build),
    });
  } catch (error) {
    const detail =
      error instanceof Error && error.message
        ? ` ${error.message}`
        : "";

    throw new CompatibilityApiError(
      "network",
      `Could not reach the PartPilot compatibility API.${detail}`
    );
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new CompatibilityApiError(
      "http",
      describeApiError(payload),
      response.status
    );
  }

  if (!isCompatibilityReport(payload)) {
    throw new CompatibilityApiError(
      "invalid_response",
      "The server response did not match the PartPilot compatibility report format.",
      response.status
    );
  }

  return payload;
}
