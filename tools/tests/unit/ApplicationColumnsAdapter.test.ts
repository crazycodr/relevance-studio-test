// An application's fields reach the columns of the bulk insert in the order of its statement (TS-14).
import { describe, expect, it } from 'vitest';
import { ApplicationColumnsAdapter } from '../../src/seed/adapters/ApplicationColumnsAdapter.ts';

const appliedAt = new Date('2026-11-30T10:00:00Z');
const lastActivityAt = new Date('2026-12-01T10:00:00Z');

describe('ApplicationColumnsAdapter', () => {
  it('each field of an application lands in its column, tags as one JSON array', () => {
    const columns = ApplicationColumnsAdapter.toColumns([
      {
        id: 'app_1',
        organisationId: 'org_1',
        candidateId: 'can_1',
        jobOpeningId: 'job_1',
        ownerId: 'rec_1',
        stage: 'interview',
        status: 'rejected',
        rejectionReason: 'salary',
        source: 'referral',
        tags: ['bilingual', 'senior'],
        score: 77,
        appliedAt,
        lastActivityAt,
      },
    ]);

    expect(columns).toEqual([
      ['app_1'],
      ['org_1'],
      ['can_1'],
      ['job_1'],
      ['rec_1'],
      ['interview'],
      ['rejected'],
      ['salary'],
      ['referral'],
      ['["bilingual","senior"]'],
      [77],
      [appliedAt],
      [lastActivityAt],
    ]);
  });
});
