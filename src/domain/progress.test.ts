import type { Session } from './types';
import { bestMark, nextSuggestion, trend } from './progress';

const DAY = 24 * 3600 * 1000;
const now = new Date(2026, 10, 29).getTime();
let id = 1;
const s = (daysAgo: number, kg: number, reps = 5): Session => ({
  id: id++,
  name: 'A',
  startedAt: now - daysAgo * DAY,
  endedAt: now - daysAgo * DAY + 1,
  exercises: [{ exerciseId: 'sq', restSec: 90, sets: [{ weightKg: kg, reps, doneAt: 1 }] }],
});

describe('progress', () => {
  it('labels the trend from 3-week windows', () => {
    expect(trend([s(30, 100), s(25, 100), s(10, 110), s(3, 110)], 'sq', now)).toBe('subiendo');
    expect(trend([s(30, 100), s(25, 100), s(10, 101), s(3, 100)], 'sq', now)).toBe('estancado');
    expect(trend([s(30, 100), s(25, 100), s(10, 90), s(3, 90)], 'sq', now)).toBe('bajando');
    expect(trend([s(30, 100), s(3, 110)], 'sq', now)).toBe('pocosDatos');
  });

  it('finds the heaviest set and suggests the next load', () => {
    expect(bestMark([s(10, 95, 8), s(3, 100, 5)], 'sq')).toMatchObject({ weightKg: 100, reps: 5 });
    expect(nextSuggestion([s(30, 100), s(25, 100), s(10, 110), s(3, 110)], 'sq', now)).toBe('prueba con 112,5 kg');
  });
});
