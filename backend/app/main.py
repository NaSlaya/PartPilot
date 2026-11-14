from fastapi import FastAPI

from .compatibility import evaluate_build, evaluate_upgrade
from .schemas import (
    BuildSpec,
    CompatibilityReport,
    UpgradeCheckRequest,
)

app = FastAPI(
    title="PartPilot API",
    version="0.2.0",
    description=(
        "Conservative compatibility checks for supplied hardware facts. "
        "Unknown component specifications require verification."
    ),
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "partpilot-api"}


@app.post(
    "/v1/compatibility/check",
    response_model=CompatibilityReport,
    summary="Check an existing or proposed PC build",
)
def check_compatibility(build: BuildSpec) -> CompatibilityReport:
    return evaluate_build(build)


@app.post(
    "/v1/compatibility/check-upgrade",
    response_model=CompatibilityReport,
    summary="Check one or more component replacements in an existing PC",
)
def check_upgrade(request: UpgradeCheckRequest) -> CompatibilityReport:
    return evaluate_upgrade(
        current_build=request.current_build,
        candidate_upgrades=request.candidate_upgrades,
    )
