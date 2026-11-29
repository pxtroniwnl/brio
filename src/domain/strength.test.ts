import type { Session } from './types';
import { ageFactor, exerciseStrength, muscleStrength, points } from './strength';

const now = new Date(2026, 10, 29).getTime();
const squat = (daysAgo: number, kg: number, reps = 1): Session => ({
  id: daysAgo,
  name: 'A',
  startedAt: now - daysAgo * 86400000,
  endedAt: now - daysAgo * 86400000 + 1,
  exercises: [{ exerciseId: '0043', restSec: 90, sets: [{ weightKg: kg, reps, doneAt: 1 }] }],
});

describe('strength map', () => {
  it('scores points between thresholds', () => {
    expect(points(0.875, [1.75, 2.25, 2.75])).toBeCloseTo(1.5);
    expect(points(2.0, [1.75, 2.25, 2.75])).toBeCloseTo(2.5);
    expect(points(3, [1.75, 2.25, 2.75])).toBe(4);
  });

  it('adjusts by age from 40', () => {
    expect(ageFactor(30)).toBe(1);
    expect(ageFactor(50)).toBeCloseTo(1.11);
  });

  it('gives primary muscles the full level and secondary half', () => {
    // 80 kg man, squat 1RM 180 kg → 2.25× = Avanzado (3 points).
    const ex = exerciseStrength([squat(3, 180)], 80, 'male', 27);
    const m = Object.fromEntries(muscleStrength(ex, now).map((x) => [x.muscle, x]));
    expect(m.cuadriceps.level).toBe(3);
    expect(m.isquios.level).toBe(1); // 3 × 0.5 = 1.5
    expect(m.pecho.level).toBe(0);
  });

  it('dims muscles not trained for 4 weeks but keeps their level', () => {
    const ex = exerciseStrength([squat(40, 180)], 80, 'male', 27);
    const quads = muscleStrength(ex, now).find((x) => x.muscle === 'cuadriceps')!;
    expect(quads).toMatchObject({ level: 3, dimmed: true });
  });
});
