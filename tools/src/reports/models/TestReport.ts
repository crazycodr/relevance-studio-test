import type { TestResult } from '../enums/TestResult.ts';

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
