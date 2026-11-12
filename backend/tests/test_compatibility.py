from fastapi.testclient import TestClient

from app.compatibility import evaluate_build
from app.main import app
from app.schemas import BuildSpec, ResultStatus

client = TestClient(app)


def complete_build() -> BuildSpec:
    return BuildSpec.model_validate({
        "cpu": {"model": "Example CPU", "socket": "AM5"},
        "motherboard": {
            "model": "Example board", "socket": "AM5",
            "cpu_support_status": "compatible", "memory_type": "DDR5",
            "max_memory_gb": 192, "memory_slots": 4,
            "supported_storage_interfaces": ["M.2 NVMe PCIe 4.0"],
            "form_factor": "ATX",
        },
        "ram": {"model": "Example RAM", "memory_type": "DDR5",
                "capacity_gb": 32, "module_count": 2},
        "gpu": {"model": "Example GPU", "length_mm": 300,
                "required_power_connectors": ["2x8-pin PCIe"]},
        "psu": {"model": "Example PSU", "rated_watts": 850,
                "available_connectors": ["2x8-pin PCIe"]},
        "case": {"model": "Example case", "max_gpu_length_mm": 340,
                 "max_cpu_cooler_height_mm": 170,
                 "supported_motherboard_form_factors": ["ATX", "Micro-ATX"]},
        "cpu_cooler": {"model": "Example cooler",
                       "supported_sockets": ["AM5"], "height_mm": 160},
        "storage": {"model": "Example SSD", "interface": "M.2 NVMe PCIe 4.0"},
        "estimated_system_power_w": 650,
    })


def test_complete_matching_build_passes_all_implemented_rules():
    report = evaluate_build(complete_build())
    assert report.status == ResultStatus.compatible
    assert all(c.status == ResultStatus.compatible for c in report.checks)


def test_cpu_socket_mismatch_fails():
    build = complete_build()
    build.motherboard.socket = "LGA1700"
    report = evaluate_build(build)
    assert report.status == ResultStatus.incompatible
    assert any(c.code == "cpu_socket" and c.status == ResultStatus.incompatible for c in report.checks)


def test_unknown_bios_support_needs_verification():
    build = complete_build()
    build.motherboard.cpu_support_status = None
    report = evaluate_build(build)
    assert report.status == ResultStatus.needs_verification
    assert any(c.code == "data_missing" and "current BIOS" in c.detail for c in report.checks)


def test_gpu_too_long_for_case_fails():
    build = complete_build()
    build.gpu.length_mm = 360
    report = evaluate_build(build)
    assert report.status == ResultStatus.incompatible
    assert any(c.code == "gpu_case_clearance" and c.status == ResultStatus.incompatible for c in report.checks)


def test_missing_psu_connector_fails():
    build = complete_build()
    build.psu.available_connectors = []
    report = evaluate_build(build)
    assert report.status == ResultStatus.incompatible
    assert any(c.code == "gpu_psu_connectors" and c.status == ResultStatus.incompatible for c in report.checks)


def test_empty_build_is_accepted_but_needs_verification():
    response = client.post("/v1/compatibility/check", json={})

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "needs_verification"
    assert body["checks"]
    assert all(check["status"] == "needs_verification" for check in body["checks"])


def test_partial_build_keeps_unknown_components_unverified():
    partial_build = {
        "cpu": {"model": "Example CPU", "socket": "AM5"},
        "motherboard": {"model": "Example board", "socket": "AM5"},
    }

    response = client.post("/v1/compatibility/check", json=partial_build)

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "needs_verification"
    assert any(
        check["code"] == "cpu_socket" and check["status"] == "compatible"
        for check in body["checks"]
    )
    assert any(check["status"] == "needs_verification" for check in body["checks"])
    assert not any(check["status"] == "incompatible" for check in body["checks"])


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_compatibility_endpoint():
    response = client.post("/v1/compatibility/check", json=complete_build().model_dump(mode="json"))
    assert response.status_code == 200
    assert response.json()["status"] == "compatible"
