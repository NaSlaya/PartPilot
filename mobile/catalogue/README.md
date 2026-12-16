# PartPilot desktop catalogue

The snapshot contains **62,213 searchable entries in 21 categories**. Entries include model families, distinct retail variants, workstation and legacy hardware, peripherals and accessories. Different supplier names may refer to the same physical product. Coverage varies by source. No current price, retailer availability, complete fit or benchmark verification is implied.

## Included data

- [PC Part Dataset](https://github.com/docyx/pc-part-dataset/tree/c52a04ca9465c83997ed335f7767b09a2005dd26) by Doc Oliver, sourced from PCPartPicker, July 2025. [MIT licence](parts-LICENSE.txt). All hardware categories are imported. Software is omitted.
- [TechFuelHQ PC Builder Parts Dataset](https://techfuelhq.com/tools/pc-builder/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Snapshot](https://github.com/iBlessi/pc-builder-parts/tree/bf3a2c62b9fd1354c6e4425d35ad0d327d9f6304). CPU socket, core and thread data also supplement the Android hardware import.
- [Pricify (pricify.ai)](https://pricify.ai), week ending 13 December 2026, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Model and part number source](https://github.com/pricify-ai/pc-hardware-prices/tree/9259044eeeb152ea9477a19c4146f947a9016817). No retailer prices, links or stock data are imported.
- Existing PartPilot presets, rated reference catalogue and [CPU and GPU worklists](https://github.com/NaSlaya/partpilot-gpu-worklist/tree/e68c2048ac6f93941b55433c4d5fe405e0302e43).

PartPilot filters, reformats, groups and merges the source records. A model key includes category and a normalised selection name. Important variant details such as kit configuration, capacity, memory speed, GPU chipset and colour remain in the name where available. Rows without reliable desktop classification may remain, particularly older OEM listings. Integrated graphics are available for identification only.

## Performance and fit

[Blender Open Data](https://opendata.blender.org/benchmarks/query/?blender_version=4.5.0&group_by=device_name) supplies rendering medians in samples per minute. The 17 December 2026 snapshot matches 185 CPU models and 81 GPU families, each with at least five benchmarks. A retail card can share a chip result. Run counts, exact device labels, version and source digest are in measurements.json. Legacy catalogue ratings remain separate. These measurements are specific to rendering and cannot predict game frame rates. Run node scripts/refresh-benchmarks.mjs before rebuilding to review a new measurement snapshot.

Manufacturer pages in manufacturer.json cover 12 exact motherboards and 27 GPU family power recommendations. Other fit data includes catalogue specifications. Check the exact card, firmware, QVL and connectors separately. Conflicting or absent values may prevent a comparison.

## Australian stock searches

[PriceDrift](https://pricedrift.com.au/data/) and the existing PartPilot endpoint provide candidate links only. The native app checks up to eight product pages per search. It requires the selected model or part number, a matching product URL, one new in-stock offer and an AUD price. Cards expire within five minutes. Postcode and account details are excluded from these requests. Shipping and location-specific availability require checkout confirmation. Retailers can block requests, lack structured data or change stock. A blank result means no offer was confirmed. Manual search links are separate.

## Refresh and verify

From mobile, install locked dependencies with `npm ci`. The committed packs work offline. To rebuild, run `npm run catalogue:refresh`. The importer reads files listed in `scripts/catalogue-sources.json` and checks SHA-256 before use. It caches downloads under `.catalogue-cache` or a directory specified via PARTPILOT_SOURCES. To update a feed, review its schema and licence and update the pinned revision and hashes together.

Use `node scripts/build-desktop-catalogue.mjs --export parts.jsonl` to retain per-source fields for external analysis. Keep this intermediate file outside the mobile build. A row contains the category, normalised key, compact display tuple and per-source field records. The tuple contains the display name, details, source bit mask, optional rated chip family and optional part number and optional structured specification fields. Bit positions follow sourceNames in desktop.json.

Use `node scripts/generate-html.mjs` after editing UI sources. It builds partpilotHtml.ts from a clean template without rewriting the source HTML. Run `npm run catalogue:check`, `npm run test:compatibility` and `npm run typecheck`. The existing Android workflow separately merges and audits the research worklist, then generates the mobile HTML again.

## Behaviour

The WebView unpacks only the categories it searches, using DecompressionStream. An all-category search opens every pack. Search accepts short queries, but detailed lookup requires a selected name or a full exact match. Verified chip family matches allow relative performance comparisons using existing PartPilot scores. No board-specific power or clearance value is inferred from the family. The planner omits unrated CPUs and GPUs. A supplied PSU wattage restricts GPU suggestions to cards with a known minimum within that wattage. Confirm system load, connectors, dimensions, motherboard support and BIOS independently.
