import 'dotenv/config';

import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

import { API_BASE_URL } from './support/urls';

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'steps/**/*.ts',
});

export default defineConfig({
  testDir,

  // Keep scenarios sequential within each feature file.
  fullyParallel: false,

  // Prevent accidental focused tests in CI.
  forbidOnly: Boolean(process.env.CI),

  // Retry failed tests only in CI.
  retries: process.env.CI ? 2 : 0,

  // Use Playwright's default locally and a single worker in CI.
  workers: process.env.CI ? 1 : undefined,

  reporter: 'html',

  use: {
    baseURL: API_BASE_URL,
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});