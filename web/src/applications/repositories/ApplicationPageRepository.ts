import type { HttpDriver } from '../../common/drivers/HttpDriver.ts';
import { ApplicationPageAdapter } from '../adapters/ApplicationPageAdapter.ts';
import type { ApplicationPage } from '../models/ApplicationPage.ts';

export interface ApplicationPageRepository {
  /**
   * Reads one page of the organisation's applications: the first one without a cursor.
   * @throws {HttpRequestFailure} when the API answers with an error or does not answer.
   */
  getPage: (request: { cursor: string | null; signal?: AbortSignal }) => Promise<ApplicationPage>;
}

/** Reads pages of applications of one organisation from the API. */
export function createApplicationPageRepository(dependencies: {
  httpDriver: HttpDriver;
  organisationId: string;
  pageSize: number;
}): ApplicationPageRepository {
  const basePath = `/orgs/${encodeURIComponent(dependencies.organisationId)}/applications`;

  return Object.freeze({
    async getPage(request: { cursor: string | null; signal?: AbortSignal }): Promise<ApplicationPage> {
      const query = ApplicationPageAdapter.toQuery({ cursor: request.cursor, limit: dependencies.pageSize });
      const body = await dependencies.httpDriver.getJson(`${basePath}?${query}`, request.signal);
      return ApplicationPageAdapter.toPage(body);
    },
  });
}
