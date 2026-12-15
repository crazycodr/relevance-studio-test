import type { FastifyInstance } from 'fastify';
import type { components } from '../../common/contract/openapi.generated.ts';
import type { SearchDriver } from '../../common/drivers/SearchDriver.ts';

type HealthResponse = components['schemas']['Health'];
type ErrorResponse = components['schemas']['Error'];

/** Health of the API, used by the stack's health checks. */
export function registerHealthController(server: FastifyInstance, dependencies: { searchDriver: SearchDriver }): void {
  server.get('/health', async (_request, reply): Promise<HealthResponse | ErrorResponse> => {
    if (await dependencies.searchDriver.isAvailable()) {
      return { status: 'ok' };
    }
    return reply.code(503).send({ code: 'search_unavailable', message: 'The search index does not answer.' });
  });
}
