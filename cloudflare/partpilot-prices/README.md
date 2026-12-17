# PartPilot price comparison v2

This branch adds a separate Cloudflare Worker so the existing accounts, payments and research Worker is unchanged. It combines the existing Lianex-backed /prices API with seven candidate Shopify storefront integrations using the documented predictive-search JSON endpoint. Each storefront is independently fallible; blocked, rate-limited or unsupported endpoints are marked unavailable and are not bypassed. Verify each retailer's permission/terms and AUD storefront behavior before broad production use. Results are limited to 50 catalogue candidates and 10 suggestions per storefront. The UI displays 40 retailer and 8 comparison-site external searches separately. These links are not automated price integrations. No paid API is needed by the new code.

The worker only returns indicative AUD item prices, exact-token/model matches, and no confirmed shipping. Never treat storefront results as checkout quotes. A five-minute cache (one minute on partial failure) avoids repeated requests; production rate limiting is recommended before wide public rollout.

## Checks

From repository root: `node --test mobile/tests/price-search.test.cjs cloudflare/partpilot-prices/worker.test.mjs`. From mobile: `npm run test:compatibility`, `npm run typecheck`. To regenerate embedded HTML run `node scripts/generate-html.mjs` in mobile. Run Android build and smoke-test saved builds, upgrades, sign-in, donation flows, keyboard, search, and external links before merging.

## Deployment

Deploy `worker.mjs` with its shared `../../mobile/assets/price-search.js` dependency bundled (e.g. Cloudflare build tooling), to an isolated Worker named `partpilot-prices`. The app falls back to the existing price endpoint if the new Worker cannot respond. Do not replace the existing `partpilot-api` Worker. No account secrets are needed. Verify live endpoint and source status on representative models before publishing the app.
