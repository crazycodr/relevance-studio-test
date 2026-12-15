import type { PipelineStep } from '../models/PipelineRun.ts';

// Each test step writes its Markdown report even when tests fail, then keeps the tests' exit status.
function withReport(testCommand: string, suite: string): string {
  return `${testCommand}; status=$?; npm run report --workspace tools -- ${suite}; exit $status`;
}

const generatedContract = '/tmp/openapi.generated.ts';

/** The steps of the pipeline, in order (base ADR 0012, project ADR 0109); the run stops at the first failure. */
export const pipelineSteps: PipelineStep[] = [
  { name: 'Lint and formatting', command: 'npm run lint' },
  { name: 'Type checks', command: 'npm run typecheck' },
  {
    name: 'Generated artefacts up to date',
    command: [
      `npx openapi-typescript contract/openapi.yaml --enum-values -o ${generatedContract} > /dev/null`,
      ...['api', 'web', 'tools'].map(
        (unit) => `cmp ${generatedContract} ${unit}/src/common/contract/openapi.generated.ts`,
      ),
      'npm run check:diagrams --workspace tools',
    ].join(' && '),
  },
  { name: 'Unit tests', command: withReport('VITEST_SUITE=unit npx vitest run --project unit --coverage', 'unit') },
  {
    name: 'Integration tests',
    command: withReport('VITEST_SUITE=integration npx vitest run --project integration --coverage', 'integration'),
  },
  { name: 'Stack healthy', command: 'npm run check:stack --workspace tools' },
  {
    name: 'End-to-end tests',
    command: withReport(
      'npm run seed --workspace tools && npx playwright test --config web/playwright.config.ts',
      'e2e',
    ),
  },
];
