import { index, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { Experience, Goal, Reminder, Sex, WeightUnit } from '@/domain/types';

/** Single row (id = 1): the survey answers. */
export const profile = sqliteTable('profile', {
  id: integer('id').primaryKey(),
  goal: text('goal').$type<Goal>().notNull(),
  experience: text('experience').$type<Experience>().notNull(),
  weeklyGoal: integer('weekly_goal').notNull(),
  sex: text('sex').$type<Sex>().notNull(),
  age: integer('age').notNull(),
  unit: text('unit').$type<WeightUnit>().notNull().default('kg'),
  reminder: text('reminder', { mode: 'json' }).$type<Reminder | null>(),
  createdAt: integer('created_at').notNull(),
});

/** Body weight history; the latest row is the current weight (the strength map needs it). */
export const bodyWeight = sqliteTable('body_weight', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  kg: real('kg').notNull(),
  recordedAt: integer('recorded_at').notNull(),
});

export const session = sqliteTable(
  'session',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    startedAt: integer('started_at').notNull(),
    /** Null while the session is in progress. */
    endedAt: integer('ended_at'),
    /** How it was started; the PRD tracks "repeat last session" usage. */
    source: text('source').$type<'free' | 'repeat'>().notNull(),
  },
  (t) => [index('session_started_at').on(t.startedAt)],
);

export const sessionExercise = sqliteTable(
  'session_exercise',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    sessionId: integer('session_id')
      .notNull()
      .references(() => session.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id').notNull(),
    position: integer('position').notNull(),
    restSec: integer('rest_sec').notNull(),
  },
  (t) => [index('session_exercise_session').on(t.sessionId)],
);

export const workoutSet = sqliteTable(
  'workout_set',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    sessionExerciseId: integer('session_exercise_id')
      .notNull()
      .references(() => sessionExercise.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    weightKg: real('weight_kg').notNull(),
    reps: integer('reps').notNull(),
    doneAt: integer('done_at'),
  },
  (t) => [index('workout_set_exercise').on(t.sessionExerciseId)],
);
