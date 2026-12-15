import type { HttpDriver } from '../../common/drivers/HttpDriver.ts';
import { ApplicationPageAdapter } from '../adapters/ApplicationPageAdapter.ts';
import { ApplicationPageUnavailable } from '../errors/ApplicationPageErrors.ts';
import type { ApplicationCriteria } from '../models/ApplicationCriteria.ts';
import type { ApplicationPage } from '../models/ApplicationPage.ts';

export interface ApplicationPageRequest {
  criteria: ApplicationCriteria;
  /** Null for the first page of the criteria. */
  cursor: string | null;
  signal?: AbortSignal;
}

export interface ApplicationPageRepository {
  /**
   * Reads one page of the organisation's applications for the criteria: the first one without a cursor.
   * @throws {ApplicationPageUnavailable} when the API answers with an error or does not answer.
   */
  getPage: (request: ApplicationPageRequest) => Promise<ApplicationPage>;
}

/** Reads pages of applications of one organisation from the API. */
export function createApplicationPageRepository(dependencies: {
  httpDriver: HttpDriver;
  organisationId: string;
  pageSize: number;
}): ApplicationPageRepository {
  const basePath = `/orgs/${encodeURIComponent(dependencies.organisationId)}/applications`;

  return Object.freeze({
    async getPage(request: ApplicationPageRequest): Promise<ApplicationPage> {
      const query = ApplicationPageAdapter.toQuery({
        criteria: request.criteria,
        cursor: request.cursor,
        limit: dependencies.pageSize,
      });
      let body: unknown;
      try {
        body = await dependencies.httpDriver.getJson(`${basePath}?${query}`, request.signal);
      } catch (cause) {
        throw new ApplicationPageUnavailable('A page of applications could not be read.', { cause });
      }
      return ApplicationPageAdapter.toPage(body);
    },
  });
}
