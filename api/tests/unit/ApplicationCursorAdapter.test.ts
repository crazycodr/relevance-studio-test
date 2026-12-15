// The cursor carries a position in a view and is refused when it does not belong to the organisation asked for.
import { describe, expect, it } from 'vitest';
import type { ApplicationListPosition } from '../../src/applications/models/ApplicationListPosition.ts';
import { ApplicationCursorAdapter } from '../../src/applications/adapters/ApplicationCursorAdapter.ts';
import { InvalidCursor } from '../../src/applications/errors/ApplicationListErrors.ts';

const position: ApplicationListPosition = {
  organisationId: 'org_0001',
  sortValues: [1_765_000_000_000, 'app_org_0001_0000042'],
};

describe('ApplicationCursorAdapter', () => {
  it('a cursor reads back as the position it was made from', () => {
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

  it('a cursor of another version is refused', () => {
    const cursor = Buffer.from(JSON.stringify({ ...position, version: 0 })).toString('base64url');

    const read = () => ApplicationCursorAdapter.toPosition(cursor, 'org_0001');

    expect(read).toThrow(InvalidCursor);
  });

  it('a cursor with sort values of another shape is refused', () => {
    const cursor = Buffer.from(JSON.stringify({ ...position, version: 1, sortValues: [1, 'app_1', 'extra'] })).toString(
      'base64url',
    );

    const read = () => ApplicationCursorAdapter.toPosition(cursor, 'org_0001');

    expect(read).toThrow(InvalidCursor);
  });

  it('a cursor is safe to put in a URL', () => {
    const cursor = ApplicationCursorAdapter.toCursor(position);

    expect(cursor).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});
