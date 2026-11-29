import { eq, sum } from 'drizzle-orm';

import type { LlamaAward } from '@/domain/rewards';

import { db } from '../db/client';
import { kv, llamaEvent } from '../db/schema';

export function addLlama(sessionId: number | null, awards: LlamaAward[], now = Date.now()): void {
  if (awards.length)
    db()
      .insert(llamaEvent)
      .values(awards.map((a) => ({ sessionId, kind: a.kind, amount: a.amount, createdAt: now })))
      .run();
}

export const totalLlama = (): number => Number(db().select({ total: sum(llamaEvent.amount) }).from(llamaEvent).get()?.total ?? 0);

export const llamaForSessionId = (sessionId: number): number =>
  Number(db().select({ total: sum(llamaEvent.amount) }).from(llamaEvent).where(eq(llamaEvent.sessionId, sessionId)).get()?.total ?? 0);

export function getKv<T>(key: string, fallback: T): T {
  const row = db().select().from(kv).where(eq(kv.key, key)).get();
  return row ? (row.value as T) : fallback;
}

export function setKv(key: string, value: unknown): void {
  db().insert(kv).values({ key, value }).onConflictDoUpdate({ target: kv.key, set: { value } }).run();
}
