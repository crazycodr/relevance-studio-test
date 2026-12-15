// The pipeline runs its steps in order and stops at the first failure.
import { describe, expect, it } from 'vitest';
import { createPipelineService } from '../../src/pipeline/services/PipelineService.ts';
import type { ShellDriver } from '../../src/pipeline/drivers/ShellDriver.ts';

function aShellDriver(exitCodes: Record<string, number>, commands: string[] = []): ShellDriver {
  return {
    run(command) {
      commands.push(command);
      return Promise.resolve(exitCodes[command] ?? 0);
    },
  };
}

const steps = [
  { name: 'Lint', command: 'lint' },
  { name: 'Unit tests', command: 'unit' },
  { name: 'End-to-end tests', command: 'e2e' },
];
const clock = () => 0;

describe('PipelineService', () => {
  it('every step runs when all pass', async () => {
    const service = createPipelineService({ shellDriver: aShellDriver({}), clock });

    const outcomes = await service.run(steps);

    expect(outcomes.map((outcome) => outcome.result)).toEqual(['passed', 'passed', 'passed']);
  });

  it('the steps after a failure are skipped', async () => {
    const service = createPipelineService({ shellDriver: aShellDriver({ unit: 1 }), clock });

    const outcomes = await service.run(steps);

    expect(outcomes.map((outcome) => outcome.result)).toEqual(['passed', 'failed', 'skipped']);
  });

  it('a skipped step is never run', async () => {
    const commands: string[] = [];
    const service = createPipelineService({ shellDriver: aShellDriver({ lint: 2 }, commands), clock });

    await service.run(steps);

    expect(commands).toEqual(['lint']);
  });
});
