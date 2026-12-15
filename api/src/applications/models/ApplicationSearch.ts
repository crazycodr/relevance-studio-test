import type { ApplicationCriteria } from './ApplicationCriteria.ts';
import type { SortValue } from './ApplicationListPosition.ts';

/** Criteria of one page read from the search index. */
export interface ApplicationSearch {
  organisationId: string;
  criteria: ApplicationCriteria;
  limit: number;
  /** Sort values of the last row of the previous page; absent for a new search, which also counts total and facets. */
  afterSortValues: SortValue[] | undefined;
}
