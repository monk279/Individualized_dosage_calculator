import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-surface-light h-auto border-b border-border-light flex flex-col z-10 shrink-0 shadow-sm">
      <div className="px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0">
        <div className="flex items-center space-x-4 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center space-x-4">
            <div className="bg-primary text-white rounded-lg p-1.5 shadow-md">
              <span className="material-symbols-outlined text-xl">medical_services</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 mr-6">
              DoseLogic<span className="text-primary">8</span>
            </h1>
          </div>
          
          {/* Mobile draft badge */}
          <div className="md:hidden px-3 py-1 bg-amber-50 text-amber-700 text-xs font-medium rounded-full border border-amber-100 flex items-center">
            <span className="w-2 h-2 rounded-full bg-amber-500 mr-2 animate-pulse"></span>
            Draft
          </div>
        </div>

        <div className="flex items-center flex-1 ml-0 md:ml-4 w-full md:w-auto">
          <div className="mr-6 hidden lg:block">
            <div className="flex items-center text-xs font-bold text-primary mb-0.5 uppercase tracking-wider">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-[10px] mr-2 shadow-sm">
                1
              </span>
              Configuration Bar
            </div>
            <h2 className="text-lg font-bold text-slate-800 leading-tight">
              Select Population Model
            </h2>
          </div>

          <div className="flex-1 max-w-4xl bg-slate-50 p-1 rounded-lg border border-slate-200 flex items-center shadow-inner">
            <div className="flex items-center pl-3 pr-2 py-1">
              <span className="material-symbols-outlined text-slate-400 text-lg mr-2">
                library_books
              </span>
              <span className="text-sm font-medium text-slate-500 whitespace-nowrap hidden xl:block">
                Model Source:
              </span>
            </div>
            <div className="relative flex-1">
              <select className="w-full pl-2 pr-10 py-1.5 text-sm bg-transparent border-0 focus:ring-0 text-slate-900 font-semibold cursor-pointer outline-none">
                <option>Vancomycin Adult - Rybak et al. 2020 (Consensus Guidelines)</option>
                <option>Vancomycin Adult - Adane et al. 2015</option>
                <option>Vancomycin Pediatric - Le et al. 2013</option>
                <option>Vancomycin Obese - Thomson et al. 2009</option>
              </select>
            </div>
            <div className="h-6 w-px bg-slate-300 mx-2 hidden sm:block"></div>
            <div className="flex items-center px-2">
              <span className="text-sm font-medium text-slate-500 mr-2 whitespace-nowrap">
                MIC:
              </span>
              <input
                className="w-16 bg-white border border-slate-300 rounded px-2 py-1 text-center text-sm font-bold text-slate-800 focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                type="number"
                step="0.1"
                defaultValue="1.0"
              />
            </div>
            <button className="p-1.5 text-slate-400 hover:text-primary transition-colors ml-1">
              <span className="material-symbols-outlined text-xl">info</span>
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-3 ml-6">
          <div className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-medium rounded-full border border-amber-100 flex items-center">
            <span className="w-2 h-2 rounded-full bg-amber-500 mr-2 animate-pulse"></span>
            Draft Mode
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
