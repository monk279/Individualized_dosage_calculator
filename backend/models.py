from pydantic import BaseModel
from typing import Optional, List, Literal

class PatientDemographics(BaseModel):
    age: float
    sex: Literal['Male', 'Female']
    weight: float
    height: float
    serumCreatinine: float
    covariates: Optional[List[str]] = []

class LastDoseDetails(BaseModel):
    amount: float
    duration: float
    startTime: str # ISO format

class MeasuredLevel(BaseModel):
    concentration: float
    drawTime: str # ISO format

class CalculationRequest(BaseModel):
    demographics: PatientDemographics
    lastDose: LastDoseDetails
    measuredLevel: MeasuredLevel

class ChartDataPoint(BaseModel):
    time: float
    popConcentration: float
    indConcentration: float

class DosingOption(BaseModel):
    dose: float
    freq: str
    auc: float
    trough: float
    recommended: Optional[bool] = False

class PKParameters(BaseModel):
    vd: float # Represents V1 (Central Volume) in 2-comp context or Vd in 1-comp
    k: float  # Elimination rate constant
    cl: float
    halflife: float
    # Two-compartment specific (facultative for 1-comp backward compat if needed, but we are switching)
    v1: Optional[float] = None
    v2: Optional[float] = None
    q: Optional[float] = None
    k10: Optional[float] = None

class CalculationResponse(BaseModel):
    chartData: List[ChartDataPoint]
    parameters: PKParameters
    recommendations: List[DosingOption]
    initialRecommendations: Optional[List[DosingOption]] = None
    currentAUC: Optional[float] = None
