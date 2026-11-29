import type { Session } from './types';
import { epley1RM, formatKg } from './workout';

const WEEK_MS = 7 * 24 * 3600 * 1000;

export interface ExercisePoint {
  t: number;
  /** Best estimated 1RM of the session. */
  e1rm: number;
}

interface Entry {
  t: number;
  sets: { weightKg: number; reps: number }[];
}

/** Checked sets of one exercise per finished session, oldest first. */
export function entriesOf(sessions: Session[], exerciseId: string): Entry[] {
  return sessions
    .filter((s) => s.endedAt !== null)
    .flatMap((s) => {
      const sets = s.exercises
        .filter((e) => e.exerciseId === exerciseId)
        .flatMap((e) => e.sets.filter((x) => x.doneAt !== null).map(({ weightKg, reps }) => ({ weightKg, reps })));
      return sets.length ? [{ t: s.startedAt, sets }] : [];
    })
    .sort((a, b) => a.t - b.t);
}

const best1RM = (e: Entry) => Math.max(0, ...e.sets.map((s) => epley1RM(s.weightKg, s.reps) ?? 0));

export const e1rmSeries = (sessions: Session[], exerciseId: string, from = 0): ExercisePoint[] =>
  entriesOf(sessions, exerciseId)
    .filter((e) => e.t >= from)
    .map((e) => ({ t: e.t, e1rm: best1RM(e) }))
    .filter((p) => p.e1rm > 0);

/** Heaviest checked set (more reps wins a tie), "100 kg × 5". */
export function bestMark(sessions: Session[], exerciseId: string) {
  let best: { weightKg: number; reps: number; t: number } | null = null;
  for (const e of entriesOf(sessions, exerciseId))
    for (const s of e.sets)
      if (!best || s.weightKg > best.weightKg || (s.weightKg === best.weightKg && s.reps > best.reps)) best = { ...s, t: e.t };
  return best;
}

export type Trend = 'subiendo' | 'estancado' | 'bajando' | 'pocosDatos';

export const TREND_LABEL: Record<Trend, string> = {
  subiendo: 'Subiendo',
  estancado: 'Estancado',
  bajando: 'Bajando',
  pocosDatos: 'Pocos datos',
};

/** PRD "Tendencia": best e1RM of the last 3 weeks vs the 3 before, ±2.5 %. */
export function trend(sessions: Session[], exerciseId: string, now: number): Trend {
  const entries = entriesOf(sessions, exerciseId);
  const recent = entries.filter((e) => e.t > now - 3 * WEEK_MS && e.t <= now);
  const before = entries.filter((e) => e.t > now - 6 * WEEK_MS && e.t <= now - 3 * WEEK_MS);
  if (recent.length < 2 || before.length < 2) return 'pocosDatos';
  const a = Math.max(...recent.map(best1RM));
  const b = Math.max(...before.map(best1RM));
  if (b <= 0) return 'pocosDatos';
  const change = (a - b) / b;
  return change > 0.025 ? 'subiendo' : change < -0.025 ? 'bajando' : 'estancado';
}

/** Weeks since the best e1RM last improved, for "lleva 3 semanas igual". */
export function weeksWithoutImproving(sessions: Session[], exerciseId: string, now: number): number {
  let best = 0;
  let bestAt = 0;
  for (const p of e1rmSeries(sessions, exerciseId))
    if (p.e1rm > best * 1.0001) {
      best = p.e1rm;
      bestAt = p.t;
    }
  return bestAt ? Math.floor((now - bestAt) / WEEK_MS) : 0;
}

/** Brio's next-time suggestion from the last top set and the trend. */
export function nextSuggestion(sessions: Session[], exerciseId: string, now: number): string | null {
  const entries = entriesOf(sessions, exerciseId);
  const last = entries[entries.length - 1];
  if (!last) return null;
  const top = last.sets.reduce((a, b) => (b.weightKg > a.weightKg ? b : a));
  switch (trend(sessions, exerciseId, now)) {
    case 'estancado':
      return `prueba ${formatKg(Math.max(0, top.weightKg - 2.5))} y sube a ${top.reps + 2} reps`;
    case 'bajando':
      return `baja a ${formatKg(Math.max(0, top.weightKg - 2.5))} y cuida la técnica`;
    default:
      return `prueba con ${formatKg(top.weightKg + 2.5)}`;
  }
}

/** Exercises done in `sessions`, most frequent first. */
export function exercisesDone(sessions: Session[]): string[] {
  const count = new Map<string, number>();
  for (const s of sessions) for (const e of s.exercises) if (e.sets.some((x) => x.doneAt !== null)) count.set(e.exerciseId, (count.get(e.exerciseId) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
