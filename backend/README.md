# PartPilot API

Initial FastAPI compatibility-rule service. This service evaluates normalised hardware facts supplied by the caller; it does not identify products or fetch specifications.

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
- `POST /v1/compatibility/check`

## Important limitations

- Missing specifications return `needs_verification`, never an assumed pass.
- Exact CPU and BIOS support must come from a trusted, BIOS-aware catalogue.
- PSU wattage is compared only with a separately supplied system power estimate.
- Connector and storage-interface labels must be normalised consistently.
- This is not an exhaustive physical/electrical fitment checker. Radiator/fan clearance, PCIe lane sharing, M.2 sharing, memory QVL, transient PSU behaviour and many other details remain to be implemented.
- No database, authentication, retailer integrations, AI connection or Expo client connection is included yet.
- Synthetic test fixtures are not real product specifications.

A compatible result means only that every implemented rule had enough supplied information and passed. It is not a guarantee of complete real-world compatibility.
