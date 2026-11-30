import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lt } from 'drizzle-orm';

import type { Session, SessionExercise } from '@/domain/types';

import { db } from '../db/client';
import { session, sessionExercise, workoutSet } from '../db/schema';

type SessionRow = typeof session.$inferSelect;

/** Attaches exercises and sets to session rows with two queries. */
function hydrate(rows: SessionRow[]): Session[] {
  if (rows.length === 0) return [];
  const exRows = db()
    .select()
    .from(sessionExercise)
    .where(
      inArray(
        sessionExercise.sessionId,
        rows.map((r) => r.id),
      ),
    )
    .orderBy(asc(sessionExercise.position))
    .all();
  const setRows = exRows.length
    ? db()
        .select()
        .from(workoutSet)
        .where(
          inArray(
            workoutSet.sessionExerciseId,
            exRows.map((e) => e.id),
          ),
        )
        .orderBy(asc(workoutSet.position))
        .all()
    : [];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    startedAt: r.startedAt,
    endedAt: r.endedAt,
    routineId: r.routineId,
    exercises: exRows
      .filter((e) => e.sessionId === r.id)
      .map((e) => ({
        exerciseId: e.exerciseId,
        restSec: e.restSec,
        sets: setRows
          .filter((s) => s.sessionExerciseId === e.id)
          .map((s) => ({ weightKg: s.weightKg, reps: s.reps, doneAt: s.doneAt })),
      })),
  }));
}

export function startSession(
  name: string,
  source: 'free' | 'repeat' | 'routine',
  plan: SessionExercise[],
  routineId: number | null = null,
  now = Date.now(),
): Session {
  const { id } = db()
    .insert(session)
    .values({ name, source, startedAt: now, routineId })
    .returning({ id: session.id })
    .get();
  const started: Session = { id, name, startedAt: now, endedAt: null, routineId, exercises: plan };
  saveSession(started);
  return started;
}

/**
 * Replaces the exercises and sets of a session with the given snapshot.
 * Called on every change during a workout, so a killed app loses nothing.
 */
export function saveSession(s: Session): void {
  db().transaction((tx) => {
    tx.update(session).set({ name: s.name, endedAt: s.endedAt }).where(eq(session.id, s.id)).run();
    tx.delete(sessionExercise).where(eq(sessionExercise.sessionId, s.id)).run();
    s.exercises.forEach((e, position) => {
      const { id } = tx
        .insert(sessionExercise)
        .values({ sessionId: s.id, exerciseId: e.exerciseId, position, restSec: e.restSec })
        .returning({ id: sessionExercise.id })
        .get();
      if (e.sets.length) {
        tx.insert(workoutSet)
          .values(e.sets.map((set, i) => ({ ...set, sessionExerciseId: id, position: i })))
          .run();
      }
    });
  });
}

export function deleteSession(id: number): void {
  db().delete(session).where(eq(session.id, id)).run();
}

export function getSession(id: number): Session | null {
  return hydrate(db().select().from(session).where(eq(session.id, id)).all())[0] ?? null;
}

/** The unfinished session, if the app was closed mid-workout. */
export function getActiveSession(): Session | null {
  const row = db()
    .select()
    .from(session)
    .where(isNull(session.endedAt))
    .orderBy(desc(session.startedAt))
    .limit(1)
    .all();
  const active = hydrate(row)[0] ?? null;
  // An abandoned workout with no exercises is not "in progress": drop it so it never blocks Home.
  if (active && active.exercises.length === 0) {
    deleteSession(active.id);
    return null;
  }
  return active;
}

export function getLastFinishedSession(before = Number.MAX_SAFE_INTEGER): Session | null {
  const row = db()
    .select()
    .from(session)
    .where(and(isNotNull(session.endedAt), lt(session.startedAt, before)))
    .orderBy(desc(session.startedAt))
    .limit(1)
    .all();
  const active = hydrate(row)[0] ?? null;
  // An abandoned workout with no exercises is not "in progress": drop it so it never blocks Home.
  if (active && active.exercises.length === 0) {
    deleteSession(active.id);
    return null;
  }
  return active;
}

/** The finished session with the same name before `s`, to compare in the summary. */
export function getPreviousSameName(s: Session): Session | null {
  const row = db()
    .select()
    .from(session)
    .where(
      and(isNotNull(session.endedAt), eq(session.name, s.name), lt(session.startedAt, s.startedAt)),
    )
    .orderBy(desc(session.startedAt))
    .limit(1)
    .all();
  const active = hydrate(row)[0] ?? null;
  // An abandoned workout with no exercises is not "in progress": drop it so it never blocks Home.
  if (active && active.exercises.length === 0) {
    deleteSession(active.id);
    return null;
  }
  return active;
}

export function getFinishedSessionsSince(t: number): Session[] {
  return hydrate(
    db()
      .select()
      .from(session)
      .where(and(isNotNull(session.endedAt), gte(session.startedAt, t)))
      .all(),
  );
}

/** The latest finished entry of an exercise with at least one checked set. */
export function getLastEntryOf(exerciseId: string): SessionExercise | null {
  const rows = db()
    .select({ s: session })
    .from(sessionExercise)
    .innerJoin(session, eq(session.id, sessionExercise.sessionId))
    .where(and(eq(sessionExercise.exerciseId, exerciseId), isNotNull(session.endedAt)))
    .orderBy(desc(session.startedAt))
    .limit(5)
    .all();
  for (const s of hydrate(rows.map((r) => r.s))) {
    const entry = s.exercises.find(
      (e) => e.exerciseId === exerciseId && e.sets.some((set) => set.doneAt !== null),
    );
    if (entry) return entry;
  }
  return null;
}

/** Inserts a finished session from a CSV import (source "import": no llama, no streak credit). */
export function saveImportedSession(s: Omit<Session, 'id'>): number {
  const { id } = db()
    .insert(session)
    .values({ name: s.name, source: 'import', startedAt: s.startedAt, endedAt: s.endedAt })
    .returning({ id: session.id })
    .get();
  saveSession({ ...s, id });
  return id;
}

/** Sessions per start source, for the testers' stats screen. */
export function getSourceCounts(): Record<string, number> {
  const rows = db().select({ source: session.source }).from(session).where(isNotNull(session.endedAt)).all();
  return rows.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.source]: (acc[r.source] ?? 0) + 1 }), {});
}
