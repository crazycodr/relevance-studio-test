import type { AnyOfFilterField, DateRangeFilterField, SortField } from '../constants/applicationSearchFields.ts';
import type { SortDirection } from '../enums/SortDirection.ts';

/** Both ends included; an absent end leaves that side open. */
export interface ApplicationRange<Value> {
  from: Value | undefined;
  to: Value | undefined;
}

/** The order of a view: a field and a direction, or relevance for the search text, best match first. */
export type ApplicationSort = { field: 'relevance' } | { field: SortField; direction: SortDirection };

/**
 * Everything that decides which applications a view holds and in what order: filters, sort and search text.
 * Normalised: lists sorted without duplicates, empty values absent, so two equal views have equal criteria.
 */
export interface ApplicationCriteria {
  text: string | undefined;
  sort: ApplicationSort;
  anyOf: Partial<Record<AnyOfFilterField, string[]>>;
  /** Tags an application must all carry; empty for no condition. */
  allTags: string[];
  candidateNamePrefix: string | undefined;
  /** ISO 8601 instants, in UTC. */
  dateRanges: Partial<Record<DateRangeFilterField, ApplicationRange<string>>>;
  scoreRange: ApplicationRange<number> | undefined;
}
