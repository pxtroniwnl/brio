import { normalizeName, parseWorkoutsCsv } from '@/domain/csvImport';
import { exerciseStrength, muscleStrength } from '@/domain/strength';
import type { Exercise, Session } from '@/domain/types';
import library from '@/persistence/exercises.es.json';
import { createExercise, searchExercises } from '@/persistence/repos/exerciseRepo';
import { getProfile } from '@/persistence/repos/profileRepo';
import { setKv } from '@/persistence/repos/rewardsRepo';
import { getFinishedSessionsSince, saveImportedSession } from '@/persistence/repos/sessionRepo';

/** Hevy/Strong names that differ from the dataset (normalized "equipment base" form → dataset id). */
const ALIASES: Record<string, string> = {
  'barbell squat': '0043', 'barbell bench press': '0025', 'barbell deadlift': '0032', 'barbell overhead press': '0091',
  'barbell front squat': '0042', 'barbell romanian deadlift': '0085', 'barbell incline bench press': '0047',
  'dumbbell bench press': '0289', 'dumbbell shoulder press': '0405', 'dumbbell seated shoulder press': '0405',
  'barbell bent over row': '0027', 'cable lat pulldown': '0198', 'lat pulldown': '0198', 'cable seated cable row': '0180',
  'seated cable row': '0180', 'cable seated row': '0180', 'leg press': '0739', 'machine leg press': '0739',
  'machine leg extension': '0585', 'leg extension': '0585', 'machine seated leg curl': '0599', 'seated leg curl': '0599',
  'dumbbell lunge': '0336', 'barbell bicep curl': '0031', 'barbell biceps curl': '0031', 'dumbbell bicep curl': '0294',
  'dumbbell biceps curl': '0294', 'cable triceps pushdown': '0201', 'triceps pushdown': '0201', 'barbell skullcrusher': '0061',
  'dumbbell lateral raise': '0334', 'barbell shrug': '0095', 'dumbbell hammer curl': '0313',
};

const builtIn = library as Exercise[];
const byEn = new Map(builtIn.map((e) => [normalizeName(e.en ?? ''), e.id]));

/** "Squat (Barbell)" → "barbell squat". */
function canonical(name: string): string {
  const equip = name.match(/\(([^)]+)\)/)?.[1] ?? '';
  return normalizeName(`${equip} ${name}`);
}

function matchExercise(name: string): string | null {
  const c = canonical(name);
  return ALIASES[c] ?? byEn.get(c) ?? byEn.get(normalizeName(name)) ?? searchExercises(name, 'Todos', 1).find((e) => normalizeName(e.name) === normalizeName(name))?.id ?? null;
}

export interface ImportPreview {
  format: 'hevy' | 'strong';
  sessions: number;
  exercises: number;
  unmatched: string[];
  duplicates: number;
  run: () => void;
}

/** Parses a CSV and returns counts to confirm before saving (PRD story 13). */
export function previewCsvImport(text: string): ImportPreview {
  const { format, workouts } = parseWorkoutsCsv(text);
  const existing = getFinishedSessionsSince(0);
  const sig = (startedAt: number, names: string[]) => `${Math.floor(startedAt / 60000)}|${[...names].sort().join(',')}`;
  const existingSigs = new Set(existing.map((s) => sig(s.startedAt, s.exercises.map((e) => e.exerciseId))));
  const names = [...new Set(workouts.flatMap((w) => w.exercises.map((e) => e.name)))];
  const matched = new Map(names.map((n) => [n, matchExercise(n)]));
  const unmatched = names.filter((n) => !matched.get(n));
  const fresh = workouts.filter((w) => !existingSigs.has(sig(w.startedAt, w.exercises.map((e) => matched.get(e.name) ?? `?${e.name}`))));

  return {
    format,
    sessions: fresh.length,
    exercises: names.length,
    unmatched,
    duplicates: workouts.length - fresh.length,
    run: () => {
      for (const n of unmatched) matched.set(n, createExercise({ name: n, target: 'otro', secondary: [], bodyPart: 'otro', equipment: 'importado', steps: [] }));
      for (const w of fresh) {
        const s: Omit<Session, 'id'> = {
          name: w.name,
          startedAt: w.startedAt,
          endedAt: w.endedAt,
          exercises: w.exercises.map((e) => ({
            exerciseId: matched.get(e.name)!,
            restSec: 90,
            sets: e.sets.map((x) => ({ ...x, doneAt: w.startedAt })),
          })),
        };
        saveImportedSession(s);
      }
      // PRD: imported history counts for records and the map, but pays no llama — mark current muscle levels as paid.
      const p = getProfile();
      if (p) {
        const levels = muscleStrength(exerciseStrength(getFinishedSessionsSince(0), p.bodyWeightKg, p.sex, p.age), Date.now());
        setKv('muscleLevelsPaid', Object.fromEntries(levels.map((m) => [m.muscle, Math.max(1, m.level)])));
      }
      setKv('settledSessions', getFinishedSessionsSince(0).map((s) => s.id).slice(-200));
    },
  };
}
