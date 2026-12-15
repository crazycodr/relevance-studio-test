import type { ApplicationListPosition } from './ApplicationListPosition.ts';

/** Criteria of one page read from the search index. */
export interface ApplicationSearch {
  organisationId: string;
  limit: number;
  /** Absent for a new search, which also counts the total. */
  after: ApplicationListPosition | undefined;
}
