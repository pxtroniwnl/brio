// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'src/persistence/db/migrations/*'] },
  // Reanimated shared values are mutated by design (`sv.value = …`).
  { files: ['src/ui/motion/**', 'src/ui/components/Segments.tsx', 'src/app/(tabs)/_layout.tsx', 'src/features/session/SetTable.tsx', 'src/ui/components/GlowBackground.tsx', 'src/ui/components/ScreenBackground.tsx'], rules: { 'react-hooks/immutability': 'off' } },
  // Layer rules (docs/architecture.md): dependencies only point inward.
  {
    files: ['src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/*', 'react', 'react-native', 'expo*'], message: 'domain is pure: no app, UI or platform imports.' }] },
      ],
    },
  },
  {
    files: ['src/app/**', 'src/features/**', 'src/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/persistence/db/client', '@/persistence/db/schema', 'drizzle-orm*'], message: 'Go through a repo in src/persistence/repos.' }] },
      ],
    },
  },
  {
    files: ['src/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/features/*', '@/persistence/*', '@/app/*'], message: 'ui is the design system: no feature or data imports.' }] },
      ],
    },
  },
]);
