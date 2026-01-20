import React, { useState, useEffect } from 'react';
import PKChart from './PKChart';
import { LastDoseDetails, MeasuredLevel, ChartDataPoint, PKParameters } from '../types';

interface Props {
  lastDose: LastDoseDetails;
  setLastDose: React.Dispatch<React.SetStateAction<LastDoseDetails>>;
  measuredLevel: MeasuredLevel;
  setMeasuredLevel: React.Dispatch<React.SetStateAction<MeasuredLevel>>;
  onCalculate: () => Promise<void>;
  chartData: ChartDataPoint[];
  pkParams: PKParameters | null;
  currentAUC: number | null;
}

const BayesianRefinement: React.FC<Props> = ({ 
  lastDose, 
  setLastDose, 
  measuredLevel, 
  setMeasuredLevel,
  onCalculate,
  chartData,
  pkParams,
  currentAUC
}) => {
  const [isUpdating, setIsUpdating] = useState(false);

  // Removed mock useEffect
  
  const handleUpdate = async () => {
    setIsUpdating(true);
    await onCalculate();
    setIsUpdating(false);
  };

  // Calculate time since dose for the chart
  const calculateTimeDiff = () => {
    if (!lastDose.startTime || !measuredLevel.drawTime) return 12;
    const start = new Date(lastDose.startTime);
    const draw = new Date(measuredLevel.drawTime);
    const diffMs = draw.getTime() - start.getTime();
    const diffHrs = diffMs / (1000 * 60 * 60);
    return diffHrs > 0 ? diffHrs : 12; 
  };

  const timeSinceDose = calculateTimeDiff();

  return (
    <div className="bg-surface-light rounded-xl shadow border border-border-light flex flex-col h-full">
      <div className="p-4 border-b border-border-light bg-white rounded-t-xl flex justify-between items-center">
        <div>
          <h3 className="font-bold text-slate-900 text-lg flex items-center">
            <span className="material-symbols-outlined mr-2 text-slate-400">tune</span>
            Bayesian Refinement
          </h3>
          <p className="text-xs text-slate-500 mt-1 pl-8">
            Adjusts PK curve with real-world data.
          </p>
        </div>
      </div>

      <div className="p-6 flex-1 overflow-y-auto">
        {/* Step 6 */}
        <div className="relative border-l-2 border-primary/30 pl-5 mb-8">
          <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary text-white text-[10px] flex items-center justify-center font-bold ring-4 ring-white shadow-sm">
            6
          </div>
          <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wide">
            Enter Measured Levels
          </h4>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Last Dose Details
                </h5>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Dose Amount
                  </label>
                  <div className="relative">
                    <input
                      className="w-full bg-white border border-slate-300 rounded-md py-1.5 pl-2 pr-6 text-sm text-slate-900 focus:ring-primary focus:border-primary font-medium outline-none"
                      type="number"
                      value={lastDose.amount}
                      onChange={(e) => setLastDose({...lastDose, amount: e.target.value})}
                    />
                    <span className="absolute right-2 top-1.5 text-[10px] text-slate-400 mt-0.5">
                      mg
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Infusion Duration
                  </label>
                  <div className="relative">
                    <input
                      className="w-full bg-slate-200/60 border border-slate-300 rounded-md py-1.5 pl-2 pr-7 text-sm text-slate-500 focus:ring-0 cursor-not-allowed font-medium outline-none"
                      disabled
                      type="text"
                      value="1.0 h (Auto-Calc)"
                    />
                    <span className="material-symbols-outlined absolute right-2 top-2 text-xs text-slate-400 select-none">
                      lock
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Start Time
                  </label>
                  <input
                    className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-xs text-slate-900 focus:ring-primary focus:border-primary font-medium outline-none"
                    type="datetime-local"
                    value={lastDose.startTime}
                    onChange={(e) => setLastDose({...lastDose, startTime: e.target.value})}
                  />
                </div>
              </div>
            </div>
            
            <div className="pt-2 border-t border-slate-200">
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                Measured Level
              </h5>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Concentration
                  </label>
                  <div className="relative">
                    <input
                      className="w-full bg-white border border-slate-300 rounded-md py-1.5 pl-3 pr-8 text-sm font-bold text-slate-900 focus:ring-primary focus:border-primary outline-none"
                      placeholder="0.0"
                      type="number"
                      value={measuredLevel.concentration}
                      onChange={(e) => setMeasuredLevel({...measuredLevel, concentration: e.target.value})}
                    />
                    <span className="absolute right-3 top-1.5 text-xs text-slate-400 font-medium">
                      mg/L
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Draw Time
                  </label>
                  <input
                    className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-3 text-xs text-slate-600 focus:ring-primary focus:border-primary font-medium outline-none"
                    type="datetime-local"
                    value={measuredLevel.drawTime}
                    onChange={(e) => setMeasuredLevel({...measuredLevel, drawTime: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={handleUpdate}
              className="w-full bg-primary hover:bg-sky-700 text-white shadow-lg hover:shadow-xl py-3 rounded-lg text-sm font-bold transition-all uppercase tracking-wide flex justify-center items-center mt-4 group ring-2 ring-primary ring-offset-2 ring-offset-slate-100 active:scale-[0.98]"
            >
              <span className={`material-symbols-outlined mr-2 text-lg ${isUpdating ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'}`}>
                sync
              </span>
              {isUpdating ? 'Updating...' : 'Update Curve'}
            </button>
          </div>
        </div>

        {/* Step 7 */}
        <div className="relative border-l-2 border-transparent pl-5">
          <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary text-white text-[10px] flex items-center justify-center font-bold ring-4 ring-white shadow-sm">
            7
          </div>
          <div className="flex justify-between items-end mb-3">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
              PK Graph Analysis
            </h4>
          </div>
          
          <PKChart 
            data={chartData} 
            measuredConcentration={measuredLevel.concentration} 
            timeSinceDose={timeSinceDose}
          />

          <div className="rounded-lg border border-slate-200 overflow-hidden shadow-sm">
            <table className="min-w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2 text-left font-bold text-slate-500">Parameter</th>
                  <th className="px-3 py-2 text-center font-bold text-slate-500">Population (Initial)</th>
                  <th className="px-3 py-2 text-center font-bold text-primary">Individual (Bayesian)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                <tr>
                  <td className="px-3 py-2 font-medium text-slate-700">Vd (V1) (L)</td>
                  <td className="px-3 py-2 text-center text-slate-600">--</td>
                  <td className="px-3 py-2 text-center font-bold text-slate-900 bg-blue-50/30">{pkParams?.v1 || '--'}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-slate-700">V2 (Periph) (L)</td>
                  <td className="px-3 py-2 text-center text-slate-600">--</td>
                  <td className="px-3 py-2 text-center font-bold text-slate-900 bg-blue-50/30">{pkParams?.v2 || '--'}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-slate-700">Q (Inter) (L/h)</td>
                  <td className="px-3 py-2 text-center text-slate-600">--</td>
                  <td className="px-3 py-2 text-center font-bold text-slate-900 bg-blue-50/30">{pkParams?.q || '--'}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-slate-700">K10 (1/h)</td>
                  <td className="px-3 py-2 text-center text-slate-600">--</td>
                  <td className="px-3 py-2 text-center font-bold text-slate-900 bg-blue-50/30">{pkParams?.k10 || '--'}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-slate-700">Half-Life (h)</td>
                  <td className="px-3 py-2 text-center text-slate-600">--</td>
                  <td className="px-3 py-2 text-center font-bold text-slate-900 bg-blue-50/30">{pkParams?.halflife || '--'}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-slate-700">Clearance (L/h)</td>
                  <td className="px-3 py-2 text-center text-slate-600">--</td>
                  <td className="px-3 py-2 text-center font-bold text-slate-900 bg-blue-50/30">{pkParams?.cl || '--'}</td>
                </tr>
                <tr>
                   <td className="px-3 py-2 font-medium text-slate-700 border-t-2 border-slate-100">Current AUC</td>
                   <td className="px-3 py-2 text-center text-slate-600 border-t-2 border-slate-100">--</td>
                   <td className="px-3 py-2 text-center font-bold text-primary border-t-2 border-slate-100 bg-blue-50/30">{currentAUC || '--'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BayesianRefinement;
