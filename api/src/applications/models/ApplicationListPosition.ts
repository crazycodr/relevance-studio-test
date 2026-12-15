import type { estypes } from '@elastic/elasticsearch';

/** Where the next page of a view starts: the sort values of the last row served. */
export interface ApplicationListPosition {
  organisationId: string;
  sortValues: estypes.SortResults;
}
