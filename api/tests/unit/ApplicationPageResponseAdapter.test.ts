// Every field of a row crosses from the index document to the response unchanged (testing standard, TS-14).
import { describe, expect, it } from 'vitest';
import { ApplicationHitAdapter } from '../../src/applications/adapters/ApplicationHitAdapter.ts';
import { ApplicationPageResponseAdapter } from '../../src/applications/adapters/ApplicationPageResponseAdapter.ts';
import type { ApplicationPage } from '../../src/applications/models/ApplicationPage.ts';

const document = {
  id: 'app_9f3',
  revision: 14,
  candidate_name: 'Awa Diallo',
  job_title: 'Backend developer',
  department: 'Engineering',
  location: 'Montréal',
  stage: 'screening',
  status: 'new',
  applied_at: '2026-12-14T09:12:00.000Z',
  score: 82,
};

function aPage(fields: Partial<ApplicationPage> = {}): ApplicationPage {
  return { applications: [], nextPosition: undefined, total: undefined, facets: undefined, ...fields };
}

describe('ApplicationPageResponseAdapter', () => {
  it('a row of the response holds every field of its index document and its relevance', () => {
    const page = aPage({ applications: [ApplicationHitAdapter.toApplication(document, 11.4)] });

    const response = ApplicationPageResponseAdapter.toResponse(page);

    expect(response.rows[0]).toEqual({ ...document, relevance: 11.4, matches: true });
  });

  it('the last page has no cursor', () => {
    const response = ApplicationPageResponseAdapter.toResponse(aPage());

    expect(response.cursor).toBeNull();
  });

  it('a total beyond the exact count says it is a lower bound', () => {
    const response = ApplicationPageResponseAdapter.toResponse(aPage({ total: { value: 10_000, isExact: false } }));

    expect(response.total).toEqual({ value: 10_000, exact: false });
  });

  it('the facets of a first page are answered as counted', () => {
    const facets = { stage: { screening: 3 }, status: { new: 2, hired: 1 }, department: {}, source: { referral: 3 } };

    const response = ApplicationPageResponseAdapter.toResponse(aPage({ facets }));

    expect(response.facets).toEqual(facets);
  });

  it('a next page carries no facets', () => {
    const response = ApplicationPageResponseAdapter.toResponse(aPage());

    expect(response.facets).toBeUndefined();
  });
});
