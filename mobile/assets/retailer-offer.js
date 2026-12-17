/* PartPilot retailer offer contract v1. Unverified data never becomes a confirmed delivered price. */
(function (root) {
  "use strict";

  function amount(value, allowZero = false) {
    if (typeof value === "string") {
      if (!/^(?:AUD\s*|A\$\s*|\$\s*)?\d[\d,]*(?:\.\d{1,2})?(?:\s*AUD)?$/i.test(value.trim())) return null;
      value = Number(value.replace(/AUD|A\$|\$|,/gi, "").trim());
    }
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && (allowZero || value > 0)
      ? Math.round(value * 100) / 100 : null;
  }

  const TRUSTED_HOSTS = ["scorptec.com.au", "centrecom.com.au", "pccasegear.com", "mwave.com.au", "umart.com.au", "jw.com.au", "computeralliance.com.au", "ple.com.au", "msy.com.au", "pcbyte.com.au", "amazon.com.au", "ebay.com.au", "aliexpress.com", "jbhifi.com.au", "lianex.ai","cplonline.com.au","bpctech.com.au","techfast.com.au","skycomp.com.au","ijk.com.au","techbuy.com.au","megabuy.com.au","auspcmarket.com.au","devicedeal.com.au","budgetpc.com.au","pclan.com.au","dcomponline.com.au","auscompcomputers.com","photechcomputers.com.au","onlinecomputer.com.au","i-tech.com.au","thermaltake.com.au","mikepc.com.au","htech.com.au","meowcomputer.com.au","jlicomputers.com.au","kogan.com","officeworks.com.au","harveynorman.com.au","thegoodguys.com.au","pcpartsaustralia.com"];
  const MAX_AGE_MS = 24 * 60 * 60 * 1000;

  function safeHttps(url) {
    if (typeof url !== "string") return null;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" || parsed.username || parsed.password || !TRUSTED_HOSTS.some(host => parsed.hostname.toLowerCase() === host || parsed.hostname.toLowerCase().endsWith("." + host))) return null;
      return parsed.href;
    } catch { return null; }
  }

  function normaliseRetailerOffer(raw, context = {}) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const productName = typeof raw.productName === "string" ? raw.productName.trim() : "";
    const retailer = typeof raw.retailer === "string" ? raw.retailer.trim() : "";
    const listingUrl = safeHttps(raw.listingUrl);
    const itemPriceAud = amount(raw.itemPriceAud);
    if (!productName || !retailer || !listingUrl || itemPriceAud === null) return null;

    const condition = ["new", "refurbished", "used"].includes(raw.condition) ? raw.condition : "unknown";
    const stockStatus = ["in_stock", "out_of_stock", "preorder"].includes(raw.stockStatus)
      ? raw.stockStatus : "unknown";
    const capturedAt = typeof raw.capturedAt === "string" && !Number.isNaN(Date.parse(raw.capturedAt))
      ? new Date(raw.capturedAt).toISOString() : null;
    const now = context.now === undefined ? Date.now() : new Date(context.now).getTime();
    const capturedMs = capturedAt === null ? NaN : Date.parse(capturedAt);
    const fresh = Number.isFinite(now) && Number.isFinite(capturedMs) && capturedMs <= now && now - capturedMs <= MAX_AGE_MS;
    const postcode = typeof context.postcode === "string" && /^\d{4}$/.test(context.postcode)
      ? context.postcode : null;
    const shippingPostcode = typeof raw.shippingPostcode === "string" && /^\d{4}$/.test(raw.shippingPostcode)
      ? raw.shippingPostcode : null;
    const shippingAud = amount(raw.shippingAud, true);
    const shippingVerified = postcode !== null &&
      shippingPostcode === postcode &&
      raw.shippingIsPostcodeSpecific === true &&
      shippingAud !== null;
    const eligibleForDeliveredRanking = shippingVerified &&
      condition === "new" &&
      stockStatus === "in_stock" &&
      fresh &&
      raw.liveCheckoutVerified === true;

    return Object.freeze({
      productName, retailer, listingUrl, itemPriceAud,
      condition, stockStatus, capturedAt, fresh,
      source: typeof raw.source === "string" ? raw.source : "unknown",
      shippingPostcode: shippingVerified ? postcode : null,
      shippingAud: shippingVerified ? shippingAud : null,
      liveCheckoutVerified: raw.liveCheckoutVerified === true,
      deliveredPriceAud: eligibleForDeliveredRanking
        ? Math.round((itemPriceAud + shippingAud) * 100) / 100 : null,
      eligibleForDeliveredRanking
    });
  }

  function lowestConfirmedDelivered(offers) {
    return (Array.isArray(offers) ? offers : [])
      .filter(offer => offer && offer.eligibleForDeliveredRanking === true &&
        typeof offer.deliveredPriceAud === "number")
      .reduce((best, offer) =>
        best === null || offer.deliveredPriceAud < best.deliveredPriceAud ? offer : best, null);
  }

  root.PartPilotRetailerOffer = Object.freeze({ normaliseRetailerOffer, lowestConfirmedDelivered });
})(typeof window !== "undefined" ? window : globalThis);
