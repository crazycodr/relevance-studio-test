import { StepResult } from '../models/PipelineRun.ts';
import type { PipelineRun } from '../models/PipelineRun.ts';

/** Adapter from a pipeline run to `reports/ci-summary.md`, the evidence of one commit (base ADR 0012). */
export const PipelineSummaryAdapter = Object.freeze({
  /** Builds the Markdown summary of a run. */
  toMarkdown(run: PipelineRun): string {
    const hasPassed = run.steps.every((step) => step.result === StepResult.passed);
    const lines = [
      '# Pipeline summary',
      '',
      `- **Result**: ${hasPassed ? 'passed' : 'failed'}`,
      `- **Date**: ${run.finishedAt.toISOString().replace('T', ' ').slice(0, 16)} UTC`,
      `- **Commit**: \`${run.commit}\``,
      `- **Valid for this commit**: ${run.isWorktreeClean ? 'yes' : 'no, the working tree held uncommitted changes'}`,
      '',
      '| Step | Result | Duration |',
      '|---|---|---|',
      ...run.steps.map((step) => `| ${step.name} | ${step.result} | ${step.durationSeconds} s |`),
      '',
      'Reports of each suite: `reports/unit/`, `reports/integration/`, `reports/e2e/`.',
      '',
    ];
    return lines.join('\n');
  },
});
