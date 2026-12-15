import { InvalidCursor } from '../errors/ApplicationListErrors.ts';
import type { ApplicationListPosition } from '../models/ApplicationListPosition.ts';

// Version of the cursor's shape: a cursor of another version is refused rather than misread.
const cursorVersion = 1;

interface CursorPayload {
  version: number;
  organisationId: string;
  sortValues: [number, string];
}

/**
 * Adapter between a position in a view and its opaque cursor.
 * The cursor carries the whole position, so the server keeps no state between pages.
 */
export const ApplicationCursorAdapter = Object.freeze({
  /** Encodes a position as an opaque, URL-safe cursor. */
  toCursor(position: ApplicationListPosition): string {
    const payload: CursorPayload = {
      version: cursorVersion,
      organisationId: position.organisationId,
      sortValues: position.sortValues,
    };
    return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  },

  /**
   * Reads a cursor back into a position of the given organisation.
   * @throws {InvalidCursor} when the cursor cannot be read, has another version, or belongs to another organisation.
   */
  toPosition(cursor: string, organisationId: string): ApplicationListPosition {
    const payload = readPayload(cursor);
    if (payload.organisationId !== organisationId) {
      throw new InvalidCursor('The cursor belongs to another organisation.');
    }
    return { organisationId: payload.organisationId, sortValues: payload.sortValues };
  },
});

/** @throws {InvalidCursor} when the cursor is not a payload of the current version. */
function readPayload(cursor: string): CursorPayload {
  let decoded: unknown;
  try {
    decoded = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
  } catch (cause) {
    throw new InvalidCursor('The cursor cannot be read.', { cause });
  }
  if (!isCursorPayload(decoded)) {
    throw new InvalidCursor('The cursor cannot be read.');
  }
  return decoded;
}

function isCursorPayload(value: unknown): value is CursorPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate: Partial<Record<keyof CursorPayload, unknown>> = value;
  return (
    candidate.version === cursorVersion &&
    typeof candidate.organisationId === 'string' &&
    isSortValues(candidate.sortValues)
  );
}

// The sort of the view: applied date as epoch milliseconds, then ID.
function isSortValues(value: unknown): value is [number, string] {
  return Array.isArray(value) && value.length === 2 && typeof value[0] === 'number' && typeof value[1] === 'string';
}
