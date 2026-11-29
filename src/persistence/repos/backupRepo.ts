import { db } from '../db/client';
import { bodyWeight, customExercise, kv, llamaEvent, profile, routine, routineExercise, session, sessionExercise, workoutSet } from '../db/schema';

/** Tables in insert order (parents first). */
const TABLES = { profile, bodyWeight, routine, routineExercise, session, sessionExercise, workoutSet, customExercise, llamaEvent, kv } as const;
type TableName = keyof typeof TABLES;

export const BACKUP_VERSION = 1;

export interface Backup {
  app: 'brio';
  version: number;
  exportedAt: number;
  tables: Record<TableName, Record<string, unknown>[]>;
}

export function exportAll(now = Date.now()): Backup {
  const tables = Object.fromEntries(Object.entries(TABLES).map(([name, t]) => [name, db().select().from(t).all()])) as unknown as Backup['tables'];
  return { app: 'brio', version: BACKUP_VERSION, exportedAt: now, tables };
}

/** Replaces every table with the backup's rows, in one transaction (PRD: import restores everything). */
export function importAll(b: Backup): void {
  if (b?.app !== 'brio' || typeof b.version !== 'number' || b.version > BACKUP_VERSION || !b.tables) throw new Error('Este archivo no es un respaldo de Brio.');
  db().transaction((tx) => {
    for (const t of Object.values(TABLES).reverse()) tx.delete(t).run();
    for (const [name, t] of Object.entries(TABLES) as [TableName, (typeof TABLES)[TableName]][]) {
      const rows = b.tables[name] ?? [];
      // Chunks keep each insert under SQLite's variable limit.
      for (let i = 0; i < rows.length; i += 200) tx.insert(t).values(rows.slice(i, i + 200) as never).run();
    }
  });
}
