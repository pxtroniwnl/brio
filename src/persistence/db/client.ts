import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

export const DB_NAME = 'brio.db';

let instance: ReturnType<typeof open> | null = null;

function open() {
  const sqlite = openDatabaseSync(DB_NAME);
  sqlite.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  return drizzle(sqlite, { schema });
}

/** Opened lazily: on web the SQLite worker must finish loading first (see useDatabase). */
export const db = () => (instance ??= open());
