import { like } from 'drizzle-orm';

import type { Exercise } from '@/domain/types';

import { db } from '../db/client';
import { customExercise } from '../db/schema';
import library from '../exercises.es.json';

const builtIn = library as Exercise[];
const byId = new Map(builtIn.map((e) => [e.id, e]));

const customs = (): Exercise[] => db().select().from(customExercise).all();

export const getExercise = (id: string): Exercise | undefined =>
  byId.get(id) ?? (id.startsWith('c:') ? customs().find((e) => e.id === id) : undefined);

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Filter chips of the "Agregar ejercicio" screen → dataset body parts. */
export const CATEGORIES: Record<string, string[] | null> = {
  Todos: null,
  Pierna: ['piernas', 'pantorrillas'],
  Pecho: ['pecho'],
  Espalda: ['espalda'],
  Hombro: ['hombros', 'cuello'],
  Brazo: ['brazos', 'antebrazos'],
  Core: ['abdomen'],
  Cardio: ['cardio'],
};

/** Accent-insensitive search over name, muscles and equipment; custom exercises first. */
export function searchExercises(query: string, category = 'Todos', limit = 60): Exercise[] {
  const q = normalize(query.trim());
  const parts = CATEGORIES[category] ?? null;
  return [...customs(), ...builtIn]
    .filter((e) => !parts || parts.includes(e.bodyPart))
    .filter((e) => !q || normalize(`${e.name} ${e.target} ${e.bodyPart} ${e.equipment}`).includes(q))
    .slice(0, limit);
}

export function createExercise(e: Omit<Exercise, 'id'>): string {
  const n = db().select().from(customExercise).where(like(customExercise.id, 'c:%')).all().length + 1;
  const id = `c:${n}`;
  db().insert(customExercise).values({ ...e, id }).run();
  return id;
}

/** Every exercise id → name, for screens that list many sessions. */
export const exerciseName = (id: string): string => getExercise(id)?.name ?? 'Ejercicio';
