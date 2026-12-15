import type { ApplicationCriteria } from './ApplicationCriteria.ts';
import type { SortValue } from './ApplicationListPosition.ts';

/** Criteria of one page read from the search index. */
export interface ApplicationSearch {
  organisationId: string;
  criteria: ApplicationCriteria;
  limit: number;
  /**
   * The instant recency is measured from (ISO 8601): the time of the first page, carried by the cursor, so a row's
   * relevance is the same on every page and `search_after` neither repeats nor skips a row.
   */
  relevanceOrigin: string;
  /** Sort values of the last row of the previous page; absent for a new search, which also counts total and facets. */
  afterSortValues: SortValue[] | undefined;
}
