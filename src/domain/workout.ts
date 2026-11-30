import type { Session, SessionExercise, WorkoutSet } from './types';

/** PRD: a valid workout has at least this many checked sets. */
export const MIN_SETS_FOR_VALID_WORKOUT = 3;
export const DEFAULT_REST_SEC = 90;

const allSets = (s: Pick<Session, 'exercises'>): WorkoutSet[] =>
  s.exercises.flatMap((e) => e.sets);

export const doneSets = (s: Pick<Session, 'exercises'>): WorkoutSet[] =>
  allSets(s).filter((set) => set.doneAt !== null);

export const isValidWorkout = (s: Pick<Session, 'exercises' | 'endedAt'>): boolean =>
  s.endedAt !== null && doneSets(s).length >= MIN_SETS_FOR_VALID_WORKOUT;

/** Total kg lifted (weight × reps) over checked sets. */
export const sessionVolume = (s: Pick<Session, 'exercises'>): number =>
  doneSets(s).reduce((sum, set) => sum + set.weightKg * set.reps, 0);

/** Epley estimate; only 1–12 reps, since the formula overshoots above that. */
export function epley1RM(weightKg: number, reps: number): number | null {
  if (reps < 1 || reps > 12 || weightKg <= 0) return null;
  return weightKg * (1 + reps / 30);
}

/**
 * Exercises of a past session as a fresh plan: same weights and reps, all unchecked.
 * Unchecked sets of the past session are kept too, so the plan matches what was planned.
 */
export const repeatPlan = (last: Pick<Session, 'exercises'>): SessionExercise[] =>
  last.exercises.map((e) => ({
    exerciseId: e.exerciseId,
    restSec: e.restSec,
    sets: e.sets.map((s) => ({ weightKg: s.weightKg, reps: s.reps, doneAt: null })),
  }));

/** "4 × 8 con 95 kg" style label of what was done last time, or null if nothing was done. */
export function lastTimeLabel(e: SessionExercise | undefined): string | null {
  const done = e?.sets.filter((s) => s.doneAt !== null) ?? [];
  if (done.length === 0) return null;
  const top = done.reduce((a, b) => (b.weightKg > a.weightKg ? b : a));
  const sameReps = done.every((s) => s.reps === done[0].reps);
  const reps = sameReps ? `${done.length} × ${done[0].reps}` : `${done.length} series`;
  return `${reps} con ${formatKg(top.weightKg)}`;
}

const KG_PER_LB = 0.45359237;
// shortcut: display unit is app-wide state set from the profile at startup; pass it explicitly if a screen ever needs both.
let displayUnit: 'kg' | 'lb' = 'kg';
export const setDisplayUnit = (u: 'kg' | 'lb') => {
  displayUnit = u;
};

/** Weights are stored in kg; shown in the profile's unit. */
export const formatKg = (kg: number): string => {
  const v = displayUnit === 'lb' ? Math.round((kg / KG_PER_LB) * 10) / 10 : kg;
  return `${Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')} ${displayUnit}`;
};

/** Kg → number in the display unit (one decimal in lb). */
export const kgToDisplay = (kg: number): number => (displayUnit === 'lb' ? Math.round((kg / KG_PER_LB) * 10) / 10 : kg);

/** Number typed in the display unit → kg. */
export const displayToKg = (v: number): number => (displayUnit === 'lb' ? Math.round(v * KG_PER_LB * 100) / 100 : v);

export const getDisplayUnit = () => displayUnit;

/** "8,9 t" above one tonne, otherwise "450 kg". */
export const formatVolume = (kg: number): string =>
  kg >= 1000 ? `${(kg / 1000).toFixed(1).replace('.', ',')} t` : formatKg(Math.round(kg));

export interface SessionSummary {
  durationMin: number;
  sets: number;
  volumeKg: number;
  valid: boolean;
  /** Differences against the previous session with the same name, if any. */
  vsPrevious: {
    volumeKg: number;
    durationMin: number;
    /** Top checked weight change, for exercises done both times. */
    exercises: { exerciseId: string; deltaKg: number }[];
  } | null;
}

const topWeight = (e: SessionExercise): number | null => {
  const done = e.sets.filter((s) => s.doneAt !== null);
  return done.length ? Math.max(...done.map((s) => s.weightKg)) : null;
};

export function summarize(s: Session, previous: Session | null): SessionSummary {
  const minutes = (x: Session) => Math.round(((x.endedAt ?? x.startedAt) - x.startedAt) / 60000);
  return {
    durationMin: minutes(s),
    sets: doneSets(s).length,
    volumeKg: sessionVolume(s),
    valid: isValidWorkout(s),
    vsPrevious: previous
      ? {
          volumeKg: sessionVolume(s) - sessionVolume(previous),
          durationMin: minutes(s) - minutes(previous),
          exercises: s.exercises.flatMap((e) => {
            const before = previous.exercises.find((p) => p.exerciseId === e.exerciseId);
            const now = topWeight(e);
            const then = before ? topWeight(before) : null;
            return now !== null && then !== null ? [{ exerciseId: e.exerciseId, deltaKg: now - then }] : [];
          }),
        }
      : null,
  };
}
