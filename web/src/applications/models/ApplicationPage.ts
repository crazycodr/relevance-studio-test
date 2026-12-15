import type { ApplicationFilterField } from './ApplicationCriteria.ts';
import type { ApplicationRow } from './ApplicationRow.ts';

/** Rows per value of each filter field, counting every filter but the field's own. */
export type ApplicationFacets = Record<ApplicationFilterField, Record<string, number>>;

/** One page of rows, as the grid keeps it. */
export interface ApplicationPage {
  rows: ApplicationRow[];
  /** Cursor of the next page; null on the last page. */
  nextCursor: string | null;
  /** Sent with the first page only. */
  total: { value: number; isExact: boolean } | undefined;
  /** Sent with the first page only. */
  facets: ApplicationFacets | undefined;
}
