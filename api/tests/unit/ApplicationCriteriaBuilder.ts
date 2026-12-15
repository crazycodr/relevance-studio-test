import { SortDirection } from '../../src/applications/enums/SortDirection.ts';
import type { ApplicationCriteria } from '../../src/applications/models/ApplicationCriteria.ts';

/** Builds the criteria of a view, the default view unless the test gives other fields. */
export function aCriteria(fields: Partial<ApplicationCriteria> = {}): ApplicationCriteria {
  return {
    text: undefined,
    sort: { field: 'applied_at', direction: SortDirection.descending },
    anyOf: {},
    allTags: [],
    candidateNamePrefix: undefined,
    dateRanges: {},
    scoreRange: undefined,
    ...fields,
  };
}
