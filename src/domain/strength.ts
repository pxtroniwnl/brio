import type { Session, Sex } from './types';
import { epley1RM } from './workout';

const WEEK_MS = 7 * 24 * 3600 * 1000;

/**
 * 1RM ÷ bodyweight thresholds [Intermediate, Advanced, Elite], from Strength Level
 * ("Entire Community" tables, https://strengthlevel.com/strength-standards/<slug>/kg, read 29 Nov 2026;
 * built from ~7 M community lifts; Intermediate = stronger than 50 % of lifters).
 * Below Intermediate the level is Principiante (PRD). Dumbbell standards are per dumbbell.
 * Pull-ups and dips are left out: Strength Level gives reps, not a bodyweight ratio.
 */
export const STANDARDS: Record<string, { slug: string; male: [number, number, number]; female: [number, number, number] }> = {
  '0043': { slug: 'squat', male: [1.75, 2.25, 2.75], female: [1.25, 1.75, 2.25] },
  '0042': { slug: 'front-squat', male: [1.25, 1.75, 2.25], female: [1.0, 1.25, 1.5] },
  '0032': { slug: 'deadlift', male: [2.0, 2.5, 3.25], female: [1.5, 2.0, 2.5] },
  '0085': { slug: 'romanian-deadlift', male: [1.5, 2.0, 2.75], female: [1.0, 1.5, 2.0] },
  '0025': { slug: 'bench-press', male: [1.25, 1.5, 2.0], female: [0.75, 1.1, 1.45] },
  '0047': { slug: 'incline-bench-press', male: [1.0, 1.5, 1.75], female: [0.65, 0.95, 1.25] },
  '0289': { slug: 'dumbbell-bench-press', male: [0.5, 0.7, 0.9], female: [0.3, 0.45, 0.6] },
  // shortcut: seated barbell press scored with the standing shoulder-press table; the dataset has no standing barbell press.
  '0091': { slug: 'shoulder-press', male: [0.8, 1.05, 1.35], female: [0.5, 0.7, 0.95] },
  '0405': { slug: 'dumbbell-shoulder-press', male: [0.4, 0.55, 0.7], female: [0.25, 0.35, 0.45] },
  '0027': { slug: 'bent-over-row', male: [1.0, 1.5, 1.75], female: [0.7, 0.95, 1.25] },
  '0198': { slug: 'lat-pulldown', male: [1.0, 1.5, 1.75], female: [0.75, 0.95, 1.25] },
  '0180': { slug: 'seated-cable-row', male: [1.0, 1.5, 1.75], female: [0.75, 1.0, 1.3] },
  '0585': { slug: 'leg-extension', male: [1.25, 1.75, 2.5], female: [1.0, 1.25, 1.75] },
  '0599': { slug: 'seated-leg-curl', male: [1.0, 1.5, 2.0], female: [0.75, 1.05, 1.4] },
  '0336': { slug: 'dumbbell-lunge', male: [0.4, 0.6, 0.8], female: [0.3, 0.45, 0.65] },
  '0031': { slug: 'barbell-curl', male: [0.6, 0.8, 1.05], female: [0.4, 0.55, 0.75] },
  '0294': { slug: 'dumbbell-curl', male: [0.3, 0.4, 0.55], female: [0.2, 0.3, 0.4] },
  '0201': { slug: 'tricep-pushdown', male: [0.7, 1.05, 1.4], female: [0.45, 0.7, 0.95] },
  '0061': { slug: 'lying-tricep-extension', male: [0.55, 0.75, 1.0], female: [0.3, 0.5, 0.65] },
  '0334': { slug: 'dumbbell-lateral-raise', male: [0.2, 0.3, 0.45], female: [0.15, 0.2, 0.3] },
  '0095': { slug: 'barbell-shrug', male: [1.5, 2.25, 3.0], female: [1.0, 1.5, 2.25] },
  '0739': { slug: 'sled-leg-press', male: [2.75, 4.0, 5.25], female: [2.25, 3.25, 4.5] },
};

