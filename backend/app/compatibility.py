from .schemas import (
    BuildSpec,
    CheckResult,
    CompatibilityReport,
    ResultStatus,
    UPGRADE_COMPONENT_FIELDS,
)


def _norm(value: str) -> str:
    return value.strip().casefold()


def _missing(detail: str) -> CheckResult:
    return CheckResult(
        code="data_missing",
        title="More information required",
        status=ResultStatus.needs_verification,
        detail=detail,
    )


def _result(code: str, title: str, status: ResultStatus, detail: str) -> CheckResult:
    return CheckResult(code=code, title=title, status=status, detail=detail)


def merge_upgrade(current_build: BuildSpec, candidate_upgrades: BuildSpec) -> BuildSpec:
    """Replace only supplied component categories; retain all other current parts.

    A CPU replacement invalidates the old motherboard's CPU/BIOS support status
    unless the motherboard is replaced at the same time. A CPU or GPU replacement
    also invalidates the old system-power estimate. New values must come from
    trusted catalogues or a separately documented estimator.
    """
    current_data = current_build.model_dump(mode="python")
    candidate_data = candidate_upgrades.model_dump(mode="python")

    changed_fields = [
        field
        for field in UPGRADE_COMPONENT_FIELDS
        if candidate_data[field] is not None
    ]

    if not changed_fields:
        raise ValueError("At least one candidate component must be supplied.")

    for field in changed_fields:
        current_data[field] = candidate_data[field]

    if "cpu" in changed_fields and "motherboard" not in changed_fields:
        if current_data["motherboard"] is not None:
            current_data["motherboard"]["cpu_support_status"] = None

    if "cpu" in changed_fields or "gpu" in changed_fields:
        current_data["estimated_system_power_w"] = (
            candidate_data["estimated_system_power_w"]
        )
    elif candidate_data["estimated_system_power_w"] is not None:
        current_data["estimated_system_power_w"] = (
            candidate_data["estimated_system_power_w"]
        )

    return BuildSpec.model_validate(current_data)


def evaluate_upgrade(
    current_build: BuildSpec,
    candidate_upgrades: BuildSpec,
) -> CompatibilityReport:
    """Evaluate the whole resulting PC after one or more component replacements."""
    proposed_build = merge_upgrade(current_build, candidate_upgrades)
    return evaluate_build(proposed_build)


