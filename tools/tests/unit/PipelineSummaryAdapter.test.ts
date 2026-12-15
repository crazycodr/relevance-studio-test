// The pipeline summary names its commit, says whether it is valid for it, and lists each step's result.
import { describe, expect, it } from 'vitest';
import { PipelineSummaryAdapter } from '../../src/pipeline/adapters/PipelineSummaryAdapter.ts';
import type { PipelineRun } from '../../src/pipeline/models/PipelineRun.ts';

function aRun(fields: Partial<PipelineRun> = {}): PipelineRun {
  return {
    commit: '0123456789abcdef0123456789abcdef01234567',
    isWorktreeClean: true,
    finishedAt: new Date('2026-12-15T16:05:00Z'),
    steps: [
      { name: 'Lint and formatting', result: 'passed', durationSeconds: 12 },
      { name: 'Unit tests', result: 'passed', durationSeconds: 4 },
    ],
    ...fields,
  };
}

describe('PipelineSummaryAdapter', () => {
  it('a run whose steps all passed is reported as passed', () => {
    const summary = PipelineSummaryAdapter.toMarkdown(aRun());

    expect(summary).toContain('- **Result**: passed');
  });

  it('a run with a failed step is reported as failed', () => {
    const run = aRun({ steps: [{ name: 'Unit tests', result: 'failed', durationSeconds: 3 }] });

    const summary = PipelineSummaryAdapter.toMarkdown(run);

    expect(summary).toContain('- **Result**: failed');
  });

  it('the summary names the full commit it ran on', () => {
    const summary = PipelineSummaryAdapter.toMarkdown(aRun());

    expect(summary).toContain('- **Commit**: `0123456789abcdef0123456789abcdef01234567`');
  });

  it('a run on a working tree with uncommitted changes is not valid for its commit', () => {
    const summary = PipelineSummaryAdapter.toMarkdown(aRun({ isWorktreeClean: false }));

    expect(summary).toContain('- **Valid for this commit**: no, the working tree held uncommitted changes');
  });

  it('each step is listed with its result and duration', () => {
    const summary = PipelineSummaryAdapter.toMarkdown(aRun());

    expect(summary).toContain('| Lint and formatting | passed | 12 s |');
  });
});
