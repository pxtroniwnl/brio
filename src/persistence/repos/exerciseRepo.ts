import { like } from 'drizzle-orm';

import type { Exercise } from '@/domain/types';

import { db } from '../db/client';
import { customExercise } from '../db/schema';
import { parseMedia } from '@/domain/mediaMatch';

import media from '../exercise-media.json';
import library from '../exercises.es.json';
import { THUMBS } from '../exerciseThumbs';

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

const RAW = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';
const mediaById = media as Record<string, string>;

export interface ExerciseMedia {
  /** Bundled square thumbnail (works offline). */
  thumb: number;
  /** Start and end photos, loaded from the network and cached. */
  frames: [string, string];
  /** True when the photo shows the same movement with other equipment. */
  approximate: boolean;
}

/** Public-domain photos from yuhonas/free-exercise-db (Unlicense), or null when none matched. */
export function getExerciseMedia(id: string): ExerciseMedia | null {
  const value = mediaById[id];
  if (!value) return null;
  const { folder, approximate } = parseMedia(value);
  const thumb = THUMBS[folder];
  return thumb ? { thumb, frames: [`${RAW}/${folder}/0.jpg`, `${RAW}/${folder}/1.jpg`], approximate } : null;
}
