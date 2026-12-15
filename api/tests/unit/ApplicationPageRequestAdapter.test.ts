// A page request becomes the search it asks for: a limit between 1 and 200, and the position of its cursor.
import { describe, expect, it } from 'vitest';
import type { ApplicationListPosition } from '../../src/applications/models/ApplicationListPosition.ts';
import { ApplicationCursorAdapter } from '../../src/applications/adapters/ApplicationCursorAdapter.ts';
import { ApplicationPageRequestAdapter } from '../../src/applications/adapters/ApplicationPageRequestAdapter.ts';
import { InvalidLimit } from '../../src/applications/errors/ApplicationListErrors.ts';

describe('ApplicationPageRequestAdapter', () => {
  it('a request without a limit asks for 100 rows', () => {
    const search = ApplicationPageRequestAdapter.toSearch({
      organisationId: 'org_0001',
      cursor: undefined,
      limit: undefined,
    });

    expect(search.limit).toBe(100);
  });

  it('a request without a cursor is a new search', () => {
    const search = ApplicationPageRequestAdapter.toSearch({
      organisationId: 'org_0001',
      cursor: undefined,
      limit: '50',
    });

    expect(search.after).toBeUndefined();
  });

  it('a request with a cursor continues after its position', () => {
    const position: ApplicationListPosition = { organisationId: 'org_0001', sortValues: [1, 'app_1'] };
    const cursor = ApplicationCursorAdapter.toCursor(position);

    const search = ApplicationPageRequestAdapter.toSearch({ organisationId: 'org_0001', cursor, limit: undefined });

    expect(search.after).toEqual(position);
  });

  it.each(['0', '201', '2.5', 'many'])('a limit of %s is refused', (limit) => {
    const read = () => ApplicationPageRequestAdapter.toSearch({ organisationId: 'org_0001', cursor: undefined, limit });

    expect(read).toThrow(InvalidLimit);
  });
});
