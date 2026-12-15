// Every field of a row crosses from the API response to the grid unchanged, a first page request carries the
// criteria, and a next page request carries its cursor alone.
import { describe, expect, it } from 'vitest';
import { ApplicationPageAdapter } from '../../src/applications/adapters/ApplicationPageAdapter.ts';
import { noApplicationCriteria } from '../../src/applications/models/ApplicationCriteria.ts';

const facets = { stage: { screening: 3 }, status: { new: 3 }, department: { Engineering: 3 }, source: {} };

const response = {
  rows: [
    {
      id: 'app_9f3',
      revision: 14,
      candidate_name: 'Awa Diallo',
      job_title: 'Backend developer',
      department: 'Engineering',
      location: 'Montréal',
      stage: 'screening',
      status: 'new',
      applied_at: '2026-12-14T09:12:00Z',
      score: 82,
      relevance: 11.4,
      matches: true,
    },
  ],
  cursor: 'next',
  total: { value: 48_200, exact: false },
  facets,
  reordered: false,
};

const criteria = {
  text: ' awa ',
  filters: { status: 'new', stage: '', department: 'Engineering', source: '' },
  sort: '-score',
};

describe('ApplicationPageAdapter', () => {
  it('a row of the grid holds every field of the response row', () => {
    const page = ApplicationPageAdapter.toPage(response);

    expect(page.rows[0]).toEqual({
      id: 'app_9f3',
      revision: 14,
      candidateName: 'Awa Diallo',
      jobTitle: 'Backend developer',
      department: 'Engineering',
      location: 'Montréal',
      stage: 'screening',
      status: 'new',
      appliedAt: '2026-12-14T09:12:00Z',
      score: 82,
      relevance: 11.4,
    });
  });

  it('the page keeps the cursor, the total and the facets of the response', () => {
    const page = ApplicationPageAdapter.toPage(response);

    expect({ nextCursor: page.nextCursor, total: page.total, facets: page.facets }).toEqual({
      nextCursor: 'next',
      total: { value: 48_200, isExact: false },
      facets,
    });
  });

  it('a first page request without criteria carries only its limit', () => {
    const query = ApplicationPageAdapter.toQuery({ criteria: noApplicationCriteria, cursor: null, limit: 100 });

    expect(query).toBe('limit=100');
  });

  it('a first page request carries the search text, the chosen filters and the sort', () => {
    const query = ApplicationPageAdapter.toQuery({ criteria, cursor: null, limit: 100 });

    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      limit: '100',
      q: 'awa',
      status: 'new',
      department: 'Engineering',
      sort: '-score',
    });
  });

  it('a next page request carries its cursor and no criteria', () => {
    const query = ApplicationPageAdapter.toQuery({ criteria, cursor: 'abc_-', limit: 100 });

    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({ limit: '100', cursor: 'abc_-' });
  });
});
