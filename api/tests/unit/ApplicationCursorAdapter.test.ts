// The cursor carries a view and a position in it, and is refused when it does not belong to the organisation asked
// for or carries a search the grid does not accept.
import { describe, expect, it } from 'vitest';
import type { ApplicationListPosition } from '../../src/applications/models/ApplicationListPosition.ts';
import { ApplicationCursorAdapter } from '../../src/applications/adapters/ApplicationCursorAdapter.ts';
import { InvalidCursor } from '../../src/applications/errors/ApplicationListErrors.ts';
import { aCriteria } from './ApplicationCriteriaBuilder.ts';

const position: ApplicationListPosition = {
  organisationId: 'org_0001',
  criteria: aCriteria({ text: 'Awa', sort: { field: 'relevance' }, anyOf: { status: ['new'] } }),
  relevanceOrigin: '2026-12-15T17:00:00.000Z',
  sortValues: [11.42, 'app_org_0001_0000042'],
};

function aCursorPayload(fields: Record<string, unknown>): string {
  const payload = {
    version: 2,
    organisationId: 'org_0001',
    search: {},
    relevanceOrigin: '2026-12-15T17:00:00.000Z',
    sortValues: [1, 'app_1'],
    ...fields,
  };
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

describe('ApplicationCursorAdapter', () => {
  it('a cursor reads back as the view and position it was made from', () => {
    const cursor = ApplicationCursorAdapter.toCursor(position);

    const readPosition = ApplicationCursorAdapter.toPosition(cursor, 'org_0001');

    expect(readPosition).toEqual(position);
  });

  it('a cursor of another organisation is refused', () => {
    const cursor = ApplicationCursorAdapter.toCursor(position);

    const read = () => ApplicationCursorAdapter.toPosition(cursor, 'org_0002');

    expect(read).toThrow(InvalidCursor);
  });

  it('a cursor that is not one of ours is refused', () => {
    const read = () => ApplicationCursorAdapter.toPosition('not-a-cursor', 'org_0001');

    expect(read).toThrow(InvalidCursor);
  });

  it('a cursor of the version before filters is refused', () => {
    const read = () => ApplicationCursorAdapter.toPosition(aCursorPayload({ version: 1 }), 'org_0001');

    expect(read).toThrow(InvalidCursor);
  });

  it('a cursor carrying a filter outside the allow-list is refused', () => {
    const cursor = aCursorPayload({ search: { rejection_reason: 'salary' } });

    const read = () => ApplicationCursorAdapter.toPosition(cursor, 'org_0001');

    expect(read).toThrow(InvalidCursor);
  });

  it('a cursor without the origin of its relevance is refused', () => {
    const read = () => ApplicationCursorAdapter.toPosition(aCursorPayload({ relevanceOrigin: 'now' }), 'org_0001');

    expect(read).toThrow(InvalidCursor);
  });

  it('a cursor with sort values of another shape is refused', () => {
    const read = () => ApplicationCursorAdapter.toPosition(aCursorPayload({ sortValues: [{}, 'app_1'] }), 'org_0001');

    expect(read).toThrow(InvalidCursor);
  });

  it('a cursor is safe to put in a URL', () => {
    const cursor = ApplicationCursorAdapter.toCursor(position);

    expect(cursor).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});
