import { BadRequestError } from '../../common/errors/CodedError.ts';
import { InvalidCursor } from '../errors/ApplicationListErrors.ts';
import type { ApplicationListPosition, SortValue } from '../models/ApplicationListPosition.ts';
import { ApplicationCriteriaAdapter } from './ApplicationCriteriaAdapter.ts';

// Version of the cursor's shape: a cursor of another version is refused rather than misread.
// Version 2 carries the view's search parameters, since a view can be filtered, sorted and searched.
const cursorVersion = 2;

interface CursorPayload {
  version: number;
  organisationId: string;
  /** The normalised search parameters of the view. */
  search: Record<string, string>;
  relevanceOrigin: string;
  sortValues: SortValue[];
}

/**
 * Adapter between a position in a view and its opaque cursor.
 * The cursor carries the whole view and position, so the server keeps no state between pages and can replay the
 * search from the cursor alone.
 */
export const ApplicationCursorAdapter = Object.freeze({
  /** Encodes a position as an opaque, URL-safe cursor. */
  toCursor(position: ApplicationListPosition): string {
    const payload: CursorPayload = {
      version: cursorVersion,
      organisationId: position.organisationId,
      search: ApplicationCriteriaAdapter.toParameters(position.criteria),
      relevanceOrigin: position.relevanceOrigin,
      sortValues: position.sortValues,
    };
    return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  },

  /**
   * Reads a cursor back into a position of the given organisation.
   * @throws {InvalidCursor} when the cursor cannot be read, has another version, carries a search the allow-list
   * refuses, or belongs to another organisation.
   */
  toPosition(cursor: string, organisationId: string): ApplicationListPosition {
    const payload = readPayload(cursor);
    if (payload.organisationId !== organisationId) {
      throw new InvalidCursor('The cursor belongs to another organisation.');
    }
    return {
      organisationId: payload.organisationId,
      criteria: readCriteria(payload.search),
      relevanceOrigin: payload.relevanceOrigin,
      sortValues: payload.sortValues,
    };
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

/** @throws {InvalidCursor} when the search of the cursor is refused by the allow-list. */
function readCriteria(search: Record<string, string>): ReturnType<typeof ApplicationCriteriaAdapter.toCriteria> {
  try {
    return ApplicationCriteriaAdapter.toCriteria(search);
  } catch (cause) {
    if (cause instanceof BadRequestError) {
      throw new InvalidCursor('The cursor carries a search the grid does not accept.', { cause });
    }
    throw cause;
  }
}

function isCursorPayload(value: unknown): value is CursorPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate: Partial<Record<keyof CursorPayload, unknown>> = value;
  return (
    candidate.version === cursorVersion &&
    typeof candidate.organisationId === 'string' &&
    isSearch(candidate.search) &&
    typeof candidate.relevanceOrigin === 'string' &&
    !Number.isNaN(Date.parse(candidate.relevanceOrigin)) &&
    isSortValues(candidate.sortValues)
  );
}

function isSearch(value: unknown): value is Record<string, string> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) => typeof item === 'string')
  );
}

function isSortValues(value: unknown): value is SortValue[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === 'number' || typeof item === 'string')
  );
}
