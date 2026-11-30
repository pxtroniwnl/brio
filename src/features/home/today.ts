import { MEDIA_ALIASES } from '@/domain/mediaMatch';
import { PHRASES } from '@/domain/phrases';
import type { Routine } from '@/domain/types';
import { getExerciseMedia } from '@/persistence/repos/exerciseRepo';

const DAY = 24 * 3600 * 1000;
const dayNumber = (now: number) => Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / DAY);

/** "Buenos días" / "Buenas tardes" / "Buenas noches" by phone time. */
export function greetingFor(now: number): string {
  const h = new Date(now).getHours();
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
}

export interface Situation {
  daysSinceLast: number | null;
  weekMet: boolean;
  trainedToday: boolean;
  plannedToday: Routine | null;
}

/** Brio's line for Home: stable for the whole day, chosen by situation (comeback, goal met, plan…). */
export function phraseOfDay(s: Situation, now: number): string {
  const pick = (list: readonly string[]) => list[dayNumber(now) % list.length];
  if (s.daysSinceLast !== null && s.daysSinceLast >= 14) return pick(PHRASES.comeback);
  if (s.trainedToday) return pick(PHRASES.sessionEnd);
  if (s.weekMet) return pick(PHRASES.weeklyGoal);
  if (s.plannedToday) return `Hoy toca ${s.plannedToday.name}. ¿Vamos?`;
  return pick(PHRASES.daily);
}

/** One exercise with photos to learn today: from today's routine, else a common lift. Changes daily. */
export function exerciseOfDay(routine: Routine | null, now: number): string {
  const fromRoutine = (routine?.exercises ?? []).map((e) => e.exerciseId).filter((id) => getExerciseMedia(id));
  const pool = fromRoutine.length ? fromRoutine : Object.keys(MEDIA_ALIASES);
  return pool[dayNumber(now) % pool.length];
}
