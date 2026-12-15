import type { components } from '../../common/contract/openapi.generated.ts';
import type { ApplicationCriteria } from '../models/ApplicationCriteria.ts';
import type { ApplicationPage } from '../models/ApplicationPage.ts';
import type { ApplicationRow } from '../models/ApplicationRow.ts';

type ApplicationPageResponse = components['schemas']['ApplicationPage'];
type ApplicationRowResponse = components['schemas']['ApplicationRow'];

/** Adapter between the API contract and the pages the grid keeps. */
export const ApplicationPageAdapter = Object.freeze({
  /**
   * Builds the query string of a page request: the criteria for a first page, the cursor alone for the next ones,
   * since the cursor carries its search and the API refuses both together.
   */
  toQuery(request: { criteria: ApplicationCriteria; cursor: string | null; limit: number }): string {
    const parameters = new URLSearchParams({ limit: String(request.limit) });
    if (request.cursor !== null) {
      parameters.set('cursor', request.cursor);
      return parameters.toString();
    }
    const { criteria } = request;
    const text = criteria.text.trim();
    if (text !== '') {
      parameters.set('q', text);
    }
    for (const [field, value] of Object.entries(criteria.filters)) {
      if (value !== '') {
        parameters.set(field, value);
      }
    }
    if (criteria.sort !== '') {
      parameters.set('sort', criteria.sort);
    }
    return parameters.toString();
  },

  /** Builds the grid's page from a response body. */
  toPage(body: unknown): ApplicationPage {
    // Safe: the API answers this route with the ApplicationPage schema of the shared contract.
    const response = body as ApplicationPageResponse;
    return {
      rows: response.rows.map(toRow),
      nextCursor: response.cursor,
      total: response.total === undefined ? undefined : { value: response.total.value, isExact: response.total.exact },
      facets: response.facets,
    };
  },
});

function toRow(row: ApplicationRowResponse): ApplicationRow {
  return {
    id: row.id,
    revision: row.revision,
    candidateName: row.candidate_name,
    jobTitle: row.job_title,
    department: row.department,
    location: row.location,
    stage: row.stage,
    status: row.status,
    appliedAt: row.applied_at,
    score: row.score,
    relevance: row.relevance,
  };
}
