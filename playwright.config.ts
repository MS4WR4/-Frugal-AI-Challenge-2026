import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests run against the PRODUCTION builds (`npm run build && npm run build:host` first),
 * served by `vite preview`.
 * Set PW_CHANNEL=chrome to use an installed Chrome instead of Playwright's Chromium.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  timeout: 120_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: 'http://localhost:4173',
    channel: process.env.PW_CHANNEL || undefined,
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Two servers: the demo bench (production build, with its Service Worker) and the minimal
  // separate integration host (`npm run build:host`).
  webServer: [
    { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 60_000 },
    { command: 'npm run preview:host', url: 'http://localhost:4174', reuseExistingServer: true, timeout: 60_000 },
  ],
});
