import { InvalidLimit } from '../errors/ApplicationListErrors.ts';
import type { ApplicationSearch } from '../models/ApplicationSearch.ts';
import { ApplicationCursorAdapter } from './ApplicationCursorAdapter.ts';

export interface ApplicationPageRequest {
  organisationId: string;
  cursor: string | undefined;
  limit: string | undefined;
}

const defaultLimit = 100;
const maximumLimit = 200;

/** Adapter from the HTTP request of a page to the search it asks for. */
export const ApplicationPageRequestAdapter = Object.freeze({
  /**
   * Builds the search of one page.
   * @throws {InvalidLimit} when the limit is not a whole number between 1 and 200.
   * @throws {InvalidCursor} when the cursor cannot be read or belongs to another organisation.
   */
  toSearch(request: ApplicationPageRequest): ApplicationSearch {
    return {
      organisationId: request.organisationId,
      limit: readLimit(request.limit),
      after:
        request.cursor === undefined
          ? undefined
          : ApplicationCursorAdapter.toPosition(request.cursor, request.organisationId),
    };
  },
});

/** @throws {InvalidLimit} when the limit is not a whole number between 1 and 200. */
function readLimit(limit: string | undefined): number {
  if (limit === undefined) {
    return defaultLimit;
  }
  const value = Number(limit);
  if (!Number.isInteger(value) || value < 1 || value > maximumLimit) {
    throw new InvalidLimit(`The limit must be a whole number between 1 and ${maximumLimit}.`);
  }
  return value;
}
