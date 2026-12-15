/** The result of one test. */
export const TestResult = Object.freeze({ passed: 'passed', failed: 'failed', skipped: 'skipped' } as const);
export type TestResult = (typeof TestResult)[keyof typeof TestResult];
