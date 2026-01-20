import React from 'react';
import { DosingOption } from '../types';

interface Props {
  options: DosingOption[];
  initialOptions?: DosingOption[];
}

const Recommendations: React.FC<Props> = ({ options, initialOptions }) => {
  const recommended = options.find(o => o.recommended) || options[0]; // best individual option
  const others = options.filter(o => o !== recommended).slice(0, 3); // top 3 alternatives
  
  const initialRecommended = initialOptions?.find(o => o.recommended) || initialOptions?.[0];

  return (
    <div className="bg-surface-light rounded-xl shadow border border-border-light flex flex-col h-full relative overflow-hidden">
      <div className="p-4 border-b border-border-light bg-white rounded-t-xl">
        <h3 className="font-bold text-slate-900 text-lg flex items-center">
          <span className="material-symbols-outlined mr-2 text-slate-400">
            medication
          </span>
          Recommendations
        </h3>
        <p className="text-xs text-slate-500 mt-1 pl-8">
          Clinical decision support.
        </p>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-8">
        {/* Step 5 */}
        <div className="relative pl-4">
          <div className="absolute -left-[5px] top-0 w-4 h-4 rounded-full bg-slate-200 text-slate-600 text-[10px] flex items-center justify-center font-bold">
            5
          </div>
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
            Initial Protocol Dose
          </h4>
          <div className="p-3 border border-dashed border-slate-300 rounded-lg bg-slate-50 flex justify-between items-center opacity-75">
              {initialRecommended ? (
                <>
                  <div className="flex items-center">
                    <div className="bg-slate-200 rounded-full p-1.5 mr-3">
                      <span className="material-symbols-outlined text-slate-500 text-sm">
                        history
                      </span>
                    </div>
                    <div>
                      <span className="block font-bold text-slate-700">{initialRecommended.dose} mg</span>
                      <span className="text-xs text-slate-500">Every {initialRecommended.freq.replace('q', '').replace('h', '')} Hours ({initialRecommended.freq})</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold bg-slate-200 px-2 py-1 rounded text-slate-600">
                    AUC: {initialRecommended.auc}
                  </span>
                </>
              ) : (
                <div className="text-sm text-slate-500 italic">Click Calculate to view</div>
              )}
          </div>
        </div>

        {/* Step 8 */}
        <div className="relative pl-4">
          <div className="absolute -left-[5px] top-0 w-4 h-4 rounded-full bg-primary text-white text-[10px] flex items-center justify-center font-bold ring-4 ring-white shadow-sm">
            8
          </div>
          <h4 className="text-sm font-bold text-primary uppercase tracking-wide mb-3 flex items-center">
            <span className="material-symbols-outlined text-sm mr-1">auto_awesome</span>
            Optimized Bayesian Dose
          </h4>
          
          {recommended && (
            <div className="bg-white border-2 border-secondary/30 rounded-xl shadow-lg relative overflow-hidden group hover:border-secondary transition-colors">
              <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-emerald-400 to-teal-500"></div>
              <div className="p-6 text-center">
                <div className="flex justify-center items-center mb-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-100 text-emerald-800">
                    <span className="material-symbols-outlined text-sm mr-1">
                      check_circle
                    </span>
                    Patient-Specific Target
                  </span>
                </div>
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-4xl font-extrabold text-slate-900 tracking-tight mr-2">
                    {recommended.dose}
                  </span>
                  <span className="text-xl font-bold text-slate-500">mg</span>
                </div>
                <div className="inline-block px-4 py-1.5 rounded-full bg-sky-50 border border-sky-100">
                  <span className="text-lg font-bold text-primary">every {recommended.freq.replace('q', '').replace('h', '')} hours ({recommended.freq})</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 border-t border-slate-100 bg-slate-50">
                <div className="p-3 text-center border-r border-slate-100">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                    Predicted AUC
                  </div>
                  <div className="text-lg font-bold text-secondary flex items-center justify-center">
                    {recommended.auc}
                    <span className="ml-1 w-2 h-2 bg-secondary rounded-full animate-pulse"></span>
                  </div>
                </div>
                <div className="p-3 text-center">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                    Trough Level
                  </div>
                  <div className="text-lg font-bold text-primary">{recommended.trough}</div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-border-light">
            <div className="flex justify-between items-center mb-2">
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                Alternative Options
              </h5>
              <button className="text-[10px] text-primary hover:underline font-medium">
                View All
              </button>
            </div>
            <div className="overflow-hidden rounded-lg border border-border-light">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-slate-500 text-xs">Dose</th>
                    <th className="px-3 py-2 text-center font-semibold text-slate-500 text-xs">Freq</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-500 text-xs">AUC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light bg-white">
                  {others.map((opt, i) => (
                    <tr key={i} className="group hover:bg-slate-50 cursor-pointer transition-colors">
                      <td className="px-3 py-2 font-medium text-slate-900">{opt.dose} mg</td>
                      <td className="px-3 py-2 text-center text-slate-600">{opt.freq}</td>
                      <td className="px-3 py-2 text-right font-bold text-secondary">{opt.auc}</td>
                    </tr>
                  ))}
                  {others.length === 0 && (
                     <tr><td colSpan={3} className="text-center py-4 text-slate-400 text-xs">No variations calculated</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 border-t border-border-light bg-slate-50 rounded-b-xl flex space-x-3 mt-auto">
        <button className="flex-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold py-3 px-4 rounded-lg shadow-sm transition-colors text-sm">
          Export PDF
        </button>
        <button className="flex-1 bg-secondary hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all text-sm flex justify-center items-center">
          Accept Regimen
          <span className="material-symbols-outlined ml-2 text-lg">check</span>
        </button>
      </div>
    </div>
  );
};

export default Recommendations;
