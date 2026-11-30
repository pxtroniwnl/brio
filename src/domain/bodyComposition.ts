import type { Sex } from './types';

/** Body mass index: kg / m². Exact given weight and height (no interval). */
export const bmi = (kg: number, heightCm: number): number => kg / (heightCm / 100) ** 2;

/** WHO adult categories. */
export function bmiCategory(value: number): string {
  if (value < 18.5) return 'Bajo peso';
  if (value < 25) return 'Normal';
  if (value < 30) return 'Sobrepeso';
  return 'Obesidad';
}

/**
 * CUN-BAE standard errors of estimate vs air-displacement plethysmography
 * (Gómez-Ambrosi et al., Diabetes Care 2012;35:383-388, n = 6,510, ages 18–80):
 * whole sample 4.66 %, men 5.20 %, women 4.36 %.
 */
const SEE = { male: 5.2, female: 4.36, unspecified: 4.66 } as const;

/** CUN-BAE body fat % (sex: 0 = male, 1 = female). */
function cunBae(age: number, sex: 0 | 1, b: number): number {
  return (
    -44.988 +
    0.503 * age +
    10.689 * sex +
    3.172 * b -
    0.026 * b ** 2 +
    0.181 * b * sex -
    0.02 * b * age -
    0.005 * b ** 2 * sex +
    0.00021 * b ** 2 * age
  );
}

export interface FatEstimate {
  pct: number;
  /** 95 % interval: estimate ± 1.96 × SEE. */
  low: number;
  high: number;
  see: number;
  /** The equation was validated for 18–80 years only. */
  outOfRange: boolean;
}

/** Body fat % estimated from BMI, age and sex with CUN-BAE, with its 95 % interval. */
export function estimateBodyFat({ sex, age, bmi: b }: { sex: Sex; age: number; bmi: number }): FatEstimate {
  const pct = sex === 'unspecified' ? (cunBae(age, 0, b) + cunBae(age, 1, b)) / 2 : cunBae(age, sex === 'female' ? 1 : 0, b);
  const see = SEE[sex];
  const clamp = (v: number) => Math.min(70, Math.max(2, v));
  return { pct: clamp(pct), low: clamp(pct - 1.96 * see), high: clamp(pct + 1.96 * see), see, outOfRange: age < 18 || age > 80 };
}
