import type { Session } from './types';
import { isValidWorkout } from './workout';

/** Monday 00:00 of the week containing `t`, in phone time. */
export function weekStart(t: number): number {
  const d = new Date(t);
  const mondayIndex = (d.getDay() + 6) % 7; // JS: 0 = Sunday
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - mondayIndex).getTime();
}

/** 0 = Monday … 6 = Sunday. */
export const weekdayIndex = (t: number): number => (new Date(t).getDay() + 6) % 7;

/**
 * Weekdays (0 = Monday) with at least one valid workout in the week of `now`.
 * Two workouts on the same day count once.
 */
export function trainedDaysThisWeek(sessions: Session[], now: number): Set<number> {
  const start = weekStart(now);
  const end = new Date(start).setDate(new Date(start).getDate() + 7);
  const days = new Set<number>();
  for (const s of sessions) {
    if (s.startedAt >= start && s.startedAt < end && isValidWorkout(s)) {
      days.add(weekdayIndex(s.startedAt));
    }
  }
  return days;
}

const WEEKDAY_NAMES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const weekdayName = (t: number): string => WEEKDAY_NAMES[weekdayIndex(t)];
