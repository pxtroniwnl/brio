import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { dailyStreak, findRecords, weeklyStreak } from '@/domain/rewards';
import type { Profile, Routine, Session } from '@/domain/types';
import { trainedDaysThisWeek, weekdayIndex, weekStart } from '@/domain/week';
import { isValidWorkout, sessionVolume } from '@/domain/workout';
import { getProfile } from '@/persistence/repos/profileRepo';

import { exerciseOfDay, phraseOfDay } from './today';
import { totalLlama } from '@/persistence/repos/rewardsRepo';
import { listRoutines } from '@/persistence/repos/routineRepo';
import { getActiveSession, getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';

export interface HomeData {
  now: number;
  profile: Profile | null;
  active: Session | null;
  last: Session | null;
  /** What "Entrenamiento de hoy" offers: a routine planned for today, else the last session. */
  today: { kind: 'routine'; routine: Routine } | { kind: 'repeat'; session: Session } | null;
  routines: Routine[];
  trainedDays: Set<number>;
  streak: number;
  weekVolumeKg: number;
  prevWeekVolumeKg: number;
  lastRecord: { exerciseId: string; weightKg: number; reps: number; deltaKg: number } | null;
  daysSinceLast: number | null;
  llama: number;
  dailyStreak: number;
  /** Routine planned for today's weekday, if any. */
  plannedToday: Routine | null;
  phrase: string;
  exerciseOfDay: string;
}

const DAY = 24 * 3600 * 1000;

function load(now = Date.now()): HomeData {
  const profile = getProfile();
  const sessions = getFinishedSessionsSince(0).sort((a, b) => a.startedAt - b.startedAt);
  const last = sessions[sessions.length - 1] ?? null;
  const routines = listRoutines();
  const thisWeek = weekStart(now);
  const prevWeek = weekStart(thisWeek - DAY);
  const volume = (from: number, to: number) =>
    sessions.filter((s) => s.startedAt >= from && s.startedAt < to).reduce((v, s) => v + sessionVolume(s), 0);
  // Only a valid workout (3+ checked sets) completes today, as for the week and streaks.
  const trainedToday = sessions.some((s) => isValidWorkout(s) && new Date(s.startedAt).toDateString() === new Date(now).toDateString());
  const planned = routines.find((r) => r.days.includes(weekdayIndex(now)) && !(trainedToday && last?.routineId === r.id));

  let lastRecord: HomeData['lastRecord'] = null;
  for (let i = sessions.length - 1; i >= Math.max(0, sessions.length - 15) && !lastRecord; i--) {
    const hits = findRecords(sessions.slice(0, i), sessions[i]);
    const hit = hits[hits.length - 1];
    if (hit) {
      const before = Math.max(0, ...sessions.slice(0, i).flatMap((s) => s.exercises.filter((e) => e.exerciseId === hit.exerciseId).flatMap((e) => e.sets.filter((x) => x.doneAt !== null).map((x) => x.weightKg))));
      lastRecord = { exerciseId: hit.exerciseId, weightKg: hit.weightKg, reps: hit.reps, deltaKg: hit.weightKg - before };
    }
  }

  return {
    now,
    profile,
    active: getActiveSession(),
    last,
    routines,
    // Planned routine first, then repeating the last workout, then the first saved routine.
    today: planned
      ? { kind: 'routine', routine: planned }
      : last
        ? { kind: 'repeat', session: last }
        : routines[0]
          ? { kind: 'routine', routine: routines[0] }
          : null,
    trainedDays: trainedDaysThisWeek(sessions, now),
    streak: weeklyStreak(sessions, profile?.weeklyGoal ?? 3, now).current,
    weekVolumeKg: volume(thisWeek, Infinity),
    prevWeekVolumeKg: volume(prevWeek, thisWeek),
    lastRecord,
    daysSinceLast: last ? Math.floor((now - last.startedAt) / DAY) : null,
    llama: totalLlama(),
    plannedToday: planned ?? null,
    phrase: phraseOfDay(
      {
        daysSinceLast: last ? Math.floor((now - last.startedAt) / DAY) : null,
        weekMet: trainedDaysThisWeek(sessions, now).size >= (profile?.weeklyGoal ?? 3),
        trainedToday,
        plannedToday: planned ?? null,
      },
      now,
    ),
    exerciseOfDay: exerciseOfDay(planned ?? routines[0] ?? null, now),
    dailyStreak: dailyStreak(sessions, now).current,
  };
}

/** Home screen data, reloaded each time the screen gains focus. */
export function useHomeData(): HomeData | null {
  const [data, setData] = useState<HomeData | null>(null);
  useFocusEffect(useCallback(() => setData(load()), []));
  return data;
}
