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
  /** Shown as "Hola, {name}"; set in Perfil (the survey does not ask for it). */
  name: text('name'),
  restDefaultSec: integer('rest_default_sec').notNull().default(90),
  /** Null for profiles created before heights were asked. */
  heightCm: integer('height_cm'),
  createdAt: integer('created_at').notNull(),
});

/** Body weight history; the latest row is the current weight (the strength map needs it). */
export const bodyWeight = sqliteTable('body_weight', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  kg: real('kg').notNull(),
  recordedAt: integer('recorded_at').notNull(),
  /** Measured by the person (scale, calipers, DEXA). */
  fatPct: real('fat_pct'),
  /** CUN-BAE estimate and BMI saved at logging time, so history does not shift with age or height edits. */
  fatEstPct: real('fat_est_pct'),
  bmi: real('bmi'),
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
    source: text('source').$type<'free' | 'repeat' | 'routine' | 'import'>().notNull(),
    routineId: integer('routine_id').references(() => routine.id, { onDelete: 'set null' }),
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

export const routine = sqliteTable('routine', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  /** Weekdays it is planned for, 0 = Monday. */
  days: text('days', { mode: 'json' }).$type<number[]>().notNull(),
  position: integer('position').notNull(),
  createdAt: integer('created_at').notNull(),
});

export const routineExercise = sqliteTable(
  'routine_exercise',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    routineId: integer('routine_id')
      .notNull()
      .references(() => routine.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id').notNull(),
    position: integer('position').notNull(),
    sets: integer('sets').notNull(),
    reps: integer('reps').notNull(),
    weightKg: real('weight_kg').notNull(),
    restSec: integer('rest_sec').notNull(),
  },
  (t) => [index('routine_exercise_routine').on(t.routineId)],
);

/** Exercises the person creates; ids are "c:<n>" so they never clash with the library. */
export const customExercise = sqliteTable('custom_exercise', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  target: text('target').notNull(),
  secondary: text('secondary', { mode: 'json' }).$type<string[]>().notNull(),
  bodyPart: text('body_part').notNull(),
  equipment: text('equipment').notNull(),
  steps: text('steps', { mode: 'json' }).$type<string[]>().notNull(),
});

/** Llama ledger: awards are stored, so editing history never takes llama away (PRD). */
export const llamaEvent = sqliteTable('llama_event', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sessionId: integer('session_id'),
  kind: text('kind').notNull(),
  amount: integer('amount').notNull(),
  createdAt: integer('created_at').notNull(),
});

/** Small app state: phrase history, celebrated milestones, awarded muscle levels, reminders. */
export const kv = sqliteTable('kv', {
  key: text('key').primaryKey(),
  value: text('value', { mode: 'json' }).$type<unknown>().notNull(),
});
