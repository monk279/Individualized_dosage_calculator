import React from 'react';
import { PatientDemographics } from '../types';

interface Props {
  demographics: PatientDemographics;
  setDemographics: React.Dispatch<React.SetStateAction<PatientDemographics>>;
  crCl: string;
  onCalculate: () => void;
}

const PatientProfile: React.FC<Props> = ({ demographics, setDemographics, crCl, onCalculate }) => {
  const handleChange = (field: keyof PatientDemographics, value: any) => {
    setDemographics(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCovariateChange = (covariate: string, checked: boolean) => {
    setDemographics(prev => {
      const current = prev.covariates || [];
      if (checked) {
        return { ...prev, covariates: [...current, covariate] };
      } else {
        return { ...prev, covariates: current.filter(c => c !== covariate) };
      }
    });
  };

  return (
    <div className="bg-surface-light rounded-xl shadow border border-border-light flex flex-col h-full">
      <div className="p-4 border-b border-border-light bg-white rounded-t-xl">
        <h3 className="font-bold text-slate-900 text-lg flex items-center">
          <span className="material-symbols-outlined mr-2 text-slate-400">
            person_outline
          </span>
          Patient Profile
        </h3>
        <p className="text-xs text-slate-500 mt-1 pl-8">
          Enter demographics to establish priors.
        </p>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-6">
        {/* Step 2 */}
        <div className="relative border-l-2 border-primary/30 pl-5 pb-2">
          <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary text-white text-[10px] flex items-center justify-center font-bold ring-4 ring-white shadow-sm">
            2
          </div>
          <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wide">
            Demographics
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Age (yrs)
              </label>
              <input
                type="number"
                value={demographics.age}
                onChange={(e) => handleChange('age', e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-md shadow-sm py-2 px-3 text-sm focus:ring-primary focus:border-primary outline-none"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Sex
              </label>
              <div className="flex rounded-md shadow-sm h-[38px]">
                <button
                  type="button"
                  onClick={() => handleChange('sex', 'Male')}
                  className={`flex-1 text-xs font-medium border rounded-l-md transition-colors ${
                    demographics.sex === 'Male'
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => handleChange('sex', 'Female')}
                  className={`flex-1 text-xs font-medium border border-l-0 rounded-r-md transition-colors ${
                    demographics.sex === 'Female'
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                value={demographics.weight}
                onChange={(e) => handleChange('weight', e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-md shadow-sm py-2 px-3 text-sm focus:ring-primary focus:border-primary outline-none"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                value={demographics.height}
                onChange={(e) => handleChange('height', e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-md shadow-sm py-2 px-3 text-sm focus:ring-primary focus:border-primary outline-none"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Serum Creatinine (mg/dL)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  step="0.1"
                  value={demographics.serumCreatinine}
                  onChange={(e) => handleChange('serumCreatinine', e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md shadow-sm py-2 px-3 text-sm focus:ring-primary focus:border-primary text-slate-900 font-medium outline-none"
                />
                <div className="bg-slate-100 px-3 py-2 rounded-md border border-slate-200 whitespace-nowrap">
                  <span className="text-xs font-bold text-slate-600">
                    CrCl: {crCl} ml/min
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="relative border-l-2 border-primary/30 pl-5 pb-2">
          <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-primary text-white text-[10px] flex items-center justify-center font-bold ring-4 ring-white shadow-sm">
            3
          </div>
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 flex items-start">
            <span className="material-symbols-outlined text-primary text-lg mr-2 mt-0.5">
              verified
            </span>
            <div>
              <h4 className="text-xs font-bold text-primary uppercase tracking-wide">
                Base Model Selected
              </h4>
              <p className="text-sm font-medium text-slate-700">
                General Adult Population
              </p>
            </div>
          </div>
        </div>

        {/* Step 4 */}
        <div className="relative border-l-2 border-transparent pl-5">
          <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-200 text-slate-600 text-[10px] flex items-center justify-center font-bold ring-4 ring-white">
            4
          </div>
          <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wide">
            Clinical Modifiers (Optional)
          </h4>
          <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
            {[
              "ICU Admission",
              "Obesity (>120% IBW)",
              "Burn Injury",
              "Amputation",
              "Unstable Renal Function (AKI)"
            ].map((modifier) => (
              <label key={modifier} className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                  {modifier}
                </span>
                <input
                  type="checkbox"
                  checked={demographics.covariates?.includes(modifier) || false}
                  onChange={(e) => handleCovariateChange(modifier, e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-slate-300 rounded"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="p-5 border-t border-border-light bg-slate-50 rounded-b-xl mt-auto">
        <button 
          onClick={onCalculate}
          className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex justify-center items-center text-sm group"
        >
          <span className="material-symbols-outlined mr-2">calculate</span>
          Calculate Initial Dose (Step 5)
          <span className="material-symbols-outlined ml-2 text-xs opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all">
            arrow_forward
          </span>
        </button>
      </div>
    </div>
  );
};

export default PatientProfile;
