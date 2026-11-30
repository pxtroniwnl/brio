/** Parses a typed number ("77,5" or "77.5"), rounds and clamps it; null if it is not a number. */
export function parseNumber(text: string, { min = 0, max = Infinity, decimals = 0 }: { min?: number; max?: number; decimals?: number } = {}): number | null {
  const t = text.trim().replace(',', '.');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(t)) return null;
  const f = 10 ** decimals;
  return Math.min(max, Math.max(min, Math.round(Number(t) * f) / f));
}

/** 77.5 → "77,5"; integers without decimals. */
export const formatNumber = (v: number, decimals = 0) => String(Math.round(v * 10 ** decimals) / 10 ** decimals).replace('.', ',');

/** Parses a typed time ("7:30", "730", "1930", "6:30 pm") into "HH:MM"; null if it is not a valid time. */
export function parseTime(text: string): string | null {
  const t = text.trim().toLowerCase();
  const m = /^(\d{1,2})(?::?(\d{2}))?\s*(a|p)?\.?\s*m?\.?$/.exec(t);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (m[3] && (h < 1 || h > 12)) return null;
  if (m[3] === 'p' && h < 12) h += 12;
  if (m[3] === 'a' && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}
