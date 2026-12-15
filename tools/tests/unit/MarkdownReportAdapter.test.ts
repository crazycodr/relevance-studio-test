// The readable report of a suite shows its result, its commit, and each test file with what it checks.
import { describe, expect, it } from 'vitest';
import { MarkdownReportAdapter } from '../../src/reports/adapters/MarkdownReportAdapter.ts';
import type { TestReport } from '../../src/reports/models/TestReport.ts';

function aReport(fields: Partial<TestReport> = {}): TestReport {
  return {
    suite: 'unit',
    commit: 'abc123',
    date: new Date('2026-12-15T16:05:00Z'),
    files: [
      {
        path: 'api/tests/unit/Cursor.test.ts',
        purpose: 'The cursor carries a position.',
        tests: [{ name: 'a cursor reads back', result: 'passed' }],
      },
    ],
    ...fields,
  };
}

describe('MarkdownReportAdapter', () => {
  it('a suite whose tests all pass is reported as passed with its count', () => {
    const markdown = MarkdownReportAdapter.toMarkdown(aReport());

    expect(markdown).toContain('- **Result**: passed (1 of 1 passed)');
  });

  it('a suite with a failed test is reported as failed', () => {
    const report = aReport({
      files: [{ path: 'file.test.ts', purpose: '', tests: [{ name: 'breaks', result: 'failed' }] }],
    });

    const markdown = MarkdownReportAdapter.toMarkdown(report);

    expect(markdown).toContain('- **Result**: failed (0 of 1 passed)');
  });

  it('each file shows what it checks', () => {
    const markdown = MarkdownReportAdapter.toMarkdown(aReport());

    expect(markdown).toContain('## api/tests/unit/Cursor.test.ts\n\nThe cursor carries a position.');
  });

  it('a test name with a pipe does not break the table', () => {
    const report = aReport({
      files: [{ path: 'file.test.ts', purpose: '', tests: [{ name: 'a | b', result: 'passed' }] }],
    });

    const markdown = MarkdownReportAdapter.toMarkdown(report);

    expect(markdown).toContain('| a \\| b | passed |');
  });
});
