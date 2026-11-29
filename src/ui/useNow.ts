import { useEffect, useState } from 'react';

/** Current time, refreshed every `ms` (for clocks and timers). */
export function useNow(ms = 1000): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** 90 → "1:30" */
export const formatClock = (totalSec: number): string => {
  const s = Math.max(0, Math.round(totalSec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Computes a value once per mount (screens that snapshot data and the clock when opened). */
export const useOnce = <T,>(compute: () => T): T => useState(compute)[0];
