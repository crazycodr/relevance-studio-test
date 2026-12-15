import type { ApplicationDocument } from '../models/ApplicationDocument.ts';
import type { ApplicationRecord } from '../models/ApplicationRecord.ts';

/** Adapter from an application record of the database to its document in the search index. */
export const ApplicationDocumentAdapter = Object.freeze({
  /** Builds the full document of one application. */
  toDocument(record: ApplicationRecord): ApplicationDocument {
    return {
      id: record.id,
      organisation_id: record.organisationId,
      revision: record.revision,
      candidate_id: record.candidateId,
      candidate_name: record.candidateName,
      candidate_email: record.candidateEmail,
      job_id: record.jobOpeningId,
      job_title: record.jobTitle,
      department: record.department,
      location: record.location,
      stage: record.stage,
      status: record.status,
      rejection_reason: record.rejectionReason,
      owner_id: record.ownerId,
      source: record.source,
      tags: record.tags,
      score: record.score,
      applied_at: record.appliedAt.toISOString(),
      last_activity_at: record.lastActivityAt.toISOString(),
      updated_at: record.updatedAt.toISOString(),
    };
  },
});
