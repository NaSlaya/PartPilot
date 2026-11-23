const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const sandbox = { URL };
sandbox.globalThis = sandbox;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../assets/retailer-offer.js"), "utf8"), sandbox);
const { normaliseRetailerOffer: normalise, lowestConfirmedDelivered: lowest } = sandbox.PartPilotRetailerOffer;
const sample = {
  productName: "Example GPU", retailer: "Example Retailer",
  listingUrl: "https://www.scorptec.com.au/product/example", itemPriceAud: 100,
  condition: "new", stockStatus: "in_stock",
  capturedAt: "2026-11-23T00:00:00Z", shippingAud: 10,
  shippingPostcode: "3690", shippingIsPostcodeSpecific: true,
  liveCheckoutVerified: true, source: "retailer_checkout"
};
test("verified postcode-specific new in-stock offer can rank", () => {
  const result = normalise(sample, { postcode: "3690", now: "2026-11-23T01:00:00Z" });
  assert.equal(result.deliveredPriceAud, 110);
  assert.equal(result.eligibleForDeliveredRanking, true);
});
test("unknown shipping or mismatched postcode cannot rank", () => {
  assert.equal(normalise({ ...sample, shippingAud: undefined }, { postcode: "3690", now: "2026-11-23T01:00:00Z" }).deliveredPriceAud, null);
  assert.equal(normalise(sample, { postcode: "3000", now: "2026-11-23T01:00:00Z" }).deliveredPriceAud, null);
});
test("cache-only listing cannot claim delivered verification", () => {
  assert.equal(normalise({ ...sample, liveCheckoutVerified: false }, { postcode: "3690", now: "2026-11-23T01:00:00Z" }).deliveredPriceAud, null);
});
test("used, unavailable, or undated offers cannot rank", () => {
  for (const patch of [{ condition: "used" }, { stockStatus: "out_of_stock" }, { capturedAt: null }]) {
    assert.equal(normalise({ ...sample, ...patch }, { postcode: "3690", now: "2026-11-23T01:00:00Z" }).eligibleForDeliveredRanking, false);
  }
});
test("reject invalid prices and unsafe URL schemes", () => {
  assert.equal(normalise({ ...sample, itemPriceAud: "from $100" }), null);
  assert.equal(normalise({ ...sample, listingUrl: "javascript:alert(1)" }), null);
});
test("select lowest confirmed delivered only", () => {
  const a = normalise(sample, { postcode: "3690", now: "2026-11-23T01:00:00Z" });
  const b = normalise({ ...sample, itemPriceAud: 90, shippingAud: 30 }, { postcode: "3690", now: "2026-11-23T01:00:00Z" });
  const c = normalise({ ...sample, itemPriceAud: 50, liveCheckoutVerified: false }, { postcode: "3690", now: "2026-11-23T01:00:00Z" });
  assert.equal(lowest([a, b, c]).deliveredPriceAud, 110);
});

test("untrusted and lookalike retailer hosts are rejected", () => {
  for (const listingUrl of ["https://example.com/gpu", "https://scorptec.com.au.evil.example/gpu", "http://scorptec.com.au/gpu", "https://user:pass@scorptec.com.au/gpu"]) {
    assert.equal(normalise({ ...sample, listingUrl }), null);
  }
});
test("expired and future capture timestamps cannot rank", () => {
  assert.equal(normalise(sample, { postcode: "3690", now: "2026-11-25T01:00:00Z" }).eligibleForDeliveredRanking, false);
  assert.equal(normalise(sample, { postcode: "3690", now: "2026-11-22T01:00:00Z" }).eligibleForDeliveredRanking, false);
});
