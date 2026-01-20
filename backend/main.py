from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .models import CalculationRequest, CalculationResponse, PKParameters
from .calculations import (
    calculate_crcl, 
    get_population_params_2comp,
    bayesian_refinement, 
    generate_chart_data, 
    get_recommendations,
    parse_iso
)
import numpy as np

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In prod, be specific
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/calculate", response_model=CalculationResponse)
@app.post("/api/calculate", response_model=CalculationResponse)
def calculate(req: CalculationRequest):
    # 1. & 3. Population Model (2-Comp)
    cl_pop, v1_pop, v2_pop, q_pop = get_population_params_2comp(req.demographics)
    
    # 7. Bayesian Refinement (Individual Model 2-Comp)
    cl_ind, v1_ind, v2_ind, q_ind = bayesian_refinement(
        req.demographics, 
        req.lastDose, 
        req.measuredLevel
    )
    
    # Time diff for chart range
    start_time = parse_iso(req.lastDose.startTime)
    draw_time = parse_iso(req.measuredLevel.drawTime)
    time_diff_hours = (draw_time - start_time).total_seconds() / 3600.0
    
    # Ensure chart covers the measurement point + buffer
    simulation_duration = max(24, int(time_diff_hours) + 6)
    
    # Generate Chart Data 
    chart_data = generate_chart_data(cl_pop, v1_pop, v2_pop, q_pop, cl_ind, v1_ind, v2_ind, q_ind, req.lastDose, simulation_duration)
    
    # 8. Optimized recommendations (Using Ind CL, V1...)
    # We need to bridge get_recommendations. For simple recommendations, we can treat V1 as Vd approx 
    # or use CL directly since AUC = Dose/CL. Trough calcs need complex equations or simplified K.
    # For now, let's map: KE_approx = CL / V1. Vd = V1.
    k10_ind = cl_ind / v1_ind
    recommendations = get_recommendations(v1_ind, k10_ind)
    
    # 5. Initial recommendations
    k10_pop = cl_pop / v1_pop
    initial_recommendations = get_recommendations(v1_pop, k10_pop)
    
    # Stats
    # Half-life beta (terminal) is complex. 
    # alpha * beta = k10 * k21. alpha + beta = sum_k.
    # Let's approximate T1/2 beta or just use T1/2 alpha (K10).
    # Accurate T1/2 beta:
    k10 = cl_ind / v1_ind
    k12 = q_ind / v1_ind
    k21 = q_ind / v2_ind
    sum_k = k10 + k12 + k21
    root = np.sqrt(sum_k**2 - 4 * k10 * k21)
    beta = (sum_k - root) / 2
    halflife = np.log(2) / beta
    
    # Current AUC
    current_auc = req.lastDose.amount / cl_ind
    
    return CalculationResponse(
        chartData=chart_data,
        parameters=PKParameters(
            vd=round(v1_ind, 1), # V1
            k=round(k10, 4),     # K10
            cl=round(cl_ind, 2),
            halflife=round(halflife, 1),
            v1=round(v1_ind, 1),
            v2=round(v2_ind, 1),
            q=round(q_ind, 1),
            k10=round(k10, 4)
        ),
        recommendations=recommendations,
        initialRecommendations=initial_recommendations,
        currentAUC=round(current_auc, 1)
    )

@app.get("/health")
@app.get("/api/health")
def health_check():
    return {"status": "ok"}
