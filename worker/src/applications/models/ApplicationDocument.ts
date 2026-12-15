/** The denormalised document of one application in the search index: everything the grid shows, filters or sorts. */
export interface ApplicationDocument {
  id: string;
  organisation_id: string;
  revision: number;
  candidate_id: string;
  candidate_name: string;
  candidate_email: string;
  job_id: string;
  job_title: string;
  department: string;
  location: string;
  stage: string;
  status: string;
  rejection_reason: string | null;
  owner_id: string;
  source: string;
  tags: string[];
  score: number | null;
  applied_at: string;
  last_activity_at: string;
  updated_at: string;
}
