export interface PatientDemographics {
  age: number | string;
  sex: 'Male' | 'Female';
  weight: number | string;
  height: number | string;
  serumCreatinine: number | string;
  covariates?: string[];
}

export interface MeasuredLevel {
  concentration: number | string;
  drawTime: string;
}

export interface LastDoseDetails {
  amount: number | string;
  duration: number;
  startTime: string;
}

export interface DosingOption {
  dose: number;
  freq: string; // e.g., 'q12h'
  auc: number;
  trough: number;
  recommended?: boolean;
}

export interface ChartDataPoint {
  time: number; // hours relative to start
  popConcentration: number;
  indConcentration: number;
  measured?: number;
}

export interface PKParameters {
  vd: number;
  k: number;
  cl: number;
  halflife: number;
  v1?: number;
  v2?: number;
  q?: number;
  k10?: number;
}
