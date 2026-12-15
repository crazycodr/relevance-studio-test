import type { components } from '../../common/contract/openapi.generated.ts';

export type ApplicationStage = components['schemas']['ApplicationStage'];
export type ApplicationStatus = components['schemas']['ApplicationStatus'];

/** One application as a row of the grid shows it. */
export interface ApplicationRow {
  id: string;
  revision: number;
  candidateName: string;
  jobTitle: string;
  department: string;
  location: string;
  stage: ApplicationStage;
  status: ApplicationStatus;
  appliedAt: string;
  score: number | null;
  /** Relevance for the search text; null without one. */
  relevance: number | null;
}
