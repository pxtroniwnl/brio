import { asc, eq, inArray } from 'drizzle-orm';

import type { Routine, RoutineExercise } from '@/domain/types';

import { db } from '../db/client';
import { routine, routineExercise, session } from '../db/schema';

export function listRoutines(): Routine[] {
  const rows = db().select().from(routine).orderBy(asc(routine.position)).all();
  if (!rows.length) return [];
  const ex = db()
    .select()
    .from(routineExercise)
    .where(
      inArray(
        routineExercise.routineId,
        rows.map((r) => r.id),
      ),
    )
    .orderBy(asc(routineExercise.position))
    .all();
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    days: r.days,
    exercises: ex
      .filter((e) => e.routineId === r.id)
      .map(({ exerciseId, sets, reps, weightKg, restSec }) => ({ exerciseId, sets, reps, weightKg, restSec })),
  }));
}

export const getRoutine = (id: number): Routine | null => listRoutines().find((r) => r.id === id) ?? null;

/** Creates (id null) or replaces a routine with its exercises. Returns its id. */
export function saveRoutine(r: { id: number | null; name: string; days: number[]; exercises: RoutineExercise[] }): number {
  return db().transaction((tx) => {
    let id = r.id;
    if (id === null) {
      const count = tx.select({ id: routine.id }).from(routine).all().length;
      id = tx
        .insert(routine)
        .values({ name: r.name, days: r.days, position: count, createdAt: Date.now() })
        .returning({ id: routine.id })
        .get().id;
    } else {
      tx.update(routine).set({ name: r.name, days: r.days }).where(eq(routine.id, id)).run();
      tx.delete(routineExercise).where(eq(routineExercise.routineId, id)).run();
    }
    if (r.exercises.length)
      tx.insert(routineExercise)
        .values(r.exercises.map((e, position) => ({ ...e, routineId: id!, position })))
        .run();
    return id;
  });
}

/** Deletes a routine; its past sessions stay (unlinked), as the PRD keeps history. */
export function deleteRoutine(id: number): void {
  db().transaction((tx) => {
    // Migration 0001 created session.routine_id without ON DELETE SET NULL, so unlink first.
    tx.update(session).set({ routineId: null }).where(eq(session.routineId, id)).run();
    tx.delete(routine).where(eq(routine.id, id)).run();
  });
}

/** Persists a new order (ids in display order). */
export function reorderRoutines(ids: number[]): void {
  db().transaction((tx) => ids.forEach((id, position) => tx.update(routine).set({ position }).where(eq(routine.id, id)).run()));
}
