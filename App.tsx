import React, { useState } from 'react';
import Header from './components/Header';
import PatientProfile from './components/PatientProfile';
import BayesianRefinement from './components/BayesianRefinement';
import Recommendations from './components/Recommendations';
import { PatientDemographics, LastDoseDetails, MeasuredLevel, ChartDataPoint, PKParameters, DosingOption } from './types';

const App: React.FC = () => {
  // Shared state that might affect multiple columns
  const [demographics, setDemographics] = useState<PatientDemographics>({
    age: 68,
    sex: 'Male',
    weight: 82.5,
    height: 178,
    serumCreatinine: 1.2
  });

  const [lastDose, setLastDose] = useState<LastDoseDetails>({
    amount: 1000,
    duration: 1.0,
    startTime: '2023-10-23T20:00'
  });

  const [measuredLevel, setMeasuredLevel] = useState<MeasuredLevel>({
    concentration: 23.5,
    drawTime: '2023-10-24T08:00'
  });

  // Derived state (mock calculation for CrCl)
  const calculateCrCl = (d: PatientDemographics) => {
    // Cockcroft-Gault Equation
    // ((140 - age) * weight) / (72 * Scr) * (0.85 if female)
    const age = Number(d.age) || 0;
    const weight = Number(d.weight) || 0;
    const scr = Number(d.serumCreatinine) || 1; // avoid div by zero

    let crcl = ((140 - age) * weight) / (72 * scr);
    if (d.sex === 'Female') crcl *= 0.85;
    return crcl.toFixed(0);
  };

  const crCl = calculateCrCl(demographics);

  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [pkParams, setPkParams] = useState<PKParameters | null>(null);
  const [recommendations, setRecommendations] = useState<DosingOption[]>([]);
  const [initialRecommendations, setInitialRecommendations] = useState<DosingOption[]>([]);
  const [currentAUC, setCurrentAUC] = useState<number | null>(null);

  const handleCalculate = async () => {
    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          demographics: {
            ...demographics,
            age: Number(demographics.age) || 0,
            weight: Number(demographics.weight) || 0,
            height: Number(demographics.height) || 0,
            serumCreatinine: Number(demographics.serumCreatinine) || 0,
            covariates: demographics.covariates || []
          },
          lastDose: {
             ...lastDose,
             amount: Number(lastDose.amount) || 0
          },
          measuredLevel: {
             ...measuredLevel,
             concentration: Number(measuredLevel.concentration) || 0
          }
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Calculation failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      setChartData(data.chartData);
      setPkParams(data.parameters);
      setRecommendations(data.recommendations);
      setInitialRecommendations(data.initialRecommendations || []);
      setCurrentAUC(data.currentAUC || null);
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Error connecting to backend');
    }
  };

  return (
    <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
      <Header />
      
      <div className="flex-1 overflow-auto p-4 md:p-6 bg-slate-100">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full min-h-[800px]">
          
          {/* Column 1 */}
          <PatientProfile 
            demographics={demographics} 
            setDemographics={setDemographics}
            crCl={crCl}
            onCalculate={handleCalculate}
          />

          {/* Column 2 */}
          <BayesianRefinement 
             lastDose={lastDose}
             setLastDose={setLastDose}
             measuredLevel={measuredLevel}
             setMeasuredLevel={setMeasuredLevel}
             onCalculate={handleCalculate}
             chartData={chartData}
             pkParams={pkParams}
             currentAUC={currentAUC}
          />

          {/* Column 3 */}
          <Recommendations 
            options={recommendations} 
            initialOptions={initialRecommendations}
          />
          
        </div>
      </div>
    </main>
  );
};

export default App;