from fastapi import FastAPI

from .compatibility import evaluate_build
from .schemas import BuildSpec, CompatibilityReport

app = FastAPI(
    title="PartPilot API",
    version="0.1.0",
    description="Initial compatibility API. Unknown component specifications require verification.",
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "partpilot-api"}


@app.post(
    "/v1/compatibility/check",
    response_model=CompatibilityReport,
    summary="Check a proposed PC build",
)
def check_compatibility(build: BuildSpec) -> CompatibilityReport:
    return evaluate_build(build)
