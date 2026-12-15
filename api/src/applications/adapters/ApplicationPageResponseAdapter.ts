import type { components } from '../../common/contract/openapi.generated.ts';
import type { Application } from '../models/Application.ts';
import type { ApplicationPage } from '../models/ApplicationPage.ts';
import { ApplicationCursorAdapter } from './ApplicationCursorAdapter.ts';

export type ApplicationPageResponse = components['schemas']['ApplicationPage'];
type ApplicationRowResponse = components['schemas']['ApplicationRow'];

/** Adapter from a page of applications to the response of the contract (version 1). */
export const ApplicationPageResponseAdapter = Object.freeze({
  /** Builds the response body of one page. */
  toResponse(page: ApplicationPage): ApplicationPageResponse {
    const response: ApplicationPageResponse = {
      rows: page.applications.map(toRow),
      cursor: page.nextPosition === undefined ? null : ApplicationCursorAdapter.toCursor(page.nextPosition),
      reordered: false,
    };
    if (page.total !== undefined) {
      response.total = { value: page.total.value, exact: page.total.isExact };
    }
    if (page.facets !== undefined) {
      response.facets = page.facets;
    }
    return response;
  },
});

function toRow(application: Application): ApplicationRowResponse {
  return {
    id: application.id,
    revision: application.revision,
    candidate_name: application.candidateName,
    job_title: application.jobTitle,
    department: application.department,
    location: application.location,
    stage: application.stage,
    status: application.status,
    applied_at: application.appliedAt,
    score: application.score,
    relevance: application.relevance,
    matches: true,
  };
}
