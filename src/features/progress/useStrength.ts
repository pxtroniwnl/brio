import { useOnce } from '@/ui/useNow';

import { type ExerciseStrength, exerciseStrength, type MuscleStrength, muscleStrength } from '@/domain/strength';
import type { Profile } from '@/domain/types';
import { getProfile } from '@/persistence/repos/profileRepo';
import { getFinishedSessionsSince } from '@/persistence/repos/sessionRepo';

/** Strength map data for the current profile (computed on the phone, PRD). */
export function useStrength(): { profile: Profile | null; muscles: MuscleStrength[]; exercises: ExerciseStrength[]; now: number } {
  return useOnce(() => {
    const now = Date.now();
    const profile = getProfile();
    const sessions = getFinishedSessionsSince(0);
    const exercises = profile ? exerciseStrength(sessions, profile.bodyWeightKg, profile.sex, profile.age) : [];
    return { profile, muscles: muscleStrength(exercises, now), exercises, now };
  });
}
