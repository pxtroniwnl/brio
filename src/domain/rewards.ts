import type { Session, WorkoutSet } from './types';
import { weekStart } from './week';
import { epley1RM, isValidWorkout } from './workout';

const DAY_MS = 24 * 3600 * 1000;
const dayKey = (t: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};
const addDays = (t: number, n: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
};

// ---------- Records (PRD "Récords") ----------

export interface RecordHit {
  exerciseId: string;
  exerciseIndex: number;
  setIndex: number;
  weightKg: number;
  reps: number;
}

interface Bests {
  byReps: Map<number, number>;
  best1RM: number;
}

function bestsFrom(sessions: Session[]): Map<string, Bests> {
  const out = new Map<string, Bests>();
  for (const s of sessions)
    for (const e of s.exercises)
      for (const set of e.sets) if (set.doneAt !== null) note(out, e.exerciseId, set);
  return out;
}

function note(map: Map<string, Bests>, exerciseId: string, set: WorkoutSet) {
  const b = map.get(exerciseId) ?? { byReps: new Map(), best1RM: 0 };
  b.byReps.set(set.reps, Math.max(b.byReps.get(set.reps) ?? 0, set.weightKg));
  b.best1RM = Math.max(b.best1RM, epley1RM(set.weightKg, set.reps) ?? 0);
  map.set(exerciseId, b);
}

/**
 * Checked sets of `s` that beat the best weight for the same reps or the best estimated 1RM
 * of earlier sessions and earlier sets of `s`. The first time an exercise is done sets the
 * baseline and is never a record.
 */
export function findRecords(history: Session[], s: Session): RecordHit[] {
  const bests = bestsFrom(history.filter((h) => h.id !== s.id && h.startedAt < s.startedAt));
  const hits: RecordHit[] = [];
  s.exercises.forEach((e, exerciseIndex) =>
    e.sets.forEach((set, setIndex) => {
      if (set.doneAt === null || set.weightKg <= 0) return;
      const b = bests.get(e.exerciseId);
      if (b) {
        const sameReps = b.byReps.get(set.reps);
        const oneRm = epley1RM(set.weightKg, set.reps);
        const beatsReps = sameReps !== undefined && set.weightKg > sameReps;
        const beats1RM = oneRm !== null && oneRm > b.best1RM;
        if (beatsReps || beats1RM)
          hits.push({ exerciseId: e.exerciseId, exerciseIndex, setIndex, weightKg: set.weightKg, reps: set.reps });
      }
      note(bests, e.exerciseId, set);
    }),
  );
  return hits;
}

// ---------- Streaks ----------

/** Weekday-0 dates (Monday 00:00) with at least `goal` training days, from valid sessions. */
function trainingDaysByWeek(sessions: Session[]): Map<number, Set<number>> {
  const weeks = new Map<number, Set<number>>();
  for (const s of sessions) {
    if (!isValidWorkout(s)) continue;
    const w = weekStart(s.startedAt);
    const days = weeks.get(w) ?? new Set<number>();
    days.add(dayKey(s.startedAt));
    weeks.set(w, days);
  }
  return weeks;
}

export const WILDCARD_EVERY_WEEKS = 8;
export const MAX_WILDCARDS = 2;

export interface WeeklyStreak {
  /** Consecutive closed weeks that met the goal (or were saved by a wildcard). */
  current: number;
  wildcards: number;
  /** True when the last closed week was saved by a wildcard (Brio announces it). */
  savedLastWeek: boolean;
  /** Total weeks that met the goal, for medals and wildcards. */
  metWeeks: number;
}

/**
 * PRD "Racha semanal y comodín", evaluated over closed weeks before the week of `now`.
 * shortcut: uses the current goal for every past week; store goal history if goal changes must apply from the next week only.
 */
export function weeklyStreak(sessions: Session[], goal: number, now: number): WeeklyStreak {
  const weeks = trainingDaysByWeek(sessions);
  const result: WeeklyStreak = { current: 0, wildcards: 0, savedLastWeek: false, metWeeks: 0 };
  if (weeks.size === 0) return result;
  const thisWeek = weekStart(now);
  let w = Math.min(...weeks.keys());
  let metSinceWildcard = 0;
  while (w < thisWeek) {
    const met = (weeks.get(w)?.size ?? 0) >= goal;
    result.savedLastWeek = false;
    if (met) {
      result.current++;
      result.metWeeks++;
      if (++metSinceWildcard === WILDCARD_EVERY_WEEKS) {
        metSinceWildcard = 0;
        result.wildcards = Math.min(MAX_WILDCARDS, result.wildcards + 1);
      }
    } else if (result.wildcards > 0) {
      result.wildcards--;
      result.savedLastWeek = true;
    } else {
      result.current = 0;
    }
    w = weekStart(addDays(w, 7));
  }
  return result;
}

export interface DailyStreak {
  current: number;
  best: number;
}

