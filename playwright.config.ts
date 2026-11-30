import { defineConfig } from '@playwright/test';

/** One simulated week of use on the web build (docs/development.md → "Prueba de una semana"). */
export default defineConfig({
  testDir: 'e2e',
  timeout: 180_000,
  expect: { timeout: 15_000 },
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:8110',
    viewport: { width: 390, height: 844 },
    locale: 'es-MX',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    { command: 'CI=1 npx expo start --web --port 8099', url: 'http://localhost:8099', reuseExistingServer: true, timeout: 300_000 },
    { command: 'node e2e/coi-proxy.mjs 8110 8099', url: 'http://localhost:8110', reuseExistingServer: true },
  ],
});
