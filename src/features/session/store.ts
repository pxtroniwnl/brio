import { create } from 'zustand';

import { findRecords } from '@/domain/rewards';
import type { Routine, Session, SessionExercise, WorkoutSet } from '@/domain/types';
import { DEFAULT_REST_SEC, formatKg, repeatPlan } from '@/domain/workout';
import { say } from '@/features/brio/say';
import { exerciseName } from '@/persistence/repos/exerciseRepo';
import { getProfile } from '@/persistence/repos/profileRepo';
import { getKv, setKv } from '@/persistence/repos/rewardsRepo';
import {
  deleteSession,
  getActiveSession,
  getFinishedSessionsSince,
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
  /** Finished sessions before this one, loaded once for live records. */
  history: Session[];
  /** Epoch ms when paused, and total paused time, for the session clock. */
  pausedAt: number | null;
  pausedMs: number;
  /** Brio's reaction to the last checked set. */
  reaction: string | null;
  /** When the last rest ended, to time how long logging the next set takes (PRD metric). */
  lastRestEnd: number | null;
  startRoutine: (r: Routine) => void;
  togglePause: () => void;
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
    set({ rest: null, lastRestEnd: Date.now() });
  };

  const fresh = (session: Session | null) => ({
    session,
    current: 0,
    rest: null,
    pausedAt: null,
    pausedMs: 0,
    reaction: null,
    lastRestEnd: null,
    history: session ? getFinishedSessionsSince(0) : [],
  });
  const defaultRest = () => getProfile()?.restDefaultSec ?? DEFAULT_REST_SEC;

  return {
    ...fresh(null),

    resume: () => set(fresh(getActiveSession())),

    startFree: () => set(fresh(startSession('Entreno libre', 'free', []))),

    startRepeat: (last) => set(fresh(startSession(last.name, 'repeat', repeatPlan(last), last.routineId ?? null))),

    startRoutine: (r) => {
      // Each exercise starts from its last real sets when there are any, else from the routine.
      const plan: SessionExercise[] = r.exercises.map((e) => {
        const last = getLastEntryOf(e.exerciseId);
        return last
          ? repeatPlan({ exercises: [{ ...last, restSec: e.restSec }] })[0]
          : {
              exerciseId: e.exerciseId,
              restSec: e.restSec,
              sets: Array.from({ length: e.sets }, () => ({ weightKg: e.weightKg, reps: e.reps, doneAt: null })),
            };
      });
      set(fresh(startSession(r.name, 'routine', plan, r.id)));
    },

    togglePause: () => {
      const { pausedAt, pausedMs } = get();
      set(pausedAt ? { pausedAt: null, pausedMs: pausedMs + Date.now() - pausedAt } : { pausedAt: Date.now() });
    },

    goTo: (index) => set({ current: index }),

    addExercise: (exerciseId) => {
      const { session } = get();
      if (!session) return;
      const last = getLastEntryOf(exerciseId);
      const entry: SessionExercise = last
        ? repeatPlan({ exercises: [last] })[0]
        : {
            exerciseId,
            restSec: defaultRest(),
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
        recordSetTime(get().lastRestEnd, now);
        set({ rest: { endsAt: now + restSec * 1000, totalSec: restSec }, reaction: reactTo(get(), setIndex) });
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
      set(fresh(null));
      return session.id;
    },

    discard: () => {
      const { session } = get();
      if (session) deleteSession(session.id);
      stopRest();
      set(fresh(null));
    },
  };
});

/** Brio's line after checking a set: records first, then matching the best set. */
function reactTo(state: SessionState, setIndex: number): string | null {
  const { session, current, history } = state;
  if (!session) return null;
  const e = session.exercises[current];
  const set = e.sets[setIndex];
  const name = exerciseName(e.exerciseId).toLowerCase();
  const hit = findRecords(history, session).find((h) => h.exerciseIndex === current && h.setIndex === setIndex);
  if (hit) return say('record', { exercise: name });
  const sameReps = history.flatMap((h) => h.exercises.filter((x) => x.exerciseId === e.exerciseId).flatMap((x) => x.sets)).filter((x) => x.doneAt !== null && x.reps === set.reps);
  const best = Math.max(0, ...sameReps.map((x) => x.weightKg));
  if (best > 0 && set.weightKg === best) return `¡Qué nivel! Igualaste tu mejor serie de ${name}.`;
  if (setIndex === e.sets.length - 1) return `Listo ${name}: ${e.sets.length} series con ${formatKg(set.weightKg)}.`;
  return state.reaction;
}

/** Seconds from the end of a rest to the next check, if it happened within 2 minutes. */
function recordSetTime(lastRestEnd: number | null, now: number) {
  if (lastRestEnd === null || now - lastRestEnd > 120000) return;
  setKv('stats:setSeconds', [...getKv<number[]>('stats:setSeconds', []), (now - lastRestEnd) / 1000].slice(-300));
}
