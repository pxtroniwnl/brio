import type { Session } from './types';
import { epley1RM } from './workout';

/** PRD "Medallas": bronze / silver / gold thresholds per family. */
export const MEDAL_FAMILIES = [
  { id: 'constancia', name: 'Constancia', tiers: [4, 12, 52], label: (v: number) => `${v} sem` },
  { id: 'fuerza', name: 'Fuerza', tiers: [0.75, 1, 1.5], label: (v: number) => `${String(v).replace('.', ',')}× peso` },
  { id: 'explorador', name: 'Explorador', tiers: [10, 25, 50], label: (v: number) => `${v} ejercicios` },
  { id: 'equilibrio', name: 'Equilibrio', tiers: [5, 10, 15], label: (v: number) => `${v} músculos` },
  { id: 'volumen', name: 'Volumen', tiers: [10, 100, 500], label: (v: number) => `${v} t` },
] as const;
export type MedalFamily = (typeof MEDAL_FAMILIES)[number]['id'];

/** Squat, deadlift, bench (dataset ids) for the Fuerza family. */
const BIG_THREE = ['0043', '0032', '0025'];

export interface MedalInputs {
  /** Best weekly streak ever (weeks in a row that met the goal). */
  bestWeeklyStreak: number;
  sessions: Session[];
  bodyWeightKg: number;
  /** Muscles at Intermediate or above on the strength map. */
  musclesIntermediatePlus: number;
}

export function medalValues({ bestWeeklyStreak, sessions, bodyWeightKg, musclesIntermediatePlus }: MedalInputs): Record<MedalFamily, number> {
  const done = sessions.filter((s) => s.endedAt !== null).flatMap((s) => s.exercises.map((e) => ({ id: e.exerciseId, sets: e.sets.filter((x) => x.doneAt !== null) })));
  const best = Math.max(0, ...done.filter((e) => BIG_THREE.includes(e.id)).flatMap((e) => e.sets.map((x) => epley1RM(x.weightKg, x.reps) ?? 0)));
  return {
    constancia: bestWeeklyStreak,
    fuerza: bodyWeightKg > 0 ? best / bodyWeightKg : 0,
    explorador: new Set(done.filter((e) => e.sets.length).map((e) => e.id)).size,
    equilibrio: musclesIntermediatePlus,
    volumen: done.reduce((t, e) => t + e.sets.reduce((v, x) => v + x.weightKg * x.reps, 0), 0) / 1000,
  };
}

/** Tiers reached: 0 none, 1 bronze, 2 silver, 3 gold. */
export const tierReached = (value: number, tiers: readonly number[]) => tiers.filter((t) => value >= t).length;
