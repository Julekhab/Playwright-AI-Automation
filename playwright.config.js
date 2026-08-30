// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const { environment } = require('./tests/config/environment');

/**
 * `baseUrl` (and the `dotenv` load behind it) comes from
 * tests/config/environment.js — the single source of truth. This file
 * deliberately does not read `process.env.BASE_URL` itself, so the URL and its
 * fallback are defined in exactly one place.
 *
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: environment.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
