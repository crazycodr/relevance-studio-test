/** The facet fields the grid filters on, one value at a time. */
export type ApplicationFilterField = 'status' | 'stage' | 'department' | 'source';

/**
 * What the recruiter asks of the grid: search text, one value per filter, and a sort, each empty for none.
 * An empty sort is the API's default: best match first with search text, newest first without.
 */
export interface ApplicationCriteria {
  text: string;
  filters: Record<ApplicationFilterField, string>;
  sort: string;
}

/** The criteria of the grid when it opens: everything, newest first. */
export const noApplicationCriteria: ApplicationCriteria = {
  text: '',
  filters: { status: '', stage: '', department: '', source: '' },
  sort: '',
};