/** Consecutive days with a valid workout, ending today or yesterday (PRD "Racha diaria"). */
export function dailyStreak(sessions: Session[], now: number): DailyStreak {
  const days = [...new Set(sessions.filter(isValidWorkout).map((s) => dayKey(s.startedAt)))].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of days) {
    run = prev !== null && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  const today = dayKey(now);
  const alive = prev !== null && (prev === today || addDays(prev, 1) === today);
  return { current: alive ? run : 0, best };
}

// ---------- Llama (XP) ----------

export const LLAMA = {
  validWorkout: 50,
  perSet: 2,
  perSetCap: 40,
  weeklyGoal: 150,
  record: 75,
  recordCap: 3,
  muscleLevelUp: 100,
  comeback: 60,
  comebackDays: 14,
  dailyMilestone: 50,
} as const;

export const DAILY_MILESTONES = [7, 30, 100, 365];

export interface LlamaAward {
  kind: 'workout' | 'sets' | 'records' | 'weeklyGoal' | 'comeback' | 'dailyMilestone' | 'muscleLevelUp';
  amount: number;
}

/**
 * Llama earned by finishing `s`, given the finished sessions before it.
 * PRD limits: workout bonus once per day, sets capped at 40, 3 records per workout,
 * weekly goal once per week, comeback after 14+ days, daily-streak milestones.
 */
export function llamaForSession(history: Session[], s: Session, goal: number): LlamaAward[] {
  if (!isValidWorkout(s)) return [];
  const before = history.filter((h) => h.id !== s.id && h.startedAt < s.startedAt);
  const validBefore = before.filter(isValidWorkout);
  const awards: LlamaAward[] = [];

  if (!validBefore.some((h) => dayKey(h.startedAt) === dayKey(s.startedAt)))
    awards.push({ kind: 'workout', amount: LLAMA.validWorkout });

  const sets = s.exercises.flatMap((e) => e.sets).filter((x) => x.doneAt !== null).length;
  awards.push({ kind: 'sets', amount: Math.min(LLAMA.perSetCap, sets * LLAMA.perSet) });

  const records = Math.min(LLAMA.recordCap, findRecords(before, s).length);
  if (records) awards.push({ kind: 'records', amount: records * LLAMA.record });

  const week = weekStart(s.startedAt);
  const daysBefore = trainingDaysByWeek(validBefore.filter((h) => weekStart(h.startedAt) === week)).get(week)?.size ?? 0;
  const daysAfter = trainingDaysByWeek([...validBefore, s].filter((h) => weekStart(h.startedAt) === week)).get(week)?.size ?? 0;
  if (daysBefore < goal && daysAfter >= goal) awards.push({ kind: 'weeklyGoal', amount: LLAMA.weeklyGoal });

  const last = validBefore.reduce<number | null>((m, h) => (m === null || h.startedAt > m ? h.startedAt : m), null);
  if (last !== null && dayKey(s.startedAt) - dayKey(last) >= LLAMA.comebackDays * DAY_MS)
    awards.push({ kind: 'comeback', amount: LLAMA.comeback });

  const streakBefore = dailyStreak(validBefore, addDays(s.startedAt, -1)).current;
  const streakAfter = dailyStreak([...validBefore, s], s.startedAt).current;
  if (streakAfter > streakBefore && DAILY_MILESTONES.includes(streakAfter))
    awards.push({ kind: 'dailyMilestone', amount: LLAMA.dailyMilestone });

  return awards;
}

export const LEVELS = [
  { level: 1, name: 'Chispa', from: 0, unlock: 'Brio básico', news: 'Brio te acompaña desde hoy.' },
  { level: 2, name: 'Fosforito', from: 500, unlock: 'Banda en la frente', news: 'Brio ahora entrena con banda en la frente.' },
  { level: 3, name: 'Fogata', from: 1500, unlock: 'Brio con mancuerna', news: 'Brio ahora levanta mancuerna contigo en cada sesión.' },
  { level: 4, name: 'Hoguera', from: 3500, unlock: 'Sombrero vueltiao dorado', news: 'Brio estrena sombrero vueltiao dorado.' },
  { level: 5, name: 'Volcán', from: 7000, unlock: 'Fondo de celebración propio', news: 'Tus celebraciones ahora tienen fondo propio.' },
  { level: 6, name: 'Sol', from: 12000, unlock: 'Aura y frases de entrenador', news: 'Brio brilla con aura y te habla como entrenador.' },
] as const;

export function levelFor(llama: number) {
  const idx = LEVELS.findLastIndex((l) => llama >= l.from);
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1] ?? null;
  return { ...current, next, toNext: next ? next.from - llama : 0 };
}

export const WEEK_MILESTONES = [4, 8, 12, 26, 52];

/** Best weekly streak ever, for the Constancia medal. */
export function bestWeeklyStreak(sessions: Session[], goal: number, now: number): number {
  const weeks = trainingDaysByWeek(sessions);
  if (!weeks.size) return 0;
  let best = 0;
  let run = 0;
  for (let w = Math.min(...weeks.keys()); w < weekStart(now); w = weekStart(addDays(w, 7))) {
    run = (weeks.get(w)?.size ?? 0) >= goal ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}
