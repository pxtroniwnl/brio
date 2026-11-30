import { asc, desc, eq, isNull } from 'drizzle-orm';

import { bmi, estimateBodyFat } from '@/domain/bodyComposition';
import type { Profile } from '@/domain/types';

import { db } from '../db/client';
import { bodyWeight, profile } from '../db/schema';

const PROFILE_ID = 1;

export function getProfile(): Profile | null {
  const row = db().select().from(profile).where(eq(profile.id, PROFILE_ID)).get();
  if (!row) return null;
  const weight = db().select().from(bodyWeight).orderBy(desc(bodyWeight.recordedAt)).limit(1).get();
  return {
    goal: row.goal,
    experience: row.experience,
    weeklyGoal: row.weeklyGoal,
    sex: row.sex,
    age: row.age,
    unit: row.unit,
    reminder: row.reminder ?? null,
    name: row.name ?? null,
    restDefaultSec: row.restDefaultSec,
    heightCm: row.heightCm ?? null,
    bodyWeightKg: weight?.kg ?? 0,
  };
}

/** BMI and CUN-BAE estimate for a weight with the given profile (null without height). */
function composition(kg: number, p: Pick<Profile, 'heightCm' | 'sex' | 'age'> | null) {
  if (!p?.heightCm) return { bmi: null, fatEstPct: null };
  const b = bmi(kg, p.heightCm);
  return { bmi: b, fatEstPct: estimateBodyFat({ sex: p.sex, age: p.age, bmi: b }).pct };
}

/** Saves the survey; a changed body weight is appended to the weight history (with its BMI and estimate). */
export function saveProfile(p: Profile, now = Date.now()): void {
  const { bodyWeightKg, ...fields } = p;
  const before = getProfile();
  db().transaction((tx) => {
    tx.insert(profile)
      .values({ id: PROFILE_ID, ...fields, createdAt: now })
      .onConflictDoUpdate({ target: profile.id, set: fields })
      .run();
    if (before?.bodyWeightKg !== bodyWeightKg) {
      tx.insert(bodyWeight).values({ kg: bodyWeightKg, recordedAt: now, ...composition(bodyWeightKg, p) }).run();
    }
  });
  if (!before?.heightCm && p.heightCm) backfillComposition();
}

/** Body weight history, oldest first (the latest entry is the current weight). */
export const listBodyWeights = () => db().select().from(bodyWeight).orderBy(asc(bodyWeight.recordedAt)).all();

/**
 * Logs a weight (it becomes the current weight, so the strength map recalculates) with its BMI
 * and CUN-BAE estimate, plus an optional measured body fat %.
 */
export function addBodyWeight(kg: number, recordedAt = Date.now(), fatPct: number | null = null): void {
  db()
    .insert(bodyWeight)
    .values({ kg, recordedAt, fatPct, ...composition(kg, getProfile()) })
    .run();
}

/** Logs a measured body fat % on a new entry with the current weight. */
export function addBodyFat(fatPct: number, recordedAt = Date.now()): void {
  addBodyWeight(getProfile()?.bodyWeightKg || 70, recordedAt, fatPct);
}

/** Saves the height and fills BMI/estimate on past entries that had none. */
export function setHeight(heightCm: number): void {
  db().update(profile).set({ heightCm }).where(eq(profile.id, PROFILE_ID)).run();
  backfillComposition();
}

function backfillComposition(): void {
  const p = getProfile();
  if (!p?.heightCm) return;
  const rows = db().select().from(bodyWeight).where(isNull(bodyWeight.bmi)).all();
  db().transaction((tx) => {
    for (const r of rows) tx.update(bodyWeight).set(composition(r.kg, p)).where(eq(bodyWeight.id, r.id)).run();
  });
}

/** Deletes an entry, but never the only one (the strength map needs a weight). */
export function deleteBodyWeight(id: number): boolean {
  if (listBodyWeights().length <= 1) return false;
  db().delete(bodyWeight).where(eq(bodyWeight.id, id)).run();
  return true;
}
