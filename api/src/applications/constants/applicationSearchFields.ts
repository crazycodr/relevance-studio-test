// The allow-list of the grid (docs/brief.md, "API contract"): the request adapter refuses anything else, and the query
// adapter turns only these into a search. Both read the lists here, so a field is allowed and searched together.

/** Fields filtered by one value among several (`eq`, `in`). */
export const anyOfFilterFields = ['status', 'stage', 'job_id', 'owner_id', 'source', 'department'] as const;
export type AnyOfFilterField = (typeof anyOfFilterFields)[number];

/** Fields filtered by a range of dates, both ends included. */
export const dateRangeFilterFields = ['applied_at', 'updated_at', 'last_activity_at'] as const;
export type DateRangeFilterField = (typeof dateRangeFilterFields)[number];

/** Fields counted per value on the first page, so the grid shows what each filter value gives. */
export const facetFields = ['stage', 'status', 'department', 'source'] as const satisfies readonly AnyOfFilterField[];
export type FacetField = (typeof facetFields)[number];

/** Fields the recruiter may sort on; the ID always breaks ties. */
export const sortFields = [
  'applied_at',
  'updated_at',
  'last_activity_at',
  'status',
  'stage',
  'job_title',
  'score',
  'candidate_name',
] as const;
export type SortField = (typeof sortFields)[number];
