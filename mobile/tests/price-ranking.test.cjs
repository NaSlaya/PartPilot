const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const mobileRoot = path.join(__dirname, "..");
const rankingPath = path.join(mobileRoot, "assets", "price-ranking.js");
const htmlPath = path.join(mobileRoot, "assets", "partpilot.html");
const generatorPath = path.join(mobileRoot, "scripts", "generate-html.mjs");

const sandbox = { window: {}, URL };
vm.runInNewContext(
  fs.readFileSync(rankingPath, "utf8"),
  sandbox,
  { timeout: 5000 }
);

const ranking = sandbox.window.PartPilotPriceRanking;
const html = fs.readFileSync(htmlPath, "utf8");
const generator = fs.readFileSync(generatorPath, "utf8");

test("parses Australian dollar strings without accepting ambiguous prices", () => {
  assert.equal(ranking.parseAmount("$1,299.95", false), 1299.95);
  assert.equal(ranking.parseAmount("AUD 899.00", false), 899);
  assert.equal(ranking.parseAmount("from $899", false), null);
  assert.equal(ranking.parseAmount("contact retailer", false), null);
});

test("explicit free shipping is a known zero-dollar shipping cost", () => {
  const offer = ranking.normaliseOffer({
    price: "$499.00",
    shipping: { price: "Free shipping" },
  });

  assert.equal(offer.itemPrice, 499);
  assert.equal(offer.shippingKnown, true);
  assert.equal(offer.shippingPrice, 0);
  assert.equal(offer.deliveredPrice, 499);
});

test("missing shipping never becomes zero-dollar or delivered pricing", () => {
  const offer = ranking.normaliseOffer({ price: 499 });

  assert.equal(offer.shippingKnown, false);
  assert.equal(offer.shippingPrice, null);
  assert.equal(offer.deliveredPrice, null);
});

test("delivered ranking is withheld when no Australian postcode is supplied", () => {
  const result = ranking.summarise(
    [
      { price: 100, shipping_cost: 5 },
      { price: 95, shipping_cost: 2 },
    ],
    { postcodeProvided: false, shippingIsPostcodeSpecific: true }
  );

  assert.equal(result.lowestItem.itemPrice, 95);
  assert.equal(result.lowestDelivered, null);
});

test("delivered ranking is withheld when shipping is not postcode-specific", () => {
  const result = ranking.summarise(
    [{ price: 100, shipping_cost: 5 }],
    { postcodeProvided: true, shippingIsPostcodeSpecific: false }
  );

  assert.equal(result.lowestDelivered, null);
});

test("lowest delivered price excludes cheaper listings with unknown shipping", () => {
  const result = ranking.summarise(
    [
      { name: "A", price: 100, shipping: { price: 50 } },
      { name: "B", price: 120, shipping: { price: 10 } },
      { name: "C", price: 80 },
    ],
    { postcodeProvided: true, shippingIsPostcodeSpecific: true }
  );

  assert.equal(result.lowestItem.product.name, "C");
  assert.equal(result.lowestDelivered.product.name, "B");
  assert.equal(result.lowestDelivered.deliveredPrice, 130);
});

test("offers without a usable item price are excluded", () => {
  const result = ranking.summarise(
    [
      { name: "Unknown", price: "Contact retailer", shipping_cost: 0 },
      { name: "Zero", price: 0, shipping_cost: 0 },
      { name: "Valid", price: "$250.00", shipping_cost: "Free" },
    ],
    { postcodeProvided: true, shippingIsPostcodeSpecific: true }
  );

  assert.equal(result.offers.length, 1);
  assert.equal(result.lowestDelivered.deliveredPrice, 250);
});

test("upgrade price lookup requires postcode-specific shipping before it updates price rankings", () => {
  const start = html.indexOf("function loadUpgradeBestPrice(");
  const end = html.indexOf("\nfunction selectUpgradeForPriceSearch", start);
  assert.ok(start >= 0 && end > start, "price lookup function should exist");

  const lookup = html.slice(start, end);
  assert.match(lookup, /PartPilotPriceRanking\?\.summarise/);
  assert.match(lookup, /postcodeProvided:\s*\/\^\\d\{4\}\$\/\.test\(postcode\)/);
  assert.match(lookup, /shippingIsPostcodeSpecific:\s*data\.shippingIsPostcodeSpecific\s*===\s*true/);
  assert.match(lookup, /lowestDelivered/);
});

test("HTML generator embeds the price-ranking helper after the hardware engine", () => {
  assert.match(generator, /assets\/price-ranking\.js/);
  assert.match(generator, /PartPilotPriceRanking/);
});

test("HTML generator removes the previous ranking script before embedding a fresh copy", () => {
  const embeddedScript =
    "<script>\n" + fs.readFileSync(rankingPath, "utf8") + "\n</script>";
  const stripped = embeddedScript.replace(
    /<script>\s*\/\* PartPilot price ranking:[\s\S]*?root\.PartPilotPriceRanking[\s\S]*?<\/script>/g,
    ""
  );

  assert.equal(stripped.includes("PartPilotPriceRanking"), false);
  assert.match(generator, /PartPilot price ranking:/);
});


test("safe product links allow HTTPS URLs on known Australian retailer domains", () => {
  assert.equal(
    ranking.safeProductUrl({ url: "https://www.scorptec.com.au/product/example" }),
    "https://www.scorptec.com.au/product/example"
  );
  assert.equal(
    ranking.safeProductUrl({ url: "https://www.amazon.com.au/dp/example" }),
    "https://www.amazon.com.au/dp/example"
  );
});

test("safe product links reject script, data, insecure and lookalike destinations", () => {
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "http://www.scorptec.com.au/product/example",
    "https://scorptec.com.au.attacker.example/product/example",
    "https://user:password@scorptec.com.au/product/example",
    "https://unknown-retailer.example/product/example"
  ]) {
    assert.equal(ranking.safeProductUrl({ url }), null, url);
  }
});

test("safe product links accept only root-relative Lianex permalinks", () => {
  assert.equal(
    ranking.safeProductUrl({ permalink: "/products/example" }),
    "https://lianex.ai/products/example"
  );
  assert.equal(ranking.safeProductUrl({ permalink: "//attacker.example/path" }), null);
  assert.equal(ranking.safeProductUrl({ permalink: "https://attacker.example/path" }), null);
  assert.equal(ranking.safeProductUrl({ permalink: "/\\\\attacker.example/path" }), null);
});

test("HTML product cards use the validated URL helper and noreferrer", () => {
  const start = html.indexOf("function renderPriceProduct(");
  const end = html.indexOf("\\nasync function fetchPricePage(", start);
  assert.ok(start >= 0 && end > start, "product renderer should exist");
  const renderer = html.slice(start, end);
  assert.match(renderer, /PartPilotPriceRanking\\?\\.safeProductUrl\\(p\\)/);
  assert.match(renderer, /rel="noopener noreferrer"/);
  assert.match(renderer, /No trusted HTTPS retailer link supplied/);
  assert.doesNotMatch(renderer, /href="\\$\\{escapeHTML\\(link\\)\\}"/);
});
