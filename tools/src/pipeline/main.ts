// Composition root of the pipeline (base ADR 0012): runs every step in the pipeline container, then writes
// reports/ci-summary.md for the commit the launcher passed in.
import { mkdir, writeFile } from 'node:fs/promises';
import { PipelineSummaryAdapter } from './adapters/PipelineSummaryAdapter.ts';
import { pipelineSteps } from './constants/pipelineSteps.ts';
import { createShellDriver } from './drivers/ShellDriver.ts';
import { StepResult } from './models/PipelineRun.ts';
import { createPipelineService } from './services/PipelineService.ts';

const repositoryRoot = new URL('../../../', import.meta.url).pathname;
const pipelineService = createPipelineService({
  shellDriver: createShellDriver({ workingDirectory: repositoryRoot }),
  clock: () => Date.now(),
});

const stepOutcomes = await pipelineService.run(pipelineSteps);
// The images were built by the launcher before this container could start: it passes their build time.
const buildOutcome = {
  name: 'Images build',
  result: StepResult.passed,
  durationSeconds: Number(process.env.PIPELINE_BUILD_SECONDS ?? '0'),
};
const healthyStepIndex = stepOutcomes.findIndex((step) => step.name === 'Stack healthy');
const steps = [...stepOutcomes.slice(0, healthyStepIndex), buildOutcome, ...stepOutcomes.slice(healthyStepIndex)];
const summary = PipelineSummaryAdapter.toMarkdown({
  commit: process.env.PIPELINE_COMMIT ?? 'unknown',
  isWorktreeClean: process.env.PIPELINE_WORKTREE_CLEAN === 'true',
  finishedAt: new Date(),
  steps,
});

await mkdir(`${repositoryRoot}reports`, { recursive: true });
await writeFile(`${repositoryRoot}reports/ci-summary.md`, summary);
console.info(`\n${summary}`);
process.exitCode = steps.every((step) => step.result === StepResult.passed) ? 0 : 1;