def evaluate_build(build: BuildSpec) -> CompatibilityReport:
    """Conservative checks over normalised facts; does not discover product specs."""
    checks: list[CheckResult] = []

    # CPU socket and exact BIOS-aware CPU support are separate checks.
    if build.cpu is None or build.motherboard is None:
        checks.append(_missing("Add both CPU and motherboard to check their socket match."))
    elif not build.cpu.socket or not build.motherboard.socket:
        checks.append(_missing("CPU socket or motherboard socket is unknown."))
    elif _norm(build.cpu.socket) != _norm(build.motherboard.socket):
        checks.append(_result("cpu_socket", "CPU and motherboard socket",
            ResultStatus.incompatible,
            f"CPU socket {build.cpu.socket} does not match motherboard socket {build.motherboard.socket}."))
    else:
        checks.append(_result("cpu_socket", "CPU and motherboard socket",
            ResultStatus.compatible, f"Both specify socket {build.cpu.socket}."))

    if build.cpu is None or build.motherboard is None:
        checks.append(_missing("Add CPU and motherboard details to verify exact CPU and BIOS support."))
    elif build.motherboard.cpu_support_status is None:
        checks.append(_missing("Exact CPU support for this motherboard and its current BIOS is not verified."))
    elif build.motherboard.cpu_support_status == ResultStatus.compatible:
        checks.append(_result("cpu_bios_support", "CPU and motherboard BIOS support",
            ResultStatus.compatible, "The supplied trusted-catalogue status marks this CPU as supported."))
    elif build.motherboard.cpu_support_status == ResultStatus.incompatible:
        checks.append(_result("cpu_bios_support", "CPU and motherboard BIOS support",
            ResultStatus.incompatible, "The supplied catalogue status marks this CPU as unsupported."))
    else:
        checks.append(_missing("CPU and BIOS support is not confirmed."))

    # RAM generation, capacity and DIMM count.
    if build.ram is None or build.motherboard is None:
        checks.append(_missing("Add RAM and motherboard to check memory type."))
    elif not build.ram.memory_type or not build.motherboard.memory_type:
        checks.append(_missing("RAM or motherboard memory type is unknown."))
    elif _norm(build.ram.memory_type) != _norm(build.motherboard.memory_type):
        checks.append(_result("ram_type", "RAM generation", ResultStatus.incompatible,
            f"RAM is {build.ram.memory_type}; motherboard specifies {build.motherboard.memory_type}."))
    else:
        checks.append(_result("ram_type", "RAM generation", ResultStatus.compatible,
            f"Both specify {build.ram.memory_type}."))

    if build.ram is None or build.motherboard is None:
        checks.append(_missing("Add RAM and motherboard to check maximum memory capacity."))
    elif build.ram.capacity_gb is None or build.motherboard.max_memory_gb is None:
        checks.append(_missing("RAM capacity or motherboard maximum memory is unknown."))
    elif build.ram.capacity_gb > build.motherboard.max_memory_gb:
        checks.append(_result("ram_capacity", "Maximum RAM capacity", ResultStatus.incompatible,
            f"{build.ram.capacity_gb} GB exceeds the supplied {build.motherboard.max_memory_gb} GB limit."))
    else:
        checks.append(_result("ram_capacity", "Maximum RAM capacity", ResultStatus.compatible,
            f"{build.ram.capacity_gb} GB is within the supplied limit."))

    if build.ram is None or build.motherboard is None:
        checks.append(_missing("Add RAM and motherboard to check memory slot count."))
    elif build.ram.module_count is None or build.motherboard.memory_slots is None:
        checks.append(_missing("RAM module count or motherboard slot count is unknown."))
    elif build.ram.module_count > build.motherboard.memory_slots:
        checks.append(_result("ram_slots", "RAM slot count", ResultStatus.incompatible,
            f"{build.ram.module_count} modules exceed {build.motherboard.memory_slots} slots."))
    else:
        checks.append(_result("ram_slots", "RAM slot count", ResultStatus.compatible,
            f"{build.ram.module_count} modules fit within {build.motherboard.memory_slots} slots."))

    # GPU dimensions and case clearance.
    if build.gpu is None or build.case is None:
        checks.append(_missing("Add GPU and case to check graphics-card clearance."))
    elif build.gpu.length_mm is None or build.case.max_gpu_length_mm is None:
        checks.append(_missing("GPU length or case GPU clearance is unknown."))
    elif build.gpu.length_mm > build.case.max_gpu_length_mm:
        checks.append(_result("gpu_case_clearance", "GPU physical clearance",
            ResultStatus.incompatible,
            f"GPU length {build.gpu.length_mm} mm exceeds case clearance {build.case.max_gpu_length_mm} mm."))
    else:
        checks.append(_result("gpu_case_clearance", "GPU physical clearance",
            ResultStatus.compatible, "GPU length is within the supplied case clearance."))

    # PSU wattage uses an independently supplied system estimate.
    if build.psu is None:
        checks.append(_missing("Add a PSU to check power capacity."))
    elif build.psu.rated_watts is None or build.estimated_system_power_w is None:
        checks.append(_missing("PSU wattage or documented system power estimate is unknown."))
    elif build.psu.rated_watts < build.estimated_system_power_w:
        checks.append(_result("psu_capacity", "PSU power capacity", ResultStatus.incompatible,
            f"PSU {build.psu.rated_watts} W is below the supplied system estimate of {build.estimated_system_power_w} W."))
    else:
        checks.append(_result("psu_capacity", "PSU power capacity", ResultStatus.compatible,
            f"PSU wattage meets the supplied {build.estimated_system_power_w} W estimate; transient-load review is still required."))

    # Connector labels must be canonicalised by the future product catalogue.
    if build.gpu is None or build.psu is None:
        checks.append(_missing("Add GPU and PSU to check power connectors."))
    elif build.gpu.required_power_connectors is None or build.psu.available_connectors is None:
        checks.append(_missing("GPU connector requirements or PSU connector list is unknown."))
    else:
        available = {_norm(x) for x in build.psu.available_connectors}
        missing = [x for x in build.gpu.required_power_connectors if _norm(x) not in available]
        if missing:
            checks.append(_result("gpu_psu_connectors", "GPU power connectors",
                ResultStatus.incompatible, "PSU connector list does not include: " + ", ".join(missing) + "."))
        else:
            checks.append(_result("gpu_psu_connectors", "GPU power connectors",
                ResultStatus.compatible, "Supplied PSU connector list covers the GPU's listed requirements."))

    # CPU cooler socket and height.
    if build.cpu is None or build.cpu_cooler is None:
        checks.append(_missing("Add CPU and cooler to check socket mounting support."))
    elif not build.cpu.socket or build.cpu_cooler.supported_sockets is None:
        checks.append(_missing("CPU socket or cooler supported socket list is unknown."))
    elif _norm(build.cpu.socket) not in {_norm(x) for x in build.cpu_cooler.supported_sockets}:
        checks.append(_result("cooler_socket", "CPU cooler socket support",
            ResultStatus.incompatible, f"Cooler does not list CPU socket {build.cpu.socket}."))
    else:
        checks.append(_result("cooler_socket", "CPU cooler socket support",
            ResultStatus.compatible, "Cooler lists the CPU socket as supported."))

    if build.cpu_cooler is None or build.case is None:
        checks.append(_missing("Add cooler and case to check cooler height clearance."))
    elif build.cpu_cooler.height_mm is None or build.case.max_cpu_cooler_height_mm is None:
        checks.append(_missing("Cooler height or case cooler clearance is unknown."))
    elif build.cpu_cooler.height_mm > build.case.max_cpu_cooler_height_mm:
        checks.append(_result("cooler_case_clearance", "CPU cooler physical clearance",
            ResultStatus.incompatible,
            f"Cooler height {build.cpu_cooler.height_mm} mm exceeds case clearance {build.case.max_cpu_cooler_height_mm} mm."))
    else:
        checks.append(_result("cooler_case_clearance", "CPU cooler physical clearance",
            ResultStatus.compatible, "Cooler height is within the supplied case clearance."))

    # Storage interface support.
    if build.storage is None or build.motherboard is None:
        checks.append(_missing("Add storage and motherboard to check interface support."))
    elif not build.storage.interface or build.motherboard.supported_storage_interfaces is None:
        checks.append(_missing("Storage interface or motherboard supported interfaces are unknown."))
    elif _norm(build.storage.interface) not in {_norm(x) for x in build.motherboard.supported_storage_interfaces}:
        checks.append(_result("storage_interface", "Storage interface support",
            ResultStatus.incompatible, f"Motherboard list does not include {build.storage.interface}."))
    else:
        checks.append(_result("storage_interface", "Storage interface support",
            ResultStatus.compatible, "Motherboard lists the storage interface as supported."))

    # Motherboard form factor support.
    if build.motherboard is None or build.case is None:
        checks.append(_missing("Add motherboard and case to check form-factor fit."))
    elif not build.motherboard.form_factor or build.case.supported_motherboard_form_factors is None:
        checks.append(_missing("Motherboard form factor or case support list is unknown."))
    elif _norm(build.motherboard.form_factor) not in {
        _norm(x) for x in build.case.supported_motherboard_form_factors
    }:
        checks.append(_result("motherboard_case_fit", "Motherboard and case form factor",
            ResultStatus.incompatible,
            f"Case does not list {build.motherboard.form_factor} as supported."))
    else:
        checks.append(_result("motherboard_case_fit", "Motherboard and case form factor",
            ResultStatus.compatible, "Case lists the motherboard form factor as supported."))

    if any(c.status == ResultStatus.incompatible for c in checks):
        overall = ResultStatus.incompatible
    elif any(c.status == ResultStatus.needs_verification for c in checks):
        overall = ResultStatus.needs_verification
    else:
        overall = ResultStatus.compatible

    return CompatibilityReport(
        status=overall,
        checks=checks,
        disclaimer=(
            "Preliminary rule-engine result only. It evaluates supplied normalised facts; "
            "it does not identify products, verify catalogue sources, check every physical "
            "fitment issue, or replace manufacturer confirmation. Missing data is never "
            "treated as proof of compatibility."
        ),
    )
