/* PartPilot price ranking: only rank delivered prices when shipping is confirmed for the user's postcode. */
(function (root) {
  "use strict";

  function parseAmount(value, allowZero) {
    if (typeof value === "number") {
      if (!Number.isFinite(value) || value < 0 || (!allowZero && value === 0)) {
        return null;
      }
      return value;
    }

    if (typeof value !== "string") return null;

    const text = value.trim();
    if (!text) return null;

    if (allowZero && /^free(?:\s+shipping)?$/i.test(text)) {
      return 0;
    }

    const amountPattern = /^(?:(?:A\$|AUD)\s*|\$)?\d[\d,]*(?:\.\d{1,2})?(?:\s*AUD)?$/i;
    if (!amountPattern.test(text)) return null;

    const numeric = Number(
      text
        .replace(/A\$/gi, "")
        .replace(/AUD/gi, "")
        .replace(/\$/g, "")
        .replace(/,/g, "")
        .trim()
    );

    if (!Number.isFinite(numeric) || numeric < 0 || (!allowZero && numeric === 0)) {
      return null;
    }

    return numeric;
  }

  function itemPriceFor(product) {
    if (!product || typeof product !== "object") return null;
    const raw =
      product.price ??
      product.displayed_price ??
      product.amount ??
      product.current_price;
    return parseAmount(raw, false);
  }

  function shippingFor(product) {
    const raw =
      product?.shipping?.price ??
      product?.shipping_cost ??
      product?.delivery_price;

    if (raw === undefined || raw === null) {
      return { known: false, amount: null };
    }

    const amount = parseAmount(raw, true);
    if (amount === null) {
      return { known: false, amount: null };
    }

    return { known: true, amount };
  }

  function normaliseOffer(product) {
    const itemPrice = itemPriceFor(product);
    if (itemPrice === null) return null;

    const shipping = shippingFor(product);
    return {
      itemPrice,
      shippingKnown: shipping.known,
      shippingPrice: shipping.amount,
      deliveredPrice: shipping.known
        ? itemPrice + shipping.amount
        : null,
      product,
    };
  }

  function lowestBy(offers, field) {
    if (!offers.length) return null;
    return offers.reduce((best, offer) =>
      offer[field] < best[field] ? offer : best
    );
  }

  function summarise(products, options) {
    const settings = options || {};
    const offers = (Array.isArray(products) ? products : [])
      .map(normaliseOffer)
      .filter(Boolean);

    const lowestItem = lowestBy(offers, "itemPrice");
    const postcodeConfirmed =
      settings.postcodeProvided === true &&
      settings.shippingIsPostcodeSpecific === true;

    const deliveredOffers = postcodeConfirmed
      ? offers.filter(offer => offer.shippingKnown)
      : [];

    return {
      offers,
      lowestItem,
      lowestDelivered: lowestBy(deliveredOffers, "deliveredPrice"),
      postcodeConfirmed,
    };
  }

  const TRUSTED_RETAILER_DOMAINS = [
    "scorptec.com.au",
    "centrecom.com.au",
    "pccasegear.com",
    "mwave.com.au",
    "umart.com.au",
    "jw.com.au",
    "computeralliance.com.au",
    "ple.com.au",
    "msy.com.au",
    "pcbyte.com.au",
    "amazon.com.au",
    "ebay.com.au",
    "aliexpress.com",
    "jbhifi.com.au",
    "lianex.ai",
    "cplonline.com.au",
    "bpctech.com.au",
    "techfast.com.au",
    "skycomp.com.au",
    "ijk.com.au",
    "techbuy.com.au",
    "megabuy.com.au",
    "auspcmarket.com.au",
    "devicedeal.com.au",
    "budgetpc.com.au",
    "pclan.com.au",
    "dcomponline.com.au",
    "auscompcomputers.com",
    "photechcomputers.com.au",
    "onlinecomputer.com.au",
    "i-tech.com.au",
    "thermaltake.com.au",
    "mikepc.com.au",
    "htech.com.au",
    "meowcomputer.com.au",
    "jlicomputers.com.au",
    "kogan.com",
    "officeworks.com.au",
    "harveynorman.com.au",
    "thegoodguys.com.au",
    "pcpartsaustralia.com",
  ];

  function isTrustedProductHost(hostname) {
    const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
    return TRUSTED_RETAILER_DOMAINS.some(
      domain => host === domain || host.endsWith("." + domain)
    );
  }

  /**
   * Cached product URLs are untrusted upstream data. Only allow HTTPS links
   * on known Australian retailer/marketplace domains. Lianex permalinks are
   * accepted only as root-relative paths on lianex.ai.
   */
  function safeProductUrl(product) {
    if (!product || typeof product !== "object") return null;

    if (typeof product.url === "string" && product.url.trim()) {
      try {
        const parsed = new URL(product.url.trim());
        if (
          parsed.protocol !== "https:" ||
          parsed.username ||
          parsed.password ||
          !isTrustedProductHost(parsed.hostname)
        ) {
          return null;
        }
        return parsed.href;
      } catch {
        return null;
      }
    }

    if (
      typeof product.permalink !== "string" ||
      !/^\/(?!\/)/.test(product.permalink) ||
      /[\\\u0000-\u001f]/.test(product.permalink)
    ) {
      return null;
    }

    try {
      const parsed = new URL(product.permalink, "https://lianex.ai");
      if (parsed.origin !== "https://lianex.ai") return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  root.PartPilotPriceRanking = Object.freeze({
    parseAmount,
    normaliseOffer,
    summarise,
    safeProductUrl,
  });
})(window);
