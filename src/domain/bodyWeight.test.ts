import { weightTrend } from './bodyWeight';

const DAY = 24 * 3600 * 1000;
const now = new Date(2026, 10, 29).getTime();
const e = (id: number, daysAgo: number, kg: number) => ({ id, kg, recordedAt: now - daysAgo * DAY });

describe('weightTrend', () => {
  it('is null without entries and has no deltas with one', () => {
    expect(weightTrend([], now)).toBeNull();
    expect(weightTrend([e(1, 0, 78)], now)).toEqual({ current: 78, total: null, last30: null });
  });

  it('compares with the first entry and with the latest one 30+ days ago', () => {
    const t = weightTrend([e(1, 90, 80), e(2, 40, 79), e(3, 10, 78.5), e(4, 0, 77.5)], now)!;
    expect(t.current).toBe(77.5);
    expect(t.total).toBeCloseTo(-2.5);
    expect(t.last30).toBeCloseTo(-1.5);
  });

  it('falls back to the first entry when all are recent', () => {
    expect(weightTrend([e(1, 10, 78), e(2, 0, 79)], now)?.last30).toBeCloseTo(1);
  });
});
