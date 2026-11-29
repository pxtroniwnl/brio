import type { Session } from './types';
import { formatTime, nextReminderAt, trainedDaysThisWeek, weekStart } from './week';
import {
  epley1RM,
  formatVolume,
  isValidWorkout,
  lastTimeLabel,
  repeatPlan,
  sessionVolume,
  summarize,
} from './workout';

const at = (y: number, m: number, d: number, h = 18) => new Date(y, m - 1, d, h).getTime();

function session(startedAt: number, doneSets: number, pending = 0, weightKg = 100): Session {
  const sets = [
    ...Array.from({ length: doneSets }, () => ({ weightKg, reps: 5, doneAt: startedAt })),
    ...Array.from({ length: pending }, () => ({ weightKg, reps: 5, doneAt: null })),
  ];
  return {
    id: 1,
    name: 'Pierna A',
    startedAt,
    endedAt: startedAt + 50 * 60000,
    exercises: [{ exerciseId: '1', restSec: 90, sets }],
  };
}

describe('workout rules', () => {
  it('needs 3 checked sets and to be finished to be valid', () => {
    expect(isValidWorkout(session(0, 2, 5))).toBe(false);
    expect(isValidWorkout(session(0, 3))).toBe(true);
    expect(isValidWorkout({ ...session(0, 3), endedAt: null })).toBe(false);
  });

  it('counts volume only for checked sets', () => {
    expect(sessionVolume(session(0, 2, 3))).toBe(2 * 100 * 5);
  });

  it('estimates 1RM with Epley only between 1 and 12 reps', () => {
    expect(epley1RM(100, 5)).toBeCloseTo(116.67, 2);
    expect(epley1RM(100, 13)).toBeNull();
    expect(epley1RM(100, 0)).toBeNull();
  });

  it('repeats a session unchecked with the same weights and reps', () => {
    const plan = repeatPlan(session(0, 2, 1));
    expect(plan[0].sets).toHaveLength(3);
    expect(plan[0].sets.every((s) => s.doneAt === null && s.weightKg === 100 && s.reps === 5)).toBe(
      true,
    );
  });

  it('labels what was done last time', () => {
    expect(lastTimeLabel(session(0, 4, 0, 95).exercises[0])).toBe('4 × 5 con 95 kg');
    expect(lastTimeLabel(session(0, 0, 2).exercises[0])).toBeNull();
  });

  it('formats volume in tonnes above 1000 kg', () => {
    expect(formatVolume(8900)).toBe('8,9 t');
    expect(formatVolume(450)).toBe('450 kg');
  });

  it('summarizes against the previous session', () => {
    const sum = summarize(session(0, 4), session(0, 3));
    expect(sum).toMatchObject({ sets: 4, volumeKg: 2000, valid: true, durationMin: 50 });
    expect(sum.vsPrevious).toEqual({
      volumeKg: 500,
      durationMin: 0,
      exercises: [{ exerciseId: '1', deltaKg: 0 }],
    });
    const heavier = session(0, 3, 0, 105);
    expect(summarize(heavier, session(0, 3)).vsPrevious?.exercises).toEqual([{ exerciseId: '1', deltaKg: 5 }]);
  });
});

describe('week rules', () => {
  // Sunday 29 Nov 2026; its week starts Monday 23 Nov.
  const sunday = at(2026, 11, 29);

  it('starts the week on Monday 00:00', () => {
    expect(weekStart(sunday)).toBe(new Date(2026, 10, 23).getTime());
    expect(weekStart(at(2026, 11, 23, 0))).toBe(new Date(2026, 10, 23).getTime());
  });

  it('counts each trained day once and ignores invalid or other-week sessions', () => {
    const days = trainedDaysThisWeek(
      [
        session(at(2026, 11, 23, 7), 3), // Monday
        session(at(2026, 11, 23, 19), 4), // Monday again
        session(at(2026, 11, 25), 2), // Wednesday, invalid
        session(at(2026, 11, 27), 5), // Friday
        session(at(2026, 11, 22), 5), // previous Sunday
      ],
      sunday,
    );
    expect([...days].sort()).toEqual([0, 4]);
  });
});

describe('reminder', () => {
  const sunday = at(2026, 11, 29, 18);

  it('formats 24 h time as am/pm', () => {
    expect(formatTime('18:30')).toBe('6:30 pm');
    expect(formatTime('00:05')).toBe('12:05 am');
  });

  it('finds the next reminder day and time', () => {
    const r = { time: '18:30', days: [1, 3] }; // Tuesday, Thursday
    expect(nextReminderAt(r, sunday)).toBe(new Date(2026, 11, 1, 18, 30).getTime());
    expect(nextReminderAt({ time: '18:30', days: [6] }, sunday)).toBe(new Date(2026, 10, 29, 18, 30).getTime());
    expect(nextReminderAt(null, sunday)).toBeNull();
  });
});
