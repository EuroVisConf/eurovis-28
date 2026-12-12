import { defineConfig, devices } from '@playwright/test';

// A dedicated port so a running `npm run dev` (4321) never hijacks the tests.
const port = process.env.PLAYWRIGHT_PORT || '4329';
const origin = `http://127.0.0.1:${port}/`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || origin,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'mobile-320',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 320, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    // --ignore-lock keeps `astro preview` in the foreground (it otherwise
    // detaches to the background when another preview holds the lock).
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --ignore-lock`,
    url: process.env.PLAYWRIGHT_BASE_URL || origin,
    reuseExistingServer: !process.env.CI,
  },
});
