// Pages are read from the search index by search_after: one extra row tells whether a next page exists.
import { describe, expect, it } from 'vitest';
import { createApplicationSearchRepository } from '../../src/applications/repositories/ApplicationSearchRepository.ts';
import { ApplicationSearchUnavailable } from '../../src/applications/errors/ApplicationListErrors.ts';
import { SearchDriverFailure } from '../../src/common/drivers/SearchDriver.ts';
import type { SearchDriver, SearchRequest, SearchResult } from '../../src/common/drivers/SearchDriver.ts';
import type { ApplicationSearch } from '../../src/applications/models/ApplicationSearch.ts';
import { aCriteria } from './ApplicationCriteriaBuilder.ts';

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
        score: request.trackScores ? 10 - i : null,
        sortValues: [1000 - i, `app_${i}`],
      }));
      return Promise.resolve({
        hits,
        total: request.trackTotalHits === false ? undefined : { value: hitCount, isExact: true },
        aggregations: request.aggregations === undefined ? undefined : anAggregationAnswer(),
      });
    },
    isAvailable: () => Promise.resolve(true),
  };
}

function anAggregationAnswer() {
  const empty = { doc_count: 0, values: { buckets: [] } };
  return {
    stage: empty,
    status: { doc_count: 5, values: { buckets: [{ key: 'new', doc_count: 5 }] } },
    department: empty,
    source: empty,
  };
}

function aSearch(fields: Partial<ApplicationSearch> = {}): ApplicationSearch {
  return {
    organisationId: 'org_0001',
    criteria: aCriteria(),
    limit: 2,
    relevanceOrigin: '2026-12-15T17:00:00.000Z',
    afterSortValues: undefined,
    ...fields,
  };
}

function aRepository(searchDriver: SearchDriver) {
  return createApplicationSearchRepository({ searchDriver, indexName: 'applications' });
}

describe('ApplicationSearchRepository', () => {
  it('a page followed by more rows gives the position of its last row', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage(aSearch());

    expect(page.nextPosition).toEqual({
      organisationId: 'org_0001',
      criteria: aCriteria(),
      relevanceOrigin: '2026-12-15T17:00:00.000Z',
      sortValues: [999, 'app_1'],
    });
  });

  it('a page holds no more rows than its limit', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage(aSearch());

    expect(page.applications.map((application) => application.id)).toEqual(['app_0', 'app_1']);
  });

  it('the last page gives no next position', async () => {
    const repository = aRepository(aSearchDriver(2));

    const page = await repository.getPage(aSearch());

    expect(page.nextPosition).toBeUndefined();
  });

  it('a new search counts the total', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage(aSearch());

    expect(page.total).toEqual({ value: 5, isExact: true });
  });

  it('a next page does not count the total again', async () => {
    const requests: SearchRequest[] = [];
    const repository = aRepository(aSearchDriver(5, requests));

    await repository.getPage(aSearch({ afterSortValues: [999, 'app_1'] }));

    expect(requests[0]?.trackTotalHits).toBe(false);
  });

  it('every search is limited to the organisation asked for', async () => {
    const requests: SearchRequest[] = [];
    const repository = aRepository(aSearchDriver(5, requests));

    await repository.getPage(aSearch({ organisationId: 'org_0042' }));

    expect(requests[0]?.query).toEqual({ bool: { filter: [{ term: { organisation_id: 'org_0042' } }], must: [] } });
  });

  it('a new search counts the facets', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage(aSearch());

    expect(page.facets?.status).toEqual({ new: 5 });
  });

  it('a row of a search text carries its relevance', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage(
      aSearch({ criteria: aCriteria({ text: 'awa', sort: { field: 'relevance' } }) }),
    );

    expect(page.applications[0]?.relevance).toBe(10);
  });

  it('a row without search text has no relevance', async () => {
    const repository = aRepository(aSearchDriver(5));

    const page = await repository.getPage(aSearch());

    expect(page.applications[0]?.relevance).toBeNull();
  });

  it('a search index that does not answer makes the list unavailable', async () => {
    const failingDriver: SearchDriver = {
      search: () => Promise.reject(new SearchDriverFailure('down')),
      isAvailable: () => Promise.resolve(false),
    };
    const repository = aRepository(failingDriver);

    const read = repository.getPage(aSearch());

    await expect(read).rejects.toThrow(ApplicationSearchUnavailable);
  });
});
