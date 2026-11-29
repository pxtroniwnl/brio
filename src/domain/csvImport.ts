/**
 * Readers for the workout CSV exports of Hevy and Strong (PRD story 13).
 * Pure: returns parsed workouts; matching to the library and saving happen elsewhere.
 */

export interface ImportedSet {
  weightKg: number;
  reps: number;
}
export interface ImportedExercise {
  name: string;
  sets: ImportedSet[];
}
export interface ImportedWorkout {
  name: string;
  startedAt: number;
  endedAt: number;
  exercises: ImportedExercise[];
}

/** RFC 4180-ish: quoted fields, doubled quotes, `,` or `;` separator. */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^﻿/, '');
  const firstLine = clean.split(/\r?\n/, 1)[0] ?? '';
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (quoted) {
      if (c === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && clean[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((f) => f !== '')) rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f !== '')) rows.push(row);
  return rows;
}

const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

/** "2026-11-29 18:30:00" (Strong) or "29 Nov 2026, 18:30" (Hevy), in phone time. */
export function parseDate(s: string): number | null {
  let m = s.match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime();
  m = s.match(/(\d{1,2}) (\w{3})\w* (\d{4}),? (\d{1,2}):(\d{2})/);
  if (m && MONTHS[m[2].toLowerCase()] !== undefined) return new Date(+m[3], MONTHS[m[2].toLowerCase()], +m[1], +m[4], +m[5]).getTime();
  return null;
}

const num = (s: string | undefined) => {
  const n = parseFloat((s ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

/** Strong "Duration" like "1h 5m" or "52m". */
const durationMin = (s: string) => {
  const h = s.match(/(\d+)\s*h/);
  const m = s.match(/(\d+)\s*m/);
  return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
};

export type CsvFormat = 'hevy' | 'strong';

export function parseWorkoutsCsv(text: string): { format: CsvFormat; workouts: ImportedWorkout[] } {
  const [header, ...rows] = parseCsv(text);
  if (!header) throw new Error('El archivo está vacío.');
  const col = (name: string) => header.findIndex((h) => h.trim().toLowerCase() === name);
  const hevy = col('exercise_title') >= 0;
  const strong = col('exercise name') >= 0;
  if (!hevy && !strong) throw new Error('No parece un CSV de Hevy o Strong.');

  const byKey = new Map<string, ImportedWorkout>();
  for (const r of rows) {
    const get = (name: string) => r[col(name)] ?? '';
    const start = parseDate(hevy ? get('start_time') : get('date'));
    if (start === null) continue;
    const name = (hevy ? get('title') : get('workout name')) || 'Entreno importado';
    const end = hevy ? (parseDate(get('end_time')) ?? start) : start + durationMin(get('duration')) * 60000;
    const exName = hevy ? get('exercise_title') : get('exercise name');
    // Hevy marks warm-ups; they are not working sets.
    if (hevy && get('set_type').toLowerCase() === 'warmup') continue;
    const reps = Math.round(num(get('reps')));
    if (!exName || reps <= 0) continue;
    // shortcut: Strong exports in the app's unit; assumes kg (most Spanish-speaking users).
    const weightKg = num(hevy ? get('weight_kg') : get('weight'));
    const key = `${start}|${name}`;
    const w = byKey.get(key) ?? { name, startedAt: start, endedAt: end, exercises: [] };
    let e = w.exercises.find((x) => x.name === exName);
    if (!e) w.exercises.push((e = { name: exName, sets: [] }));
    e.sets.push({ weightKg, reps });
    byKey.set(key, w);
  }
  return { format: hevy ? 'hevy' : 'strong', workouts: [...byKey.values()].sort((a, b) => a.startedAt - b.startedAt) };
}

/** Lowercase, no accents or punctuation, for name matching. */
export const normalizeName = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
