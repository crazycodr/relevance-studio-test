// End-to-end tests of the grid against the pipeline's stack (testing standard, TS-3).
import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

const reportsFolder = resolve(import.meta.dirname, '../reports/e2e');

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180_000,
  outputDir: `${reportsFolder}/artifacts`,
  reporter: [['list'], ['junit', { outputFile: `${reportsFolder}/junit.xml` }]],
  use: { baseURL: process.env.E2E_BASE_URL ?? 'http://grid-web', locale: 'en-CA' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
});
