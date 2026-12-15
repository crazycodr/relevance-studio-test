import type { ApplicationRecord } from '../models/ApplicationRecord.ts';

/** One row of the application query, as the database driver returns it. */
export interface ApplicationRecordRow {
  id: string;
  organisation_id: string;
  revision: number;
  candidate_id: string;
  candidate_name: string;
  candidate_email: string;
  job_opening_id: string;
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
  applied_at: Date;
  last_activity_at: Date;
  updated_at: Date;
}

/** Adapter from a database row to the application record model. */
export const ApplicationRecordAdapter = Object.freeze({
  /** Builds the record of one row. */
  toRecord(row: ApplicationRecordRow): ApplicationRecord {
    return {
      id: row.id,
      organisationId: row.organisation_id,
      revision: row.revision,
      candidateId: row.candidate_id,
      candidateName: row.candidate_name,
      candidateEmail: row.candidate_email,
      jobOpeningId: row.job_opening_id,
      jobTitle: row.job_title,
      department: row.department,
      location: row.location,
      stage: row.stage,
      status: row.status,
      rejectionReason: row.rejection_reason,
      ownerId: row.owner_id,
      source: row.source,
      tags: row.tags,
      score: row.score,
      appliedAt: row.applied_at,
      lastActivityAt: row.last_activity_at,
      updatedAt: row.updated_at,
    };
  },
});
