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

    if (allowZero && /^free(?:\\s+shipping)?$/i.test(text)) {
      return 0;
    }

    const amountPattern = /^(?:(?:A\\$|AUD)\\s*|\\$)?\\d[\\d,]*(?:\\.\\d{1,2})?(?:\\s*AUD)?$/i;
    if (!amountPattern.test(text)) return null;

    const numeric = Number(
      text
        .replace(/A\\$/gi, "")
        .replace(/AUD/gi, "")
        .replace(/\\$/g, "")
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

  root.PartPilotPriceRanking = Object.freeze({
    parseAmount,
    normaliseOffer,
    summarise,
  });
})(window);
