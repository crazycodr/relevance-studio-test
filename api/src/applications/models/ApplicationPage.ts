import type { FacetField } from '../constants/applicationSearchFields.ts';
import type { Application } from './Application.ts';
import type { ApplicationListPosition } from './ApplicationListPosition.ts';

/** Rows per value of each facet field. */
export type ApplicationFacets = Record<FacetField, Record<string, number>>;

/** A bounded run of consecutive applications of a view. */
export interface ApplicationPage {
  applications: Application[];
  /** Where the next page starts; undefined on the last page. */
  nextPosition: ApplicationListPosition | undefined;
  /** Counted on the first page only. */
  total: { value: number; isExact: boolean } | undefined;
  /** Counted on the first page only. */
  facets: ApplicationFacets | undefined;
}
