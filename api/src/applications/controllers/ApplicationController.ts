import type { FastifyInstance } from 'fastify';
import { ApplicationPageRequestAdapter } from '../adapters/ApplicationPageRequestAdapter.ts';
import { ApplicationPageResponseAdapter } from '../adapters/ApplicationPageResponseAdapter.ts';
import type { ApplicationSearchRepository } from '../repositories/ApplicationSearchRepository.ts';

interface ListApplicationsRoute {
  Params: { org: string };
  // Any parameter may come, once or repeated: the adapter refuses those outside the allow-list.
  Querystring: Partial<Record<string, string | string[]>>;
}

/** HTTP entry point of the application grid. Errors reach the server's single error boundary. */
export function registerApplicationController(
  server: FastifyInstance,
  dependencies: { applicationSearchRepository: ApplicationSearchRepository },
): void {
  server.get<ListApplicationsRoute>('/orgs/:org/applications', async (request) => {
    const search = ApplicationPageRequestAdapter.toSearch({
      organisationId: request.params.org,
      query: request.query,
      receivedAt: new Date(),
    });
    const page = await dependencies.applicationSearchRepository.getPage(search);
    return ApplicationPageResponseAdapter.toResponse(page);
  });
}
