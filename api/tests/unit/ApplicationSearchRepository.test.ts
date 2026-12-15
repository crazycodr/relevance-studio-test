// Pages are read from the search index by search_after: one extra row tells whether a next page exists.
import { describe, expect, it } from 'vitest';
import { createApplicationSearchRepository } from '../../src/applications/repositories/ApplicationSearchRepository.ts';
import { ApplicationSearchUnavailable } from '../../src/applications/errors/ApplicationListErrors.ts';
import { SearchDriverFailure } from '../../src/common/drivers/SearchDriver.ts';
import type { SearchDriver, SearchRequest, SearchResult } from '../../src/common/drivers/SearchDriver.ts';

function aDocument(sequence: number) {
  return {
    id: `app_${sequence}`,
    revision: 1,
    candidate_name: 'Awa Diallo',
    job_title: 'Backend developer',
    department: 'Engineering',
    location: 'Montréal',
    stage: 'screening',
    status: 'new',
    applied_at: '2026-11-30T10:00:00.000Z',
    score: 82,
  };
}

function aSearchDriver(hitCount: number, requests: SearchRequest[] = []): SearchDriver {
  return {
    search(request: SearchRequest): Promise<SearchResult> {
      requests.push(request);
      const hits = Array.from({ length: Math.min(hitCount, request.size) }, (_value, i) => ({
        id: `app_${i}`,
        source: aDocument(i),
        sortValues: [1000 - i, `app_${i}`],
      }));
      return Promise.resolve({
        hits,
        total: request.trackTotalHits === false ? undefined : { value: hitCount, isExact: true },
      });
    },
    isAvailable: () => Promise.resolve(true),
  };
}

function aRepository(searchDriver: SearchDriver) {
  return createApplicationSearchRepository({ searchDriver, indexName: 'applications' });
}

describe('ApplicationSearchRepository', () => {
  it('a page followed by more rows gives the position of its last row', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage({ organisationId: 'org_0001', limit: 2, after: undefined });

    expect(page.nextPosition).toEqual({ organisationId: 'org_0001', sortValues: [999, 'app_1'] });
  });

  it('a page holds no more rows than its limit', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage({ organisationId: 'org_0001', limit: 2, after: undefined });

    expect(page.applications.map((application) => application.id)).toEqual(['app_0', 'app_1']);
  });

  it('the last page gives no next position', async () => {
    const repository = aRepository(aSearchDriver(2));

    const page = await repository.getPage({ organisationId: 'org_0001', limit: 2, after: undefined });

    expect(page.nextPosition).toBeUndefined();
  });

  it('a new search counts the total', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage({ organisationId: 'org_0001', limit: 2, after: undefined });

    expect(page.total).toEqual({ value: 5, isExact: true });
  });

  it('a next page does not count the total again', async () => {
    const requests: SearchRequest[] = [];
    const repository = aRepository(aSearchDriver(5, requests));

    await repository.getPage({
      organisationId: 'org_0001',
      limit: 2,
      after: { organisationId: 'org_0001', sortValues: [999, 'app_1'] },
    });

    expect(requests[0]?.trackTotalHits).toBe(false);
  });

  it('every search is limited to the organisation asked for', async () => {
    const requests: SearchRequest[] = [];
    const repository = aRepository(aSearchDriver(5, requests));

    await repository.getPage({ organisationId: 'org_0042', limit: 2, after: undefined });

    expect(requests[0]?.query).toEqual({ bool: { filter: [{ term: { organisation_id: 'org_0042' } }] } });
  });

  it('a search index that does not answer makes the list unavailable', async () => {
    const failingDriver: SearchDriver = {
      search: () => Promise.reject(new SearchDriverFailure('down')),
      isAvailable: () => Promise.resolve(false),
    };
    const repository = aRepository(failingDriver);

    const read = repository.getPage({ organisationId: 'org_0001', limit: 2, after: undefined });

    await expect(read).rejects.toThrow(ApplicationSearchUnavailable);
  });
});
