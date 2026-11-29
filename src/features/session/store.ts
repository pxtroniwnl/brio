import { create } from 'zustand';

import type { Session, SessionExercise, WorkoutSet } from '@/domain/types';
import { DEFAULT_REST_SEC, repeatPlan } from '@/domain/workout';
import {
  deleteSession,
  getActiveSession,
  getLastEntryOf,
  saveSession,
  startSession,
} from '@/persistence/repos/sessionRepo';

import { cancelRestEnd, scheduleRestEnd } from './restAlarm';

interface Rest {
  endsAt: number;
  totalSec: number;
}

interface SessionState {
  session: Session | null;
  current: number;
  rest: Rest | null;
  /** Loads an unfinished session left by a closed app. */
  resume: () => void;
  startFree: () => void;
  startRepeat: (last: Session) => void;
  goTo: (index: number) => void;
  addExercise: (exerciseId: string) => void;
  toggleSet: (setIndex: number) => void;
  /** Changes one set; later pending sets with the same old value follow it. */
  updateSet: (setIndex: number, patch: Partial<Pick<WorkoutSet, 'weightKg' | 'reps'>>) => void;
  addSameSet: () => void;
  setRestSec: (sec: number) => void;
  skipRest: () => void;
  finish: () => number | null;
  discard: () => void;
}

const DEFAULT_NEW_SETS = 3;
const DEFAULT_NEW_REPS = 10;

export const useSession = create<SessionState>((set, get) => {
  /** Applies a change to the current exercise and persists the whole session. */
  const editCurrent = (fn: (e: SessionExercise) => SessionExercise) => {
    const { session, current } = get();
    if (!session) return;
    const next = {
      ...session,
      exercises: session.exercises.map((e, i) => (i === current ? fn(e) : e)),
    };
    saveSession(next);
    set({ session: next });
  };

  const stopRest = () => {
    void cancelRestEnd();
    set({ rest: null });
  };

  return {
    session: null,
    current: 0,
    rest: null,

    resume: () => set({ session: getActiveSession(), current: 0, rest: null }),

    startFree: () => set({ session: startSession('Entreno libre', 'free', []), current: 0, rest: null }),

    startRepeat: (last) =>
      set({ session: startSession(last.name, 'repeat', repeatPlan(last)), current: 0, rest: null }),

    goTo: (index) => set({ current: index }),

    addExercise: (exerciseId) => {
      const { session } = get();
      if (!session) return;
      const last = getLastEntryOf(exerciseId);
      const entry: SessionExercise = last
        ? repeatPlan({ exercises: [last] })[0]
        : {
            exerciseId,
            restSec: DEFAULT_REST_SEC,
            sets: Array.from({ length: DEFAULT_NEW_SETS }, () => ({
              weightKg: 0,
              reps: DEFAULT_NEW_REPS,
              doneAt: null,
            })),
          };
      const next = { ...session, exercises: [...session.exercises, entry] };
      saveSession(next);
      set({ session: next, current: next.exercises.length - 1 });
    },

    toggleSet: (setIndex) => {
      const now = Date.now();
      let checked = false;
      let restSec = DEFAULT_REST_SEC;
      editCurrent((e) => {
        restSec = e.restSec;
        return {
          ...e,
          sets: e.sets.map((s, i) => {
            if (i !== setIndex) return s;
            checked = s.doneAt === null;
            return { ...s, doneAt: checked ? now : null };
          }),
        };
      });
      if (checked) {
        set({ rest: { endsAt: now + restSec * 1000, totalSec: restSec } });
        void scheduleRestEnd(restSec);
      } else {
        stopRest();
      }
    },

    updateSet: (setIndex, patch) =>
      editCurrent((e) => {
        const old = e.sets[setIndex];
        return {
          ...e,
          sets: e.sets.map((s, i) => {
            if (i === setIndex) return { ...s, ...patch };
            const follows =
              i > setIndex &&
              s.doneAt === null &&
              (patch.weightKg === undefined || s.weightKg === old.weightKg) &&
              (patch.reps === undefined || s.reps === old.reps);
            return follows ? { ...s, ...patch } : s;
          }),
        };
      }),

    addSameSet: () =>
      editCurrent((e) => {
        const last = e.sets[e.sets.length - 1];
        const copy = last
          ? { weightKg: last.weightKg, reps: last.reps, doneAt: null }
          : { weightKg: 0, reps: DEFAULT_NEW_REPS, doneAt: null };
        return { ...e, sets: [...e.sets, copy] };
      }),

    setRestSec: (sec) => editCurrent((e) => ({ ...e, restSec: sec })),

    skipRest: stopRest,

    finish: () => {
      const { session } = get();
      if (!session) return null;
      saveSession({ ...session, endedAt: Date.now() });
      stopRest();
      set({ session: null, current: 0 });
      return session.id;
    },

    discard: () => {
      const { session } = get();
      if (session) deleteSession(session.id);
      stopRest();
      set({ session: null, current: 0 });
    },
  };
});
