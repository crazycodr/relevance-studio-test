import { XMLParser } from 'fast-xml-parser';
import { TestResult } from '../models/TestReport.ts';
import type { TestCase } from '../models/TestReport.ts';

interface JunitTestCase {
  '@_name': string;
  '@_classname'?: string;
  failure?: unknown;
  error?: unknown;
  skipped?: unknown;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  isArray: (name) => ['testsuite', 'testcase'].includes(name),
});

/** Adapter from a JUnit XML report to test cases grouped by file. */
export const JunitReportAdapter = Object.freeze({
  /** Reads the test cases of a JUnit XML document, keyed by the file each one belongs to. */
  toTestCasesByFile(xml: string): Map<string, TestCase[]> {
    // Safe: JUnit XML has this shape; missing parts read as empty below.
    const document = parser.parse(xml) as { testsuites?: { testsuite?: { '@_name': string; testcase?: JunitTestCase[] }[] } };
    const byFile = new Map<string, TestCase[]>();
    for (const suite of document.testsuites?.testsuite ?? []) {
      for (const testCase of suite.testcase ?? []) {
        const file = testCase['@_classname'] ?? suite['@_name'];
        const tests = byFile.get(file) ?? [];
        tests.push({ name: testCase['@_name'], result: toResult(testCase) });
        byFile.set(file, tests);
      }
    }
    return byFile;
  },
});

function toResult(testCase: JunitTestCase): TestResult {
  if (testCase.failure !== undefined || testCase.error !== undefined) {
    return TestResult.failed;
  }
  return testCase.skipped === undefined ? TestResult.passed : TestResult.skipped;
}
