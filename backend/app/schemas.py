from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ResultStatus(str, Enum):
    compatible = "compatible"
    incompatible = "incompatible"
    needs_verification = "needs_verification"


class CPU(BaseModel):
    model_config = ConfigDict(extra="forbid")
    model: Optional[str] = None
    socket: Optional[str] = None


class Motherboard(BaseModel):
    model_config = ConfigDict(extra="forbid")
    model: Optional[str] = None
    socket: Optional[str] = None
    # Set only from a trusted, BIOS-version-aware CPU support catalogue.
    cpu_support_status: Optional[ResultStatus] = None
    memory_type: Optional[str] = None
    max_memory_gb: Optional[int] = Field(default=None, gt=0)
    memory_slots: Optional[int] = Field(default=None, gt=0)
    supported_storage_interfaces: Optional[list[str]] = None
    form_factor: Optional[str] = None


class RAM(BaseModel):
    model_config = ConfigDict(extra="forbid")
    model: Optional[str] = None
    memory_type: Optional[str] = None
    capacity_gb: Optional[int] = Field(default=None, gt=0)
    module_count: Optional[int] = Field(default=None, gt=0)


class GPU(BaseModel):
    model_config = ConfigDict(extra="forbid")
    model: Optional[str] = None
    length_mm: Optional[int] = Field(default=None, gt=0)
    required_power_connectors: Optional[list[str]] = None


class PSU(BaseModel):
    model_config = ConfigDict(extra="forbid")
    model: Optional[str] = None
    rated_watts: Optional[int] = Field(default=None, gt=0)
    available_connectors: Optional[list[str]] = None


class PC_Case(BaseModel):
    model_config = ConfigDict(extra="forbid")
    model: Optional[str] = None
    max_gpu_length_mm: Optional[int] = Field(default=None, gt=0)
    max_cpu_cooler_height_mm: Optional[int] = Field(default=None, gt=0)
    supported_motherboard_form_factors: Optional[list[str]] = None


class CPUCooler(BaseModel):
    model_config = ConfigDict(extra="forbid")
    model: Optional[str] = None
    supported_sockets: Optional[list[str]] = None
    height_mm: Optional[int] = Field(default=None, gt=0)


class Storage(BaseModel):
    model_config = ConfigDict(extra="forbid")
    model: Optional[str] = None
    interface: Optional[str] = None


class BuildSpec(BaseModel):
    """Normalised supplied component facts; unknown parts/fields may be omitted."""
    model_config = ConfigDict(extra="forbid")
    cpu: Optional[CPU] = None
    motherboard: Optional[Motherboard] = None
    ram: Optional[RAM] = None
    gpu: Optional[GPU] = None
    psu: Optional[PSU] = None
    case: Optional[PC_Case] = None
    cpu_cooler: Optional[CPUCooler] = None
    storage: Optional[Storage] = None
    # Must come from a separately documented estimator, never guessed here.
    estimated_system_power_w: Optional[int] = Field(default=None, gt=0)


class CheckResult(BaseModel):
    code: str
    title: str
    status: ResultStatus
    detail: str


class CompatibilityReport(BaseModel):
    status: ResultStatus
    checks: list[CheckResult]
    disclaimer: str
