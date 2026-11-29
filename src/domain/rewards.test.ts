import type { Session } from './types';
import { dailyStreak, findRecords, levelFor, llamaForSession, weeklyStreak } from './rewards';

const at = (m: number, d: number, h = 18) => new Date(2026, m - 1, d, h).getTime();
let nextId = 1;

function workout(startedAt: number, sets: [number, number][], exerciseId = 'sq', checked = true): Session {
  return {
    id: nextId++,
    name: 'Pierna A',
    startedAt,
    endedAt: startedAt + 3600000,
    exercises: [
      { exerciseId, restSec: 90, sets: sets.map(([weightKg, reps]) => ({ weightKg, reps, doneAt: checked ? startedAt : null })) },
    ],
  };
}
const three = (kg: number, reps = 5): [number, number][] => [[kg, reps], [kg, reps], [kg, reps]];

describe('records', () => {
  it('does not count the first time an exercise is done', () => {
    expect(findRecords([], workout(at(11, 2), three(100)))).toEqual([]);
  });

  it('flags a heavier set with the same reps or a higher estimated 1RM', () => {
    const before = [workout(at(11, 2), three(100))];
    const hits = findRecords(before, workout(at(11, 4), [[100, 5], [105, 5], [105, 5]]));
    // Only the first 105 × 5 is a record; the second only ties it.
    expect(hits.map((h) => h.setIndex)).toEqual([1]);
    expect(findRecords(before, workout(at(11, 4), [[90, 10]])).length).toBe(1); // 1RM 120 > 116.7
  });
});

describe('weekly streak', () => {
  // Weeks start Mon 2, 9, 16, 23 Nov 2026.
  const twoDays = (monday: number) => [workout(at(11, monday), three(100)), workout(at(11, monday + 2), three(100))];

  it('counts closed weeks that met the goal and resets on a miss', () => {
    const sessions = [...twoDays(2), ...twoDays(9), workout(at(11, 16), three(100)), ...twoDays(23)];
    expect(weeklyStreak(sessions, 2, at(11, 30)).current).toBe(1);
    expect(weeklyStreak(sessions, 2, at(11, 18)).current).toBe(2); // week of the 16th still open
  });

  it('earns a wildcard every 8 met weeks and uses it on a miss', () => {
    const sessions: Session[] = [];
    for (let w = 0; w < 8; w++) sessions.push(...twoDays(2 + 7 * w));
    // Week 9 (index 8) is missed and closed; the wildcard saves it.
    const saved = weeklyStreak(sessions, 2, new Date(2026, 10, 2 + 7 * 9).getTime());
    expect(saved).toEqual({ current: 8, wildcards: 0, savedLastWeek: true, metWeeks: 8 });
    // A second missed week has no wildcard left.
    expect(weeklyStreak(sessions, 2, new Date(2026, 10, 2 + 7 * 10).getTime()).current).toBe(0);
  });
});

describe('daily streak', () => {
  it('counts consecutive days ending today or yesterday', () => {
    const s = [workout(at(11, 20), three(1)), workout(at(11, 21), three(1)), workout(at(11, 22), three(1))];
    expect(dailyStreak(s, at(11, 23))).toEqual({ current: 3, best: 3 });
    expect(dailyStreak(s, at(11, 25))).toEqual({ current: 0, best: 3 });
  });
});

describe('llama', () => {
  it('pays workout, sets and records with PRD caps', () => {
    const before = [workout(at(11, 2), three(100))];
    const s = workout(at(11, 4), [[105, 5], [110, 5], [115, 5], [120, 5]]);
    const total = llamaForSession(before, s, 6).reduce((a, x) => a + x.amount, 0);
    expect(total).toBe(50 + 8 + 3 * 75);
  });

  it('gives nothing for an invalid workout and pays the weekly goal once', () => {
    expect(llamaForSession([], workout(at(11, 2), [[100, 5]]), 2)).toEqual([]);
    const first = workout(at(11, 2), three(100));
    const kinds = llamaForSession([first], workout(at(11, 3), three(100)), 2).map((a) => a.kind);
    expect(kinds).toContain('weeklyGoal');
  });

  it('maps total llama to Brio levels', () => {
    expect(levelFor(0).name).toBe('Chispa');
    expect(levelFor(1820)).toMatchObject({ name: 'Fogata', toNext: 1680 });
  });
});

describe('medals', () => {
  it('counts tiers reached', () => {
    const { tierReached } = jest.requireActual('./medals');
    expect(tierReached(12, [4, 12, 52])).toBe(2);
    expect(tierReached(0.5, [0.75, 1, 1.5])).toBe(0);
  });
});
