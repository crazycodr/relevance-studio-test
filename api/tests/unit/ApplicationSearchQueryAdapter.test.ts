// The criteria of a view become one search of the application index, always scoped to the organisation, with a sort
// that ends on the ID so the order is total.
import { describe, expect, it } from 'vitest';
import { ApplicationSearchQueryAdapter } from '../../src/applications/adapters/ApplicationSearchQueryAdapter.ts';
import { SortDirection } from '../../src/applications/enums/SortDirection.ts';
import type { ApplicationCriteria } from '../../src/applications/models/ApplicationCriteria.ts';
import type { ApplicationSearch } from '../../src/applications/models/ApplicationSearch.ts';
import { aCriteria } from './ApplicationCriteriaBuilder.ts';

function aSearch(criteria: Partial<ApplicationCriteria>, fields: Partial<ApplicationSearch> = {}): ApplicationSearch {
  return {
    organisationId: 'org_0001',
    criteria: aCriteria(criteria),
    limit: 100,
    relevanceOrigin: '2026-12-15T17:00:00.000Z',
    afterSortValues: undefined,
    ...fields,
  };
}

function filtersOf(search: ApplicationSearch): unknown {
  const { query } = ApplicationSearchQueryAdapter.toQuery(search);
  return query.bool?.filter;
}

describe('ApplicationSearchQueryAdapter', () => {
  it('the default view is the organisation, newest first, then by ID', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({}));

    expect({ query: query.query, sort: query.sort }).toEqual({
      query: { bool: { filter: [{ term: { organisation_id: 'org_0001' } }], must: [] } },
      sort: [{ applied_at: 'desc' }, { id: 'asc' }],
    });
  });

  it('a list filter on a field without facet narrows the query', () => {
    const filters = filtersOf(aSearch({ anyOf: { owner_id: ['rec_1', 'rec_2'] } }));

    expect(filters).toContainEqual({ terms: { owner_id: ['rec_1', 'rec_2'] } });
  });

  it('a list filter on a facet field narrows the hits after the facets are counted', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({ anyOf: { status: ['new'] } }));

    expect(query.postFilter).toEqual({ bool: { filter: [{ terms: { status: ['new'] } }] } });
  });

  it('a facet is counted with every filter but its own', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({ anyOf: { status: ['new'], stage: ['offer'] } }));

    expect(query.aggregations?.status?.filter).toEqual({ bool: { filter: [{ terms: { stage: ['offer'] } }] } });
  });

  it('a next page counts no facets', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({}, { afterSortValues: [1, 'app_1'] }));

    expect(query.aggregations).toBeUndefined();
  });

  it('each tag is required', () => {
    const filters = filtersOf(aSearch({ allTags: ['bilingual', 'senior'] }));

    expect(filters).toEqual(expect.arrayContaining([{ term: { tags: 'bilingual' } }, { term: { tags: 'senior' } }]));
  });

  it('a candidate name prefix matches the folded name, whatever its accents and case', () => {
    const filters = filtersOf(aSearch({ candidateNamePrefix: 'Chloé T' }));

    expect(filters).toContainEqual({ prefix: { 'candidate_name.folded': 'chloe t' } });
  });

  it('a date range includes both ends', () => {
    const range = { from: '2026-01-01T00:00:00.000Z', to: '2026-06-30T00:00:00.000Z' };

    const filters = filtersOf(aSearch({ dateRanges: { last_activity_at: range } }));

    expect(filters).toContainEqual({ range: { last_activity_at: { gte: range.from, lte: range.to } } });
  });

  it('a score range with one end leaves the other open', () => {
    const filters = filtersOf(aSearch({ scoreRange: { from: 70, to: undefined } }));

    expect(filters).toContainEqual({ range: { score: { gte: 70, lte: undefined } } });
  });

  it('a search text weighs the candidate name, then the job title, then the tags', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({ text: 'awa', sort: { field: 'relevance' } }));

    expect(JSON.stringify(query.query)).toMatch(/"boost":5.*"boost":4.*"boost":3.*"boost":2/);
  });

  it('a search text tolerates typing mistakes in the name and the job title', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({ text: 'dialo', sort: { field: 'relevance' } }));

    expect(JSON.stringify(query.query).match(/"fuzziness":"AUTO"/g)).toHaveLength(2);
  });

  it('a search text favours recent, active applications without overtaking a better match', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({ text: 'awa', sort: { field: 'relevance' } }));

    expect(query.query).toMatchObject({
      function_score: { functions: [{ weight: 1 }, { weight: 0.15 }, { weight: 0.15 }], boost_mode: 'multiply' },
    });
  });

  it('recency is measured from the origin of the search, not from the time of each page', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({ text: 'awa', sort: { field: 'relevance' } }));

    expect(JSON.stringify(query.query)).toContain('"origin":"2026-12-15T17:00:00.000Z"');
  });

  it('relevance sorts best match first, then by ID', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({ text: 'awa', sort: { field: 'relevance' } }));

    expect(query.sort).toEqual([{ _score: { order: 'desc' } }, { id: 'asc' }]);
  });

  it('a search text sorted on another field still carries the relevance of each row', () => {
    const query = ApplicationSearchQueryAdapter.toQuery(
      aSearch({ text: 'awa', sort: { field: 'applied_at', direction: SortDirection.ascending } }),
    );

    expect(query.trackScores).toBe(true);
  });

  it.each([
    ['job_title', 'job_title.keyword'],
    ['candidate_name', 'candidate_name.folded'],
    ['stage', 'stage'],
  ] as const)('a sort on %s reads %s', (field, indexField) => {
    const query = ApplicationSearchQueryAdapter.toQuery(
      aSearch({ sort: { field, direction: SortDirection.ascending } }),
    );

    expect(query.sort[0]).toEqual({ [indexField]: 'asc' });
  });

  it.each([
    [SortDirection.descending, -1],
    [SortDirection.ascending, 101],
  ])('a %s sort on score puts applications without a score last', (direction, missing) => {
    const query = ApplicationSearchQueryAdapter.toQuery(aSearch({ sort: { field: 'score', direction } }));

    expect(query.sort[0]).toEqual({ score: { order: direction, missing } });
  });
});
