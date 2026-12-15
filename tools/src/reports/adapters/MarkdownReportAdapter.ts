import { TestResult } from '../models/TestReport.ts';
import type { TestReport } from '../models/TestReport.ts';

/** Adapter from a test report to its readable Markdown form (testing standard, TS-5). */
export const MarkdownReportAdapter = Object.freeze({
  /** Builds the Markdown report of one suite. */
  toMarkdown(report: TestReport): string {
    const tests = report.files.flatMap((file) => file.tests);
    const failed = tests.filter((test) => test.result === TestResult.failed).length;
    const lines = [
      `# ${report.suite} tests`,
      '',
      `- **Result**: ${failed === 0 ? 'passed' : 'failed'} (${tests.length - failed} of ${tests.length} passed)`,
      `- **Date**: ${report.date.toISOString().replace('T', ' ').slice(0, 16)} UTC`,
      `- **Commit**: \`${report.commit}\``,
      '',
      ...report.files.flatMap((file) => [
        `## ${file.path}`,
        '',
        file.purpose,
        '',
        '| Test | Result |',
        '|---|---|',
        ...file.tests.map((test) => `| ${test.name.replaceAll('|', '\\|')} | ${test.result} |`),
        '',
      ]),
    ];
    return lines.join('\n');
  },
});
