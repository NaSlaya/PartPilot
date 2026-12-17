// Native Android transport for the bundled price UI. No arbitrary URLs or credentials.
const ENDPOINTS = {
  live: "https://partpilot-prices.wrightmax119.workers.dev/prices",
  cached: "https://partpilot-api.wrightmax119.workers.dev/prices",
} as const;
const FILTERS: Record<string, readonly string[]> = {
  category: ["all","cpu","gpu","motherboard","ram","storage","psu","cooler","case","fans","monitor","networking","peripherals","audio","webcam","ups","captureCard"],
  sort: ["price","price_desc","best_match"],
  marketplace: ["ebay","amazon","aliexpress","jbhifi"],
  condition: ["new","used","refurbished"],
  fresher_than: ["24h","7d","30d"],
  in_stock: ["1"],
};
export function priceRequestUrl(message: unknown): string {
  if (!message || typeof message !== "object") throw new Error("Invalid price request");
  const m = message as Record<string, unknown>;
  if (m.type !== "priceRequest" || (m.source !== "live" && m.source !== "cached")) throw new Error("Invalid price source");
  if (typeof m.query !== "string" || m.query.length > 1500) throw new Error("Invalid price query");
  const input = new URLSearchParams(m.query);
  const q = (input.get("q") || "").trim();
  if (!q || q.length > 160) throw new Error("Enter a valid component model.");
  const result = new URLSearchParams({q});
  for (const [key, values] of Object.entries(FILTERS)) {
    const v = input.get(key);
    if (v && values.includes(v)) result.set(key, v);
  }
  if (m.source === "cached") {
    result.set("limit", "50");
    const offset = Number(input.get("offset") || 0);
    result.set("offset", String(Number.isSafeInteger(offset) && offset >= 0 && offset <= 5000 ? offset : 0));
  }
  return ENDPOINTS[m.source] + "?" + result.toString();
}
export function priceReplyScript(payload: unknown): string {
  return "if(window.partPilotPriceReply){window.partPilotPriceReply(" +
    JSON.stringify(payload).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029") +
    ");}true;";
}
export async function fetchPriceData(message: unknown, signal: AbortSignal, fetcher: typeof fetch = fetch): Promise<Record<string, unknown>> {
  const url = priceRequestUrl(message);
  const response = await fetcher(url, {method:"GET", headers:{Accept:"application/json"}, signal});
  if (!response.ok) throw new Error("Price service HTTP " + response.status);
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !Array.isArray((data as Record<string, unknown>).products)) throw new Error("Invalid price service response");
  return data as Record<string, unknown>;
}
