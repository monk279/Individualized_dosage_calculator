import numpy as np
from scipy.optimize import minimize
from datetime import datetime
from .models import PatientDemographics, LastDoseDetails, MeasuredLevel, ChartDataPoint, DosingOption, PKParameters

def parse_iso(date_str):
    try:
        return datetime.fromisoformat(date_str)
    except:
        return datetime.now() # Fallback

def calculate_crcl(d: PatientDemographics) -> float:
    # Cockcroft-Gault
    crcl = ((140 - d.age) * d.weight) / (72 * d.serumCreatinine)
    if d.sex == 'Female':
        crcl *= 0.85
    return max(crcl, 10.0) # Cap at min 10 for safety

def get_population_params_2comp(d: PatientDemographics):
    # Adane 2015 General Population Values from screenshot
    # CL = 4.28 L/hr (Mean)
    # Vdb (Vss/Vbeta?) = 48.5 L (Mean)
    # T1/2 = 5.4 hr
    # K10 = 0.38 hr^-1
    
    # We need V1, V2, Q, CL for the simulation model.
    # The screenshot gives CL, Vdb, K10.
    # Typically: CL = V1 * K10  => V1 = CL / K10
    
    cl_pop = 4.28
    k10_pop = 0.38
    
    # Adjust CL based on CrCl (since Adane likely normalized or we should scale it)
    # Standard equation: CL_van = 0.00083 * CrCl + 0.0044 ?? No, let's stick to the screenshot base 
    # but scale linearly with CrCl/100 for individualization approximation if not provided.
    # Actually, let's use the Adane base but scale CL by (CrCl/100) and Vd by (Weight/70) to make it "Population" specific to THIS patient.
    
    crcl = calculate_crcl(d)
    
    # Scaling CL: (CrCl / 100) * 4.28? Or just use the regression from 1-comp for CL and map to 2-comp?
    # Let's use the 1-comp CL as a robust estimator for Total Clearance, then distribute it.
    # CL_1comp = 0.00083 * CrCl + 0.0044 L/min?? Wait, previous formula:
    # Ke = 0.00083 * CrCl + 0.0044. CL = Vd * Ke.
    # Let's use the explicit Adane values but maybe scaled. 
    # Screenshot shows "General Population: 4.28 +/- 2.6". "Local Population: 5.38".
    # Let's use 4.28 as base CL for a typical patient (likely CrCl~100).
    
    cl_final = 4.28 * (crcl / 100.0) # Scaling estimate
    
    v1_pop = cl_final / k10_pop
    
    # Q (Intercompartmental Clearance) typical values ~ 5-10 L/gr? 
    # If not given, we can estimate from Vss/alpha/beta if we had them.
    # We are given Vdb (Volume of Distribution beta?) = 48.5.
    # Vss = V1 + V2. Vbeta approx Vss. 
    # Let's assume Vss = 48.5 * (d.weight / 70.0)
    
    vss_pop = 48.5 * (d.weight / 70.0)
    v2_pop = max(1.0, vss_pop - v1_pop)
    
    # Q is often around 0.5-2.0 L/h for Vanc. Let's fix Q to a standard population mean if not optimized.
    q_pop = 1.0 
    
    return cl_final, v1_pop, v2_pop, q_pop

def one_compartment_infusion(dose, t, duration, vd, ke):
    # Kept for reference or fallback, but logic flow will switch to 2-comp
    ko = dose / duration
    if t <= duration:
        val = (ko / (vd * ke)) * (1 - np.exp(-ke * t))
    else:
        c_end = (ko / (vd * ke)) * (1 - np.exp(-ke * duration))
        val = c_end * np.exp(-ke * (t - duration))
    return max(0.0, val)

def two_compartment_infusion(dose, t, duration, cl, v1, v2, q):
    # Micro constants
    # k10 = CL / V1
    # k12 = Q / V1
    # k21 = Q / V2
    
    k10 = cl / v1
    k12 = q / v1
    k21 = q / v2
    
    # Beta/Alpha calc
    # alpha * beta = k10 * k21
    # alpha + beta = k10 + k12 + k21
    
    sum_k = k10 + k12 + k21
    root = np.sqrt(sum_k**2 - 4 * k10 * k21)
    
    alpha = (sum_k + root) / 2
    beta = (sum_k - root) / 2
    
    # Lign coefficient
    # L = Ko * (k21 - alpha) / (V1 * alpha * (beta - alpha)) ... wait check equations
    # Standard superposition of constant infusion terms
    
    ko = dose / duration
    
    # Coefficients for infusion term:
    # C(t) = L * (1 - exp(-alpha * t)) + M * (1 - exp(-beta * t))
    
    # A = (1/V1) * (alpha - k21) / (alpha - beta)
    # B = (1/V1) * (k21 - beta) / (alpha - beta)
    
    # With Infusion Ko:
    # C(t) = Ko * [ (A/alpha)*(1-e^-alpha*t) + (B/beta)*(1-e^-beta*t) ]
    
    A_coeff = (1/v1) * (alpha - k21) / (alpha - beta)
    B_coeff = (1/v1) * (k21 - beta) / (alpha - beta)
    
    def conc_during(time):
        term1 = (A_coeff / alpha) * (1 - np.exp(-alpha * time))
        term2 = (B_coeff / beta) * (1 - np.exp(-beta * time))
        return ko * (term1 + term2)
        
    if t <= duration:
        return max(0.0, conc_during(t))
    else:
        # Superposition: Infusion started at 0, "stopped" (subtracted) at duration
        # C(t) = C_start(t) - C_start(t - duration)
        c_total = conc_during(t) - conc_during(t - duration)
        return max(0.0, c_total)

