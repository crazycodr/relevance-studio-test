import type { ApplicationRow } from './ApplicationRow.ts';

/** One page of rows, as the grid keeps it. */
export interface ApplicationPage {
  rows: ApplicationRow[];
  /** Cursor of the next page; null on the last page. */
  nextCursor: string | null;
  /** Sent with the first page only. */
  total: { value: number; isExact: boolean } | undefined;
}
