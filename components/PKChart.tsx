import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot
} from 'recharts';
import { ChartDataPoint } from '../types';

interface Props {
  data: ChartDataPoint[];
  measuredConcentration: number | string;
  timeSinceDose?: number;
}

const PKChart: React.FC<Props> = ({ data, measuredConcentration, timeSinceDose }) => {
  // Find the point closest to measuring (mock logic)
  const measuredVal = Number(measuredConcentration) || 0;
  const measuredTime = timeSinceDose || 12; // Default to 12 if not provided (fallback)

  return (
    <div className="relative w-full h-80 bg-white rounded-lg border border-slate-200 p-2 mb-4 shadow-sm overflow-hidden">
      {/* Legend Overlay */}
      <div className="absolute top-3 right-3 flex flex-col space-y-1.5 text-[10px] text-slate-600 bg-white/95 px-3 py-2 rounded shadow-sm border border-slate-100 z-10 backdrop-blur-sm">
        <div className="flex items-center">
          <span className="w-4 h-0.5 border-t border-dashed border-slate-400 mr-2"></span>
          Population Model
        </div>
        <div className="flex items-center">
          <span className="w-4 h-0.5 bg-primary mr-2"></span>
          Individualized Model
        </div>
        <div className="flex items-center">
          <span className="w-2 h-2 rounded-full bg-danger mr-2 ml-1"></span>
          Measured Level
        </div>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorIndividual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0284c7" stopOpacity={0.1}/>
              <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={true} stroke="#f1f5f9" />
          <XAxis 
            dataKey="time" 
            tick={{fontSize: 10, fill: '#94a3b8'}} 
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            tick={{fontSize: 10, fill: '#94a3b8'}} 
            tickLine={false}
            axisLine={false}
          />
          <Tooltip 
             contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
             labelStyle={{color: '#64748b', fontSize: '12px', fontWeight: 'bold'}}
             itemStyle={{fontSize: '12px'}}
          />
          
          {/* Population Model (Dashed Line simulated via strokeDasharray) */}
          <Area
            type="monotone"
            dataKey="popConcentration"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="5 5"
            fill="none"
            isAnimationActive={false}
            name="Population"
          />

          {/* Individual Model */}
          <Area
            type="monotone"
            dataKey="indConcentration"
            stroke="#0284c7"
            strokeWidth={3}
            fill="url(#colorIndividual)"
            name="Individual"
          />

          {/* Measured Point */}
           <ReferenceDot 
             x={measuredTime} 
             y={measuredVal} 
             r={6} 
             fill="#dc2626" 
             stroke="white" 
             strokeWidth={2}
             isFront={true}
           />
           
           {/* Label for measured point */}
           <ReferenceDot
             x={measuredTime}
             y={measuredVal}
             r={0}
             label={{
               position: 'top',
               value: `${measuredConcentration} mg/L`,
               fill: 'white',
               fontSize: 10,
               fontWeight: 'bold',
               offset: 10,
               className: "bg-black" // Note: SVG text doesn't support className for bg easily, relying on custom svg or just tooltip. 
                                     // Recharts standard label doesn't support bg box easily. 
                                     // For exact visual match of the black label box in SVG, we'd need a custom Content component.
                                     // For simplicity/robustness, we'll skip the black box background and just show bold text or rely on the red dot visual.
             }} 
           />

        </AreaChart>
      </ResponsiveContainer>
      
      {/* Custom label overlay to match design perfectly since Recharts label bg is hard */}
      <div className="absolute top-[35%] left-[65%] pointer-events-none transform -translate-x-1/2 -translate-y-1/2">
         <div className="bg-slate-900/80 text-white text-[10px] font-bold px-2 py-1 rounded">
            {measuredConcentration} mg/L
         </div>
      </div>
    </div>
  );
};

export default PKChart;
