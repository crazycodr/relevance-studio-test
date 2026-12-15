import { CursorWithParameters, InvalidLimit } from '../errors/ApplicationListErrors.ts';
import type { ApplicationSearch } from '../models/ApplicationSearch.ts';
import { ApplicationCriteriaAdapter } from './ApplicationCriteriaAdapter.ts';
import type { SearchParameters } from './ApplicationCriteriaAdapter.ts';
import { ApplicationCursorAdapter } from './ApplicationCursorAdapter.ts';

export interface ApplicationPageRequest {
  organisationId: string;
  /** The query string as parsed: a parameter given twice comes as a list. */
  query: Readonly<Partial<Record<string, string | string[]>>>;
  /** When the request came: a new search measures recency from it. */
  receivedAt: Date;
}

const defaultLimit = 100;
const maximumLimit = 200;

/** Adapter from the HTTP request of a page to the search it asks for. */
export const ApplicationPageRequestAdapter = Object.freeze({
  /**
   * Builds the search of one page: a new search from its parameters, or the next page of the cursor's search.
   * @throws {InvalidLimit} when the limit is not a whole number between 1 and 200.
   * @throws {CursorWithParameters} when a cursor comes with other search parameters.
   * @throws {InvalidCursor} when the cursor cannot be read or belongs to another organisation.
   * @throws {UnsupportedFilter} when a parameter is outside the allow-list.
   * @throws {UnsupportedSort} when the sort is outside the allow-list.
   * @throws {InvalidFilter} when a filter has a value its field cannot take.
   */
  toSearch(request: ApplicationPageRequest): ApplicationSearch {
    const { cursor, limit, ...searchParameters } = toSingleValues(request.query);
    const pageLimit = readLimit(limit);
    if (cursor === undefined) {
      return {
        organisationId: request.organisationId,
        criteria: ApplicationCriteriaAdapter.toCriteria(searchParameters),
        limit: pageLimit,
        relevanceOrigin: request.receivedAt.toISOString(),
        afterSortValues: undefined,
      };
    }
    if (Object.keys(searchParameters).length > 0) {
      throw new CursorWithParameters('A cursor carries its search: send it without other search parameters.');
    }
    const position = ApplicationCursorAdapter.toPosition(cursor, request.organisationId);
    return {
      organisationId: request.organisationId,
      criteria: position.criteria,
      limit: pageLimit,
      relevanceOrigin: position.relevanceOrigin,
      afterSortValues: position.sortValues,
    };
  },
});

// A list given as a repeated parameter reads as the same list given comma-separated.
function toSingleValues(query: ApplicationPageRequest['query']): SearchParameters {
  return Object.fromEntries(
    Object.entries(query).map(([name, value]) => [name, Array.isArray(value) ? value.join(',') : value]),
  );
}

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