export const MUSCLES = {
  hombros: 'Hombros',
  pecho: 'Pecho',
  biceps: 'Bíceps',
  antebrazos: 'Antebrazos',
  abdomen: 'Abdomen',
  oblicuos: 'Oblicuos',
  cuadriceps: 'Cuádriceps',
  pantorrillas: 'Pantorrillas',
  trapecios: 'Trapecios',
  espalda: 'Espalda',
  triceps: 'Tríceps',
  lumbares: 'Lumbares',
  gluteos: 'Glúteos',
  isquios: 'Isquiotibiales',
} as const;
export type Muscle = keyof typeof MUSCLES;

/** Muscles each standard exercise counts for: primary full points, secondary half (PRD formula). */
export const EXERCISE_MUSCLES: Record<string, { primary: Muscle[]; secondary: Muscle[] }> = {
  '0043': { primary: ['cuadriceps', 'gluteos'], secondary: ['isquios', 'lumbares'] },
  '0042': { primary: ['cuadriceps'], secondary: ['gluteos', 'abdomen'] },
  '0032': { primary: ['gluteos', 'isquios', 'lumbares'], secondary: ['espalda', 'trapecios', 'antebrazos', 'cuadriceps'] },
  '0085': { primary: ['isquios', 'gluteos'], secondary: ['lumbares'] },
  '0025': { primary: ['pecho'], secondary: ['triceps', 'hombros'] },
  '0047': { primary: ['pecho', 'hombros'], secondary: ['triceps'] },
  '0289': { primary: ['pecho'], secondary: ['triceps', 'hombros'] },
  '0091': { primary: ['hombros'], secondary: ['triceps', 'trapecios'] },
  '0405': { primary: ['hombros'], secondary: ['triceps'] },
  '0027': { primary: ['espalda'], secondary: ['biceps', 'lumbares', 'antebrazos'] },
  '0198': { primary: ['espalda'], secondary: ['biceps'] },
  '0180': { primary: ['espalda'], secondary: ['biceps', 'trapecios'] },
  '0585': { primary: ['cuadriceps'], secondary: [] },
  '0599': { primary: ['isquios'], secondary: [] },
  '0336': { primary: ['cuadriceps', 'gluteos'], secondary: ['isquios'] },
  '0031': { primary: ['biceps'], secondary: ['antebrazos'] },
  '0294': { primary: ['biceps'], secondary: ['antebrazos'] },
  '0201': { primary: ['triceps'], secondary: [] },
  '0061': { primary: ['triceps'], secondary: [] },
  '0334': { primary: ['hombros'], secondary: [] },
  '0095': { primary: ['trapecios'], secondary: ['antebrazos'] },
  '0739': { primary: ['cuadriceps', 'gluteos'], secondary: ['isquios'] },
};

export type Level = 0 | 1 | 2 | 3 | 4; // 0 = sin datos
export const LEVEL_NAME = ['Sin datos', 'Principiante', 'Intermedio', 'Avanzado', 'Élite'] as const;

/** PRD [S]: 1.0 from 18 to 39, 1 % more per year from 40. */
export const ageFactor = (age: number) => (age >= 40 ? 1 + 0.01 * (age - 39) : 1);

export function thresholds(exerciseId: string, sex: Sex): [number, number, number] | null {
  const s = STANDARDS[exerciseId];
  if (!s) return null;
  // shortcut: "Prefiero no decir" uses the midpoint of both tables.
  if (sex === 'unspecified') return s.male.map((m, i) => (m + s.female[i]) / 2) as [number, number, number];
  return s[sex];
}

/** 1–4 with fractions by closeness to the next threshold (PRD "Puntos"). */
export function points(ratio: number, [int, adv, eli]: [number, number, number]): number {
  if (ratio >= eli) return 4;
  if (ratio >= adv) return 3 + (ratio - adv) / (eli - adv);
  if (ratio >= int) return 2 + (ratio - int) / (adv - int);
  return 1 + Math.max(0, ratio) / int;
}

export interface ExerciseStrength {
  exerciseId: string;
  e1rm: number;
  ratio: number;
  points: number;
  lastAt: number;
}

