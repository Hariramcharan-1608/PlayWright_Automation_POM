import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration
 * 
 * Target: SauceDemo (https://www.saucedemo.com)
 * A public demo e-commerce app for testing practice.
 * 
 * TIMEOUT TYPES:
 * 1. timeout           → Max time for the ENTIRE test (all steps combined)
 * 2. actionTimeout     → Max time for EACH action (click, fill, check)
 * 3. navigationTimeout → Max time for EACH page navigation (goto, URL change)
 */
export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : 2,

  reporter: [
    ['html', { open: 'never' }],
    ['list'],
  ],

  timeout: 60000,

  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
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
      name: 'edge',
      use: { ...devices['Desktop Edge'], channel: 'msedge' },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
      testMatch: ['saucedemo-mobile.spec.ts', 'saucedemo-mobile-extended.spec.ts'],
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 14'] },
      testMatch: ['saucedemo-mobile.spec.ts', 'saucedemo-mobile-extended.spec.ts'],
    },
  ],
});
