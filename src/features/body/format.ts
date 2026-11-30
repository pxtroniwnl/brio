/** 178 cm → 5' 10" */
export const feetInches = (cm: number) => {
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)}' ${inches % 12}"`;
};

/** 21.06 → "21,1 %" */
export const formatPct = (v: number) => `${(Math.round(v * 10) / 10).toString().replace('.', ',')} %`;

/** 24.62 → "24,6" */
export const formatBmi = (v: number) => (Math.round(v * 10) / 10).toString().replace('.', ',');
