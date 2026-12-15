// The document builder copies every field the grid needs from the database record to the index document.
import { describe, expect, it } from 'vitest';
import { ApplicationDocumentAdapter } from '../../src/applications/adapters/ApplicationDocumentAdapter.ts';
import { anApplicationRecord } from './ApplicationRecordBuilder.ts';

describe('ApplicationDocumentAdapter', () => {
  it('a document holds every field of its record, dates as ISO text', () => {
    const record = anApplicationRecord();

    const document = ApplicationDocumentAdapter.toDocument(record);

    expect(document).toEqual({
      id: 'app_9f3',
      organisation_id: 'org_0001',
      revision: 14,
      candidate_id: 'can_1',
      candidate_name: 'Awa Diallo',
      candidate_email: 'awa.diallo@example.com',
      job_id: 'job_1',
      job_title: 'Backend developer',
      department: 'Engineering',
      location: 'Montréal',
      stage: 'screening',
      status: 'rejected',
      rejection_reason: 'salary',
      owner_id: 'rec_1',
      source: 'referral',
      tags: ['bilingual', 'senior'],
      score: 82,
      applied_at: '2026-12-14T09:12:00.000Z',
      last_activity_at: '2026-12-15T10:00:00.000Z',
      updated_at: '2026-12-15T11:00:00.000Z',
    });
  });

  it('an application without a score keeps no score', () => {
    const record = anApplicationRecord({ score: null });

    const document = ApplicationDocumentAdapter.toDocument(record);

    expect(document.score).toBeNull();
  });
});
