import { bmi, bmiCategory, estimateBodyFat } from './bodyComposition';

describe('body composition', () => {
  it('computes BMI and WHO categories', () => {
    expect(bmi(78, 178)).toBeCloseTo(24.62, 2);
    expect(bmiCategory(18.4)).toBe('Bajo peso');
    expect(bmiCategory(24.9)).toBe('Normal');
    expect(bmiCategory(27)).toBe('Sobrepeso');
    expect(bmiCategory(30)).toBe('Obesidad');
  });

  it('matches CUN-BAE computed by hand', () => {
    // Man, 27 y, BMI 24.62: -44.988 + 13.581 + 78.093 - 15.760 - 13.293 + 3.427 = 21.06
    const man = estimateBodyFat({ sex: 'male', age: 27, bmi: bmi(78, 178) });
    expect(man.pct).toBeCloseTo(21.06, 1);
    expect(man.high - man.pct).toBeCloseTo(1.96 * 5.2, 5);
    // Woman, same age and BMI: adds 10.689 + 0.181·BMI − 0.005·BMI² → ≈ 33.18
    expect(estimateBodyFat({ sex: 'female', age: 27, bmi: bmi(78, 178) }).pct).toBeCloseTo(33.18, 1);
  });

  it('averages both sexes when unspecified and flags ages outside 18–80', () => {
    const b = bmi(70, 170);
    const m = estimateBodyFat({ sex: 'male', age: 30, bmi: b }).pct;
    const f = estimateBodyFat({ sex: 'female', age: 30, bmi: b }).pct;
    expect(estimateBodyFat({ sex: 'unspecified', age: 30, bmi: b }).pct).toBeCloseTo((m + f) / 2, 5);
    expect(estimateBodyFat({ sex: 'male', age: 16, bmi: b }).outOfRange).toBe(true);
    expect(estimateBodyFat({ sex: 'male', age: 40, bmi: b }).outOfRange).toBe(false);
  });
});
