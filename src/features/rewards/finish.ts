import { levelFor, llamaForSession, type RecordHit, findRecords, weeklyStreak } from '@/domain/rewards';
import { exerciseStrength, type Muscle, muscleStrength } from '@/domain/strength';
import type { Session } from '@/domain/types';
import { trainedDaysThisWeek } from '@/domain/week';
import { getProfile } from '@/persistence/repos/profileRepo';
import { addLlama, getKv, setKv, totalLlama } from '@/persistence/repos/rewardsRepo';
import { getFinishedSessionsSince, getSession } from '@/persistence/repos/sessionRepo';

export interface FinishResult {
  sessionId: number;
  records: RecordHit[];
  llama: number;
  levelUp: number | null;
  /** Weeks in a row including this one, when this workout's week met the goal. */
  weekStreak: number | null;
}

/** Muscle → highest level already paid (PRD: 100 llama once per level and muscle). */
const MUSCLE_KEY = 'muscleLevelsPaid';

/**
 * Pays llama for a just-finished session and reports what to celebrate.
 * Runs once per session; the ledger keeps it idempotent across app restarts.
 */
export function settleSession(sessionId: number, now = Date.now()): FinishResult {
  const s = getSession(sessionId)!;
  const profile = getProfile();
  const goal = profile?.weeklyGoal ?? 3;
  const history = getFinishedSessionsSince(0).filter((h) => h.id !== s.id);
  const before = totalLlama();
  const records = findRecords(history, s);

  const settled = getKv<number[]>('settledSessions', []);
  if (!settled.includes(s.id)) {
    const awards = llamaForSession(history, s, goal);
    awards.push(...muscleLevelUps([...history, s], profile, now));
    addLlama(s.id, awards, now);
    setKv('settledSessions', [...settled, s.id].slice(-200));
  }

  const after = totalLlama();
  const lvBefore = levelFor(before).level;
  const lvAfter = levelFor(after).level;
  const streak = weeklyStreak([...history, s], goal, now).current + 1; // includes this open week if it meets the goal
  const weekDone = isWeekMet([...history, s], goal, s);
  return {
    sessionId: s.id,
    records,
    llama: after - before,
    levelUp: lvAfter > lvBefore ? lvAfter : null,
    weekStreak: weekDone ? streak : null,
  };
}

function isWeekMet(sessions: Session[], goal: number, s: Session) {
  return trainedDaysThisWeek(sessions, s.startedAt).size >= goal;
}

function muscleLevelUps(sessions: Session[], profile: ReturnType<typeof getProfile>, now: number) {
  if (!profile) return [];
  const paid = getKv<Partial<Record<Muscle, number>>>(MUSCLE_KEY, {});
  const levels = muscleStrength(exerciseStrength(sessions, profile.bodyWeightKg, profile.sex, profile.age), now);
  const awards = [];
  for (const m of levels) {
    const prev = paid[m.muscle] ?? 1; // reaching Principiante is not a level-up
    if (m.level > prev) {
      for (let l = prev + 1; l <= m.level; l++) awards.push({ kind: 'muscleLevelUp' as const, amount: 100 });
      paid[m.muscle] = m.level;
    }
  }
  setKv(MUSCLE_KEY, paid);
  return awards;
}
