export const StepResult = Object.freeze({ passed: 'passed', failed: 'failed', skipped: 'skipped' } as const);
export type StepResult = (typeof StepResult)[keyof typeof StepResult];

export interface PipelineStep {
  name: string;
  /** A shell command run from the repository root. */
  command: string;
}

export interface StepOutcome {
  name: string;
  result: StepResult;
  durationSeconds: number;
}

/** One run of the pipeline, for one commit. */
export interface PipelineRun {
  commit: string;
  isWorktreeClean: boolean;
  finishedAt: Date;
  steps: StepOutcome[];
}
