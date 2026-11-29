import { desc, eq } from 'drizzle-orm';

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
    bodyWeightKg: weight?.kg ?? 0,
  };
}

/** Saves the survey; a changed body weight is appended to the weight history. */
export function saveProfile(p: Profile, now = Date.now()): void {
  const { bodyWeightKg, ...fields } = p;
  const previousKg = getProfile()?.bodyWeightKg;
  db().transaction((tx) => {
    tx.insert(profile)
      .values({ id: PROFILE_ID, ...fields, createdAt: now })
      .onConflictDoUpdate({ target: profile.id, set: fields })
      .run();
    if (previousKg !== bodyWeightKg) {
      tx.insert(bodyWeight).values({ kg: bodyWeightKg, recordedAt: now }).run();
    }
  });
}
