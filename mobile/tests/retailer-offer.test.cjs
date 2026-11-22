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
  listingUrl: "https://example.com/gpu", itemPriceAud: 100,
  condition: "new", stockStatus: "in_stock",
  capturedAt: "2026-11-23T00:00:00Z", shippingAud: 10,
  shippingPostcode: "3690", shippingIsPostcodeSpecific: true,
  liveCheckoutVerified: true, source: "retailer_checkout"
};
test("verified postcode-specific new in-stock offer can rank", () => {
  const result = normalise(sample, { postcode: "3690" });
  assert.equal(result.deliveredPriceAud, 110);
  assert.equal(result.eligibleForDeliveredRanking, true);
});
test("unknown shipping or mismatched postcode cannot rank", () => {
  assert.equal(normalise({ ...sample, shippingAud: undefined }, { postcode: "3690" }).deliveredPriceAud, null);
  assert.equal(normalise(sample, { postcode: "3000" }).deliveredPriceAud, null);
});
test("cache-only listing cannot claim delivered verification", () => {
  assert.equal(normalise({ ...sample, liveCheckoutVerified: false }, { postcode: "3690" }).deliveredPriceAud, null);
});
test("used, unavailable, or undated offers cannot rank", () => {
  for (const patch of [{ condition: "used" }, { stockStatus: "out_of_stock" }, { capturedAt: null }]) {
    assert.equal(normalise({ ...sample, ...patch }, { postcode: "3690" }).eligibleForDeliveredRanking, false);
  }
});
test("reject invalid prices and unsafe URL schemes", () => {
  assert.equal(normalise({ ...sample, itemPriceAud: "from $100" }), null);
  assert.equal(normalise({ ...sample, listingUrl: "javascript:alert(1)" }), null);
});
test("select lowest confirmed delivered only", () => {
  const a = normalise(sample, { postcode: "3690" });
  const b = normalise({ ...sample, itemPriceAud: 90, shippingAud: 30 }, { postcode: "3690" });
  const c = normalise({ ...sample, itemPriceAud: 50, liveCheckoutVerified: false }, { postcode: "3690" });
  assert.equal(lowest([a, b, c]).deliveredPriceAud, 110);
});