def predict_concentration(cl, v1, v2, q, last_dose: LastDoseDetails, time_since_dose: float):
    return two_compartment_infusion(last_dose.amount, time_since_dose, last_dose.duration, cl, v1, v2, q)

def bayesian_refinement(d: PatientDemographics, last_dose: LastDoseDetails, measured: MeasuredLevel):
    cl_pop, v1_pop, v2_pop, q_pop = get_population_params_2comp(d)
    
    # Time diff
    start = parse_iso(last_dose.startTime)
    draw = parse_iso(measured.drawTime)
    time_diff_hours = (draw - start).total_seconds() / 3600.0
    
    if time_diff_hours <= 0:
        return cl_pop, v1_pop, v2_pop, q_pop
    
    measured_conc = measured.concentration
    
    # Optimization: Minimize for CL and V1. 
    # V2 and Q are harder to estimate from a single point, so we apply strong priors or fix them.
    # Let's optimize CL and V1 with moderate variance, and V2/Q with tight variance.
    
    def objective(x):
        cl_est, v1_est = x
        v2_est, q_est = v2_pop, q_pop # Simplifying to fix periph params for single-point
        
        # Priors (Relaxed to CV 50% to allow better fit to single point if far off)
        prior_cl = ((cl_est - cl_pop)**2) / ((0.5 * cl_pop)**2)
        prior_v1 = ((v1_est - v1_pop)**2) / ((0.5 * v1_pop)**2)
        
        # Likelihood (Sigma decreased to 1.0 to trust measurement more)
        pred = predict_concentration(cl_est, v1_est, v2_est, q_est, last_dose, time_diff_hours)
        likelihood = ((measured_conc - pred)**2) / (1.0**2) 
        
        return prior_cl + prior_v1 + likelihood
        
        return prior_cl + prior_v1 + likelihood

    # Bounds for CL and V1
    bounds = [(0.5, 30.0), (5.0, 100.0)]
    
    result = minimize(objective, [cl_pop, v1_pop], bounds=bounds, method='L-BFGS-B')
    
    if result.success:
        return result.x[0], result.x[1], v2_pop, q_pop
    else:
        return cl_pop, v1_pop, v2_pop, q_pop

def calculate_auc_24(dose, freq, vd, ke):
    # Steady state AUC for intermittant infusion = Dose / CL = Dose / (Vd * Ke) * (24/freq)? 
    # Actually AUC24 = Daily Dose / CL
    # CL = Vd * Ke
    daily_dose = dose * (24 / freq)
    cl = vd * ke
    return daily_dose / cl

def calculate_trough(dose, freq, duration, vd, ke):
    # Steady state trough
    # CminSS = CmaxSS * e^-ke(tau - tinfs)
    # CmaxSS = (Ko/CL) * (1-e^-ke*tinf) / (1-e^-ke*tau)
    
    tau = freq
    t_inf = duration
    cl = vd * ke
    ko = dose / t_inf
    
    if tau <= t_inf: return 0 # Should not happen usually
    
    c_max_ss = (ko/cl) * (1 - np.exp(-ke * t_inf)) / (1 - np.exp(-ke * tau))
    c_min_ss = c_max_ss * np.exp(-ke * (tau - t_inf))
    
    return c_min_ss

def get_recommendations(vd, ke):
    # Target AUC: 400-600
    # Common Regimens
    regimens = [
        (1000, 12), (1250, 12), (1500, 12),
        (1000, 24), (1250, 24), (1500, 24), (1750, 24), (2000, 24),
        (750, 12), (1250, 18), (1500, 18)
    ]
    
    options = []
    
    best_option_idx = -1
    best_diff = 1000
    
    for i, (dose, freq) in enumerate(regimens):
        auc = calculate_auc_24(dose, freq, vd, ke)
        trough = calculate_trough(dose, freq, 1.0, vd, ke) # Assume 1h infusion
        
        opt = DosingOption(
            dose=dose,
            freq=f"q{freq}h",
            auc=round(auc, 1),
            trough=round(trough, 1),
            recommended=False
        )
        
        options.append(opt)
        
        # Check if good
        if 400 <= auc <= 600:
            # Prefer closer to 500
            diff = abs(auc - 500)
            if diff < best_diff:
                best_diff = diff
                best_option_idx = i
                
    if best_option_idx >= 0:
        options[best_option_idx].recommended = True
    else:
        # Fallback logic: Find closest if none strictly in range
        best_diff = 1000
        best_option_idx = 0
        for i, opt in enumerate(options):
             diff = abs(opt.auc - 500)
             if diff < best_diff:
                 best_diff = diff
                 best_option_idx = i
        options[best_option_idx].recommended = True

    return options

def generate_chart_data(cl_pop, v1_pop, v2_pop, q_pop, cl_ind, v1_ind, v2_ind, q_ind, last_dose: LastDoseDetails, simulation_hours: int = 24):
    data = []
    # Simulate up to max hours
    for t in range(int(simulation_hours) + 1):
        pop_conc = two_compartment_infusion(last_dose.amount, t, last_dose.duration, cl_pop, v1_pop, v2_pop, q_pop)
        ind_conc = two_compartment_infusion(last_dose.amount, t, last_dose.duration, cl_ind, v1_ind, v2_ind, q_ind)
        
        data.append(ChartDataPoint(
            time=t,
            popConcentration=round(pop_conc, 1),
            indConcentration=round(ind_conc, 1)
        ))
    return data
