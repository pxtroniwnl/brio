import type { Exercise } from '@/domain/types';

import library from '../exercises.es.json';

const exercises = library as Exercise[];
const byId = new Map(exercises.map((e) => [e.id, e]));

export const getExercise = (id: string): Exercise | undefined => byId.get(id);

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Accent-insensitive search over name, muscles and equipment. */
export function searchExercises(query: string, limit = 50): Exercise[] {
  const q = normalize(query.trim());
  if (!q) return exercises.slice(0, limit);
  return exercises
    .filter((e) =>
      normalize(`${e.name} ${e.target} ${e.bodyPart} ${e.equipment}`).includes(q),
    )
    .slice(0, limit);
}