export interface MuscleStrength {
  muscle: Muscle;
  level: Level;
  points: number;
  /** PRD: 4+ weeks without training it; keeps its last level, drawn at 40 %. */
  dimmed: boolean;
  /** Exercise that sets the level, and its weight (1 or 0.5). */
  best: { exerciseId: string; weight: number; ratio: number; e1rm: number } | null;
}

/**
 * Strength per standard exercise: best Epley 1RM (1–12 reps) of the 6 weeks before the
 * exercise was last done (so a paused muscle keeps its last level), divided by bodyweight,
 * adjusted by age.
 */
export function exerciseStrength(sessions: Session[], bodyWeightKg: number, sex: Sex, age: number): ExerciseStrength[] {
  if (bodyWeightKg <= 0) return [];
  const out: ExerciseStrength[] = [];
  for (const id of Object.keys(STANDARDS)) {
    const sets = sessions
      .filter((s) => s.endedAt !== null)
      .flatMap((s) => s.exercises.filter((e) => e.exerciseId === id).flatMap((e) => e.sets.filter((x) => x.doneAt !== null).map((x) => ({ ...x, t: s.startedAt }))));
    if (!sets.length) continue;
    const lastAt = Math.max(...sets.map((x) => x.t));
    const e1rm = Math.max(0, ...sets.filter((x) => x.t > lastAt - 6 * WEEK_MS).map((x) => epley1RM(x.weightKg, x.reps) ?? 0));
    if (e1rm <= 0) continue;
    const ratio = (e1rm / bodyWeightKg) * ageFactor(age);
    out.push({ exerciseId: id, e1rm, ratio, lastAt, points: points(ratio, thresholds(id, sex)!) });
  }
  return out;
}

export function muscleStrength(exercises: ExerciseStrength[], now: number): MuscleStrength[] {
  return (Object.keys(MUSCLES) as Muscle[]).map((muscle) => {
    let best: MuscleStrength['best'] = null;
    let bestPoints = 0;
    let lastAt = 0;
    for (const e of exercises) {
      const map = EXERCISE_MUSCLES[e.exerciseId];
      const weight = map.primary.includes(muscle) ? 1 : map.secondary.includes(muscle) ? 0.5 : 0;
      if (!weight) continue;
      lastAt = Math.max(lastAt, e.lastAt);
      if (weight * e.points > bestPoints) {
        bestPoints = weight * e.points;
        best = { exerciseId: e.exerciseId, weight, ratio: e.ratio, e1rm: e.e1rm };
      }
    }
    return {
      muscle,
      points: bestPoints,
      level: (best ? Math.max(1, Math.floor(bestPoints)) : 0) as Level,
      dimmed: best !== null && now - lastAt >= 4 * WEEK_MS,
      best,
    };
  });
}

/** "25 a 34 años" style bracket for the map caption. */
export function ageBracket(age: number): string {
  const brackets = [[14, 17], [18, 24], [25, 34], [35, 44], [45, 54], [55, 64], [65, 120]];
  const [a, b] = brackets.find(([lo, hi]) => age >= lo && age <= hi) ?? [age, age];
  return b >= 120 ? `${a} años o más` : `${a} a ${b} años`;
}

/** Library target muscle (Spanish, from the dataset) → strength-map muscle, for previews. */
const TARGET_TO_MUSCLE: Record<string, Muscle> = {
  glúteos: 'gluteos',
  abductores: 'gluteos',
  cuádriceps: 'cuadriceps',
  aductores: 'cuadriceps',
  pectorales: 'pecho',
  'serrato anterior': 'pecho',
  dorsales: 'espalda',
  'espalda alta': 'espalda',
  deltoides: 'hombros',
  bíceps: 'biceps',
  tríceps: 'triceps',
  isquiotibiales: 'isquios',
  pantorrillas: 'pantorrillas',
  abdominales: 'abdomen',
  antebrazos: 'antebrazos',
  trapecios: 'trapecios',
  'elevador de la escápula': 'trapecios',
  'espalda baja': 'lumbares',
};
export const muscleForTarget = (target: string): Muscle | null => TARGET_TO_MUSCLE[target] ?? null;
