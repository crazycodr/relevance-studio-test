// Unit and integration suites of every unit (project ADR 0100). The pipeline names the suite in VITEST_SUITE,
// so each one writes its JUnit XML and coverage to reports/<suite>/.
import { defineConfig } from 'vitest/config';

const suite = process.env.VITEST_SUITE ?? 'unit';

export default defineConfig({
  test: {
    reporters: ['default', 'junit'],
    outputFile: { junit: `reports/${suite}/junit.xml` },
    coverage: {
      provider: 'v8',
      include: ['api/src/**', 'worker/src/**', 'web/src/**', 'tools/src/**'],
      exclude: ['**/openapi.generated.ts'],
      reporter: ['text-summary', ['text', { file: 'coverage.txt' }], 'lcov', 'json-summary'],
      reportsDirectory: `reports/${suite}/coverage`,
    },
    projects: [
      { test: { name: 'unit', include: ['*/tests/unit/**/*.test.ts'] } },
      {
        test: {
          name: 'integration',
          include: ['*/tests/integration/**/*.test.ts'],
          testTimeout: 60_000,
          hookTimeout: 120_000,
          fileParallelism: false,
        },
      },
    ],
  },
});
