# PartPilot API

Initial FastAPI compatibility-rule service. It evaluates normalised hardware facts supplied by the caller; it does not identify products or fetch specifications.

## Run locally or in Codespaces

From the repository root:

```bash
cd backend
python -m pip install -r requirements.txt
python -m pytest -q
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Open `/docs` on the running service. In Codespaces, forward port 8000 from the Ports panel and open the forwarded URL followed by `/docs`.

## Endpoints

- `GET /health`
- `POST /v1/compatibility/check` — evaluate supplied current or proposed build facts.
- `POST /v1/compatibility/check-upgrade` — evaluate one or more component replacements against the rest of an existing build.

## Upgrade-check request

The upgrade endpoint expects:

```json
{
  "current_build": {
    "cpu": { "model": "Current CPU", "socket": "AM5" },
    "motherboard": { "model": "Current board", "socket": "AM5" }
  },
  "candidate_upgrades": {
    "cpu": { "model": "Replacement CPU", "socket": "AM5" }
  }
}
```

The example names and socket are illustrative only, not a product compatibility claim. Include one or more component categories in `candidate_upgrades`; omitted categories are retained from `current_build`. A supplied candidate component replaces the whole existing component record, so unknown candidate fields remain unknown rather than inheriting old component specifications.

Replacing the CPU invalidates the existing motherboard's exact CPU/BIOS support flag unless the motherboard is also replaced and a new trusted support status is supplied. Replacing the CPU or GPU also discards the old system-power estimate. Supply a new `estimated_system_power_w` only when it comes from a separately documented estimator. Without it, PSU capacity returns `needs_verification`. A PSU-only, RAM-only, motherboard-only, case-only, cooler-only, or storage-only upgrade can retain the existing power estimate because the CPU and GPU have not changed.

## Important limitations

- Missing specifications return `needs_verification`, never an assumed pass.
- Exact CPU and BIOS support must come from a trusted, BIOS-aware catalogue.
- PSU wattage is compared only with a separately supplied system power estimate.
- Connector and storage-interface labels must be normalised consistently.
- This is not an exhaustive physical/electrical fitment checker. Radiator/fan clearance, PCIe lane sharing, M.2 sharing, memory QVL, transient PSU behaviour and many other details remain to be implemented.
- No database, authentication, retailer integrations, AI connection or Expo client connection is included yet.
- Synthetic test fixtures are not real product specifications.

A compatible result means only that every implemented rule had enough supplied information and passed. It is not a guarantee of complete real-world compatibility.
