import type { RoutineExercise } from '@/domain/types';
import { listRoutines, saveRoutine } from '@/persistence/repos/routineRepo';

/** Dataset ids used by the starter templates. */
const X = {
  squat: '0043', bench: '0025', deadlift: '0032', rdl: '0085', ohp: '0091', row: '0027', pulldown: '0198',
  cableRow: '0180', legPress: '0739', legExt: '0585', legCurl: '0599', lunge: '0336', incline: '0047',
  dbBench: '0289', dbShoulder: '0405', lateral: '0334', curl: '0031', dbCurl: '0294', pushdown: '0201',
  skull: '0061', calf: '1372', crunch: '0274',
};

const ex = (exerciseId: string, sets: number, reps: number, restSec = 90): RoutineExercise => ({ exerciseId, sets, reps, weightKg: 0, restSec });

export interface Template {
  id: string;
  name: string;
  level: 'Principiante' | 'Intermedio';
  days: number;
  routines: { name: string; days: number[]; exercises: RoutineExercise[] }[];
}

/** Starter plans offered in "Plantillas para empezar" (weights start at 0 and are set in the first session). */
export const TEMPLATES: Template[] = [
  {
    id: 'fullbody-2',
    name: 'Full body',
    level: 'Principiante',
    days: 2,
    routines: [
      { name: 'Full body A', days: [0], exercises: [ex(X.squat, 3, 8, 120), ex(X.bench, 3, 8, 120), ex(X.row, 3, 10), ex(X.crunch, 3, 15, 60)] },
      { name: 'Full body B', days: [3], exercises: [ex(X.deadlift, 3, 5, 150), ex(X.ohp, 3, 8, 120), ex(X.pulldown, 3, 10), ex(X.lunge, 3, 10)] },
    ],
  },
  {
    id: 'fullbody-3',
    name: 'Full body',
    level: 'Principiante',
    days: 3,
    routines: [
      { name: 'Full body A', days: [0], exercises: [ex(X.squat, 3, 8, 120), ex(X.bench, 3, 8, 120), ex(X.row, 3, 10), ex(X.crunch, 3, 15, 60)] },
      { name: 'Full body B', days: [2], exercises: [ex(X.deadlift, 3, 5, 150), ex(X.ohp, 3, 8, 120), ex(X.pulldown, 3, 10), ex(X.lunge, 3, 10)] },
      { name: 'Full body C', days: [4], exercises: [ex(X.legPress, 3, 10), ex(X.dbBench, 3, 10), ex(X.cableRow, 3, 10), ex(X.dbCurl, 3, 12, 60)] },
    ],
  },
  {
    id: 'torso-pierna-4',
    name: 'Torso y pierna',
    level: 'Intermedio',
    days: 4,
    routines: [
      { name: 'Torso A', days: [0], exercises: [ex(X.bench, 4, 6, 150), ex(X.row, 4, 8, 120), ex(X.ohp, 3, 8, 120), ex(X.pulldown, 3, 10), ex(X.curl, 3, 10, 60), ex(X.pushdown, 3, 12, 60)] },
      { name: 'Pierna A', days: [1], exercises: [ex(X.squat, 4, 8, 150), ex(X.legPress, 3, 12), ex(X.rdl, 3, 10, 120), ex(X.legExt, 3, 12, 60), ex(X.legCurl, 3, 12, 60), ex(X.calf, 4, 15, 60)] },
      { name: 'Torso B', days: [3], exercises: [ex(X.incline, 4, 8, 120), ex(X.cableRow, 4, 10), ex(X.dbShoulder, 3, 10), ex(X.lateral, 3, 15, 60), ex(X.dbCurl, 3, 12, 60), ex(X.skull, 3, 10, 60), ex(X.crunch, 3, 15, 60)] },
      { name: 'Pierna B', days: [4], exercises: [ex(X.deadlift, 4, 5, 180), ex(X.lunge, 3, 10), ex(X.legPress, 3, 12), ex(X.legCurl, 3, 12, 60), ex(X.calf, 4, 15, 60)] },
    ],
  },
  {
    id: 'ppl-5',
    name: 'Empuje, jalón, pierna',
    level: 'Intermedio',
    days: 5,
    routines: [
      { name: 'Empuje', days: [0, 3], exercises: [ex(X.bench, 4, 8, 120), ex(X.ohp, 3, 8, 120), ex(X.incline, 3, 10), ex(X.lateral, 3, 15, 60), ex(X.pushdown, 3, 12, 60)] },
      { name: 'Jalón', days: [1, 4], exercises: [ex(X.deadlift, 3, 5, 180), ex(X.pulldown, 3, 10), ex(X.cableRow, 3, 10), ex(X.curl, 3, 10, 60)] },
      { name: 'Pierna', days: [2], exercises: [ex(X.squat, 4, 8, 150), ex(X.rdl, 3, 10, 120), ex(X.legPress, 3, 12), ex(X.legCurl, 3, 12, 60), ex(X.calf, 4, 15, 60)] },
    ],
  },
  {
    id: 'ppl-6',
    name: 'Empuje, jalón, pierna',
    level: 'Intermedio',
    days: 6,
    routines: [
      { name: 'Empuje', days: [0, 3], exercises: [ex(X.bench, 4, 8, 120), ex(X.ohp, 3, 8, 120), ex(X.incline, 3, 10), ex(X.lateral, 3, 15, 60), ex(X.pushdown, 3, 12, 60)] },
      { name: 'Jalón', days: [1, 4], exercises: [ex(X.deadlift, 3, 5, 180), ex(X.pulldown, 3, 10), ex(X.cableRow, 3, 10), ex(X.curl, 3, 10, 60)] },
      { name: 'Pierna', days: [2, 5], exercises: [ex(X.squat, 4, 8, 150), ex(X.rdl, 3, 10, 120), ex(X.legPress, 3, 12), ex(X.legCurl, 3, 12, 60), ex(X.calf, 4, 15, 60)] },
    ],
  },
];

/** Creates the template's routines, skipping names that already exist; returns how many were added. */
export function applyTemplate(t: Template): number {
  const existing = new Set(listRoutines().map((r) => r.name.toLowerCase()));
  const fresh = t.routines.filter((r) => !existing.has(r.name.toLowerCase()));
  for (const r of fresh) saveRoutine({ id: null, ...r });
  return fresh.length;
}
