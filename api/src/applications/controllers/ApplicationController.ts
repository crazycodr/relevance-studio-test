import type { FastifyInstance } from 'fastify';
import { ApplicationPageRequestAdapter } from '../adapters/ApplicationPageRequestAdapter.ts';
import { ApplicationPageResponseAdapter } from '../adapters/ApplicationPageResponseAdapter.ts';
import type { ApplicationSearchRepository } from '../repositories/ApplicationSearchRepository.ts';

interface ListApplicationsRoute {
  Params: { org: string };
  Querystring: { cursor?: string; limit?: string };
}

/** HTTP entry point of the application grid. Errors reach the server's single error boundary. */
export function registerApplicationController(
  server: FastifyInstance,
  dependencies: { applicationSearchRepository: ApplicationSearchRepository },
): void {
  server.get<ListApplicationsRoute>('/orgs/:org/applications', async (request) => {
    const search = ApplicationPageRequestAdapter.toSearch({
      organisationId: request.params.org,
      cursor: request.query.cursor,
      limit: request.query.limit,
    });
    const page = await dependencies.applicationSearchRepository.getPage(search);
    return ApplicationPageResponseAdapter.toResponse(page);
  });
}
