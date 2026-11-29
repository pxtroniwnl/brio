import type { Config } from 'drizzle-kit';

export default {
  schema: './src/persistence/db/schema.ts',
  out: './src/persistence/db/migrations',
  dialect: 'sqlite',
  driver: 'expo',
} satisfies Config;
