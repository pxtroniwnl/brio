import { create } from 'zustand';

import type { Routine, RoutineExercise } from '@/domain/types';
import { DEFAULT_REST_SEC } from '@/domain/workout';
import { getProfile } from '@/persistence/repos/profileRepo';
import { getLastEntryOf } from '@/persistence/repos/sessionRepo';

interface Draft {
  id: number | null;
  name: string;
  days: number[];
  exercises: RoutineExercise[];
  load: (r: Routine | null) => void;
  set: (patch: Partial<Pick<Draft, 'name' | 'days' | 'exercises'>>) => void;
  /** Adds exercises with their last real sets, or 3 × 10 when new. */
  add: (ids: string[]) => void;
}

/** The routine being edited (frames 5c/5d share it). */
export const useRoutineDraft = create<Draft>((set, get) => ({
  id: null,
  name: '',
  days: [],
  exercises: [],
  load: (r) => set(r ? { id: r.id, name: r.name, days: r.days, exercises: r.exercises } : { id: null, name: '', days: [], exercises: [] }),
  set: (patch) => set(patch),
  add: (ids) => {
    const rest = getProfile()?.restDefaultSec ?? DEFAULT_REST_SEC;
    const added = ids.map((exerciseId) => {
      const last = getLastEntryOf(exerciseId);
      const top = last?.sets.reduce((a, b) => (b.weightKg > a.weightKg ? b : a));
      return { exerciseId, sets: last?.sets.length ?? 3, reps: top?.reps ?? 10, weightKg: top?.weightKg ?? 0, restSec: last?.restSec ?? rest };
    });
    set({ exercises: [...get().exercises, ...added] });
  },
}));
