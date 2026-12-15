// Every column of the indexing query reaches the application record (TS-14).
import { describe, expect, it } from 'vitest';
import { ApplicationRecordAdapter } from '../../src/applications/adapters/ApplicationRecordAdapter.ts';
import { anApplicationRecord } from './ApplicationRecordBuilder.ts';

describe('ApplicationRecordAdapter', () => {
  it('a database row becomes the record with every field', () => {
    const expected = anApplicationRecord();

    const record = ApplicationRecordAdapter.toRecord({
      id: expected.id,
      organisation_id: expected.organisationId,
      revision: expected.revision,
      candidate_id: expected.candidateId,
      candidate_name: expected.candidateName,
      candidate_email: expected.candidateEmail,
      job_opening_id: expected.jobOpeningId,
      job_title: expected.jobTitle,
      department: expected.department,
      location: expected.location,
      stage: expected.stage,
      status: expected.status,
      rejection_reason: expected.rejectionReason,
      owner_id: expected.ownerId,
      source: expected.source,
      tags: expected.tags,
      score: expected.score,
      applied_at: expected.appliedAt,
      last_activity_at: expected.lastActivityAt,
      updated_at: expected.updatedAt,
    });

    expect(record).toEqual(expected);
  });
});
