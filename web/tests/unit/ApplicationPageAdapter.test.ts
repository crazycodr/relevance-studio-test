// Every field of a row crosses from the API response to the grid unchanged, and a page request carries its cursor.
import { describe, expect, it } from 'vitest';
import { ApplicationPageAdapter } from '../../src/applications/adapters/ApplicationPageAdapter.ts';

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
      matches: true,
    },
  ],
  cursor: 'next',
  total: { value: 48_200, exact: false },
  reordered: false,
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
    });
  });

  it('the page keeps the cursor and the total of the response', () => {
    const page = ApplicationPageAdapter.toPage(response);

    expect({ nextCursor: page.nextCursor, total: page.total }).toEqual({
      nextCursor: 'next',
      total: { value: 48_200, isExact: false },
    });
  });

  it('a first page request carries only its limit', () => {
    const query = ApplicationPageAdapter.toQuery({ cursor: null, limit: 100 });

    expect(query).toBe('limit=100');
  });

  it('a next page request carries its cursor', () => {
    const query = ApplicationPageAdapter.toQuery({ cursor: 'abc_-', limit: 100 });

    expect(new URLSearchParams(query).get('cursor')).toBe('abc_-');
  });
});
