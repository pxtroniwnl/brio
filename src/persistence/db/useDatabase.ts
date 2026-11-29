import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { openDatabaseAsync } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { DB_NAME, db } from './client';
import migrations from './migrations/migrations';

/** Opens the database and runs pending migrations; render nothing until `success`. */
export function useDatabase(): { success: boolean; error: Error | null } {
  const [state, setState] = useState<{ success: boolean; error: Error | null }>({ success: false, error: null });
  useEffect(() => {
    (async () => {
      // Web only: wait for the SQLite worker so the sync API used by the repos works.
      if (Platform.OS === 'web') await openDatabaseAsync(DB_NAME);
      await migrate(db(), migrations);
    })().then(
      () => setState({ success: true, error: null }),
      (error: Error) => setState({ success: false, error }),
    );
  }, []);
  return state;
}
