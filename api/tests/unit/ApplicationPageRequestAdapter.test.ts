// A page request becomes the search it asks for: a limit between 1 and 200, and either new search parameters or a
// cursor that carries them, never both.
import { describe, expect, it } from 'vitest';
import { ApplicationCursorAdapter } from '../../src/applications/adapters/ApplicationCursorAdapter.ts';
import { ApplicationPageRequestAdapter } from '../../src/applications/adapters/ApplicationPageRequestAdapter.ts';
import {
  CursorWithParameters,
  InvalidLimit,
  UnsupportedFilter,
} from '../../src/applications/errors/ApplicationListErrors.ts';
import type { ApplicationListPosition } from '../../src/applications/models/ApplicationListPosition.ts';
import { aCriteria } from './ApplicationCriteriaBuilder.ts';

const position: ApplicationListPosition = {
  organisationId: 'org_0001',
  criteria: aCriteria({ anyOf: { status: ['hired'] } }),
  sortValues: [1, 'app_1'],
};

describe('ApplicationPageRequestAdapter', () => {
  it('a request without a limit asks for 100 rows', () => {
    const search = ApplicationPageRequestAdapter.toSearch({ organisationId: 'org_0001', query: {} });

    expect(search.limit).toBe(100);
  });

  it('a request without a cursor is a new search of its parameters', () => {
    const search = ApplicationPageRequestAdapter.toSearch({ organisationId: 'org_0001', query: { status: 'hired' } });

    expect(search).toEqual({
      organisationId: 'org_0001',
      criteria: aCriteria({ anyOf: { status: ['hired'] } }),
      limit: 100,
      afterSortValues: undefined,
    });
  });

  it('a request with a cursor continues the search of the cursor after its position', () => {
    const cursor = ApplicationCursorAdapter.toCursor(position);

    const search = ApplicationPageRequestAdapter.toSearch({
      organisationId: 'org_0001',
      query: { cursor, limit: '50' },
    });

    expect(search).toEqual({
      organisationId: 'org_0001',
      criteria: position.criteria,
      limit: 50,
      afterSortValues: [1, 'app_1'],
    });
  });

  it('a cursor sent with other search parameters is refused', () => {
    const cursor = ApplicationCursorAdapter.toCursor(position);

    const read = () =>
      ApplicationPageRequestAdapter.toSearch({ organisationId: 'org_0001', query: { cursor, status: 'new' } });

    expect(read).toThrow(CursorWithParameters);
  });

  it('a filter given twice reads as a list', () => {
    const search = ApplicationPageRequestAdapter.toSearch({
      organisationId: 'org_0001',
      query: { status: ['new', 'hired'] },
    });

    expect(search.criteria.anyOf).toEqual({ status: ['hired', 'new'] });
  });

  it('a parameter outside the allow-list is refused', () => {
    const read = () => ApplicationPageRequestAdapter.toSearch({ organisationId: 'org_0001', query: { page: '3' } });

    expect(read).toThrow(UnsupportedFilter);
  });

  it.each(['0', '201', '2.5', 'many'])('a limit of %s is refused', (limit) => {
    const read = () => ApplicationPageRequestAdapter.toSearch({ organisationId: 'org_0001', query: { limit } });

    expect(read).toThrow(InvalidLimit);
  });
});
