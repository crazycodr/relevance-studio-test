// Composition root of the API: the only file that reads the environment and wires drivers into the rest.
import { createApplicationSearchRepository } from './applications/repositories/ApplicationSearchRepository.ts';
import { createElasticsearchDriver } from './common/drivers/SearchDriver.ts';
import { createHttpServer } from './common/http/createHttpServer.ts';

const searchDriver = createElasticsearchDriver({ url: process.env.SEARCH_URL ?? 'http://search:9200' });
const applicationSearchRepository = createApplicationSearchRepository({
  searchDriver,
  indexName: process.env.SEARCH_INDEX ?? 'applications',
});
const server = createHttpServer({ searchDriver, applicationSearchRepository, isLogging: true });

await server.listen({ host: '0.0.0.0', port: Number(process.env.PORT ?? '3000') });
