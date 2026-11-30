export interface WeightEntry {
  id: number;
  kg: number;
  recordedAt: number;
}

const DAY = 24 * 3600 * 1000;

/**
 * Change in body weight: since the first entry and over the last 30 days
 * (against the latest entry at or before 30 days ago). Null when there is nothing to compare.
 */
export function weightTrend(entries: WeightEntry[], now: number) {
  const sorted = [...entries].sort((a, b) => a.recordedAt - b.recordedAt);
  const last = sorted[sorted.length - 1];
  if (!last) return null;
  const first = sorted[0];
  const ref = [...sorted].reverse().find((e) => e.recordedAt <= now - 30 * DAY) ?? (sorted.length > 1 ? first : null);
  return {
    current: last.kg,
    total: sorted.length > 1 ? last.kg - first.kg : null,
    last30: ref && ref !== last ? last.kg - ref.kg : null,
  };
}
