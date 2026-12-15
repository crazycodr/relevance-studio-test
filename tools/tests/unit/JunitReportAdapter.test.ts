// JUnit XML from Vitest and Playwright is read into test cases grouped by file, with their result.
import { describe, expect, it } from 'vitest';
import { JunitReportAdapter } from '../../src/reports/adapters/JunitReportAdapter.ts';

const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<testsuites name="vitest tests" tests="3" failures="1">
  <testsuite name="api/tests/unit/a.test.ts" tests="2">
    <testcase classname="api/tests/unit/a.test.ts" name="passes" time="0.01"></testcase>
    <testcase classname="api/tests/unit/a.test.ts" name="fails" time="0.01"><failure message="boom"/></testcase>
  </testsuite>
  <testsuite name="web/tests/unit/b.test.ts" tests="1">
    <testcase classname="web/tests/unit/b.test.ts" name="is skipped" time="0"><skipped/></testcase>
  </testsuite>
</testsuites>`;

describe('JunitReportAdapter', () => {
  it('test cases are grouped by the file they belong to', () => {
    const byFile = JunitReportAdapter.toTestCasesByFile(xml);

    expect([...byFile.keys()]).toEqual(['api/tests/unit/a.test.ts', 'web/tests/unit/b.test.ts']);
  });

  it('each test case carries its result', () => {
    const byFile = JunitReportAdapter.toTestCasesByFile(xml);

    expect(byFile.get('api/tests/unit/a.test.ts')).toEqual([
      { name: 'passes', result: 'passed' },
      { name: 'fails', result: 'failed' },
    ]);
  });

  it('a skipped test case is reported as skipped', () => {
    const byFile = JunitReportAdapter.toTestCasesByFile(xml);

    expect(byFile.get('web/tests/unit/b.test.ts')).toEqual([{ name: 'is skipped', result: 'skipped' }]);
  });
});
