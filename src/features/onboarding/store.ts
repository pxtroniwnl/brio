import { create } from 'zustand';

import type { Profile } from '@/domain/types';

export const DEFAULT_PROFILE: Profile = {
  goal: 'muscle',
  experience: 'starting',
  weeklyGoal: 3,
  sex: 'male',
  age: 27,
  bodyWeightKg: 78,
  unit: 'kg',
  reminder: { time: '18:30', days: [0, 2, 4, 5], minutesBefore: 15 },
  name: null,
  restDefaultSec: 90,
  heightCm: 170,
};

interface OnboardingState {
  /** True once a profile exists; null until the database is read. The root layout routes on it. */
  done: boolean | null;
  draft: Profile;
  /** Steps the person actually answered; "sex" has no safe default. */
  sexChosen: boolean;
  update: (patch: Partial<Profile>) => void;
  chooseSex: (sex: Profile['sex']) => void;
}

export const useOnboarding = create<OnboardingState>((set) => ({
  done: null,
  draft: DEFAULT_PROFILE,
  sexChosen: true,
  update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  chooseSex: (sex) => set((s) => ({ draft: { ...s.draft, sex }, sexChosen: true })),
}));
