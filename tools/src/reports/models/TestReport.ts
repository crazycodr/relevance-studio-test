export const TestResult = Object.freeze({ passed: 'passed', failed: 'failed', skipped: 'skipped' } as const);
export type TestResult = (typeof TestResult)[keyof typeof TestResult];

export interface TestCase {
  name: string;
  result: TestResult;
}

export interface TestFile {
  path: string;
  /** What the file checks: the first comment line of the test file. */
  purpose: string;
  tests: TestCase[];
}

/** The results of one test suite, read from its JUnit XML. */
export interface TestReport {
  suite: string;
  commit: string;
  date: Date;
  files: TestFile[];
}
