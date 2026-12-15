import type { Application } from './Application.ts';
import type { ApplicationListPosition } from './ApplicationListPosition.ts';

/** A bounded run of consecutive applications of a view. */
export interface ApplicationPage {
  applications: Application[];
  /** Where the next page starts; undefined on the last page. */
  nextPosition: ApplicationListPosition | undefined;
  /** Counted on the first page only. */
  total: { value: number; isExact: boolean } | undefined;
}
