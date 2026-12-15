// Composition root of the reindex command: copies every application of the database to the search index.
import {
  createApplicationIndexRepository,
  createApplicationRecordRepository,
  createElasticsearchIndexDriver,
  createIndexingService,
  createPostgresDriver,
} from './applications/indexing.ts';

const databaseDriver = createPostgresDriver({ url: process.env.DATABASE_URL ?? 'postgres://grid:grid@db:5432/grid' });
const applicationIndexRepository = createApplicationIndexRepository({
  searchIndexDriver: createElasticsearchIndexDriver({ url: process.env.SEARCH_URL ?? 'http://search:9200' }),
  indexName: process.env.SEARCH_INDEX ?? 'applications',
});
const indexingService = createIndexingService({
  applicationRecordRepository: createApplicationRecordRepository({ databaseDriver }),
  applicationIndexRepository,
});

try {
  await applicationIndexRepository.recreate();
  const indexed = await indexingService.indexAll({ batchSize: 1000 });
  console.info(`Indexed ${indexed} applications.`);
} finally {
  await databaseDriver.close();
}
