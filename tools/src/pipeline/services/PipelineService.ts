import type { ShellDriver } from '../drivers/ShellDriver.ts';
import { StepResult } from '../models/PipelineRun.ts';
import type { PipelineStep, StepOutcome } from '../models/PipelineRun.ts';

/** Runs the steps in order and stops at the first failure; the steps after it are reported as skipped. */
export function createPipelineService(dependencies: { shellDriver: ShellDriver; clock: () => number }) {
  return Object.freeze({
    /** Runs every step and returns each one's outcome. */
    async run(steps: PipelineStep[]): Promise<StepOutcome[]> {
      const outcomes: StepOutcome[] = [];
      let hasFailed = false;
      for (const step of steps) {
        if (hasFailed) {
          outcomes.push({ name: step.name, result: StepResult.skipped, durationSeconds: 0 });
          continue;
        }
        console.info(`\n=== ${step.name}`);
        const startedAt = dependencies.clock();
        const exitCode = await dependencies.shellDriver.run(step.command);
        const durationSeconds = Math.round((dependencies.clock() - startedAt) / 1000);
        hasFailed = exitCode !== 0;
        outcomes.push({ name: step.name, result: hasFailed ? StepResult.failed : StepResult.passed, durationSeconds });
      }
      return outcomes;
    },
  });
}
