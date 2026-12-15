import type { ApplicationCriteria } from './ApplicationCriteria.ts';

/** A value the search index sorts by: a date as epoch milliseconds, a number, or a keyword. */
export type SortValue = number | string;

/** Where the next page of a view starts: the view's criteria and the sort values of the last row served. */
export interface ApplicationListPosition {
  organisationId: string;
  criteria: ApplicationCriteria;
  /** The instant recency is measured from, fixed at the first page so relevance does not drift while paging. */
  relevanceOrigin: string;
  sortValues: SortValue[];
}
