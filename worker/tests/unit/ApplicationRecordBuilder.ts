import type { ApplicationRecord } from '../../src/applications/models/ApplicationRecord.ts';

/** Builds an application record, with any field given by the test. */
export function anApplicationRecord(fields: Partial<ApplicationRecord> = {}): ApplicationRecord {
  return {
    id: 'app_9f3',
    organisationId: 'org_0001',
    revision: 14,
    candidateId: 'can_1',
    candidateName: 'Awa Diallo',
    candidateEmail: 'awa.diallo@example.com',
    jobOpeningId: 'job_1',
    jobTitle: 'Backend developer',
    department: 'Engineering',
    location: 'Montréal',
    stage: 'screening',
    status: 'rejected',
    rejectionReason: 'salary',
    ownerId: 'rec_1',
    source: 'referral',
    tags: ['bilingual', 'senior'],
    score: 82,
    appliedAt: new Date('2026-12-14T09:12:00Z'),
    lastActivityAt: new Date('2026-12-15T10:00:00Z'),
    updatedAt: new Date('2026-12-15T11:00:00Z'),
    ...fields,
  };
}
