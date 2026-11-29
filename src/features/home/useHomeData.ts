import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { Profile, Session } from '@/domain/types';
import { trainedDaysThisWeek, weekStart } from '@/domain/week';
import { sessionVolume } from '@/domain/workout';
import { getProfile } from '@/persistence/repos/profileRepo';
import {
  getActiveSession,
  getFinishedSessionsSince,
  getLastFinishedSession,
} from '@/persistence/repos/sessionRepo';

export interface HomeData {
  now: number;
  profile: Profile | null;
  active: Session | null;
  last: Session | null;
  trainedDays: Set<number>;
  weekVolumeKg: number;
  prevWeekVolumeKg: number;
}

const WEEK_MS = 7 * 24 * 3600 * 1000;

function load(now = Date.now()): HomeData {
  const thisWeek = weekStart(now);
  // shortcut: subtracting 7×24 h is off by an hour across DST changes; irrelevant for Colombia.
  const sessions = getFinishedSessionsSince(thisWeek - WEEK_MS);
  const volume = (from: number, to: number) =>
    sessions.filter((s) => s.startedAt >= from && s.startedAt < to).reduce((v, s) => v + sessionVolume(s), 0);
  return {
    now,
    profile: getProfile(),
    active: getActiveSession(),
    last: getLastFinishedSession(),
    trainedDays: trainedDaysThisWeek(sessions, now),
    weekVolumeKg: volume(thisWeek, Infinity),
    prevWeekVolumeKg: volume(thisWeek - WEEK_MS, thisWeek),
  };
}

/** Home screen data, reloaded each time the screen gains focus. */
export function useHomeData(): HomeData | null {
  const [data, setData] = useState<HomeData | null>(null);
  useFocusEffect(useCallback(() => setData(load()), []));
  return data;
}
