// Composition root of `npm run seed`: one organisation of generated applications, stored then indexed.
import {
  createApplicationIndexRepository,
  createApplicationRecordRepository,
  createElasticsearchIndexDriver,
  createIndexingService,
  createPostgresDriver,
} from '@relevance-studio/worker/indexing';
import { createSeededRandomDriver } from './drivers/SeededRandomDriver.ts';
import { createApplicationRepository } from './repositories/ApplicationRepository.ts';
import { createCandidateRepository } from './repositories/CandidateRepository.ts';
import { createJobOpeningRepository } from './repositories/JobOpeningRepository.ts';
import { createOrganisationRepository } from './repositories/OrganisationRepository.ts';
import { createRecruiterRepository } from './repositories/RecruiterRepository.ts';
import { createOrganisationDataService } from './services/OrganisationDataService.ts';
import { createSeedService } from './services/SeedService.ts';

const databaseDriver = createPostgresDriver({ url: process.env.DATABASE_URL ?? 'postgres://grid:grid@db:5432/grid' });
const applicationIndexRepository = createApplicationIndexRepository({
  searchIndexDriver: createElasticsearchIndexDriver({ url: process.env.SEARCH_URL ?? 'http://search:9200' }),
  indexName: process.env.SEARCH_INDEX ?? 'applications',
});
const indexingService = createIndexingService({
  applicationRecordRepository: createApplicationRecordRepository({ databaseDriver }),
  applicationIndexRepository,
});
const seedService = createSeedService({
  organisationDataService: createOrganisationDataService({
    random: createSeededRandomDriver(Number(process.env.SEED ?? '20261215')),
    // A fixed date, so the same seed always gives the same applications.
    referenceDate: new Date('2026-12-01T00:00:00Z'),
  }),
  organisationRepository: createOrganisationRepository({ databaseDriver }),
  recruiterRepository: createRecruiterRepository({ databaseDriver }),
  jobOpeningRepository: createJobOpeningRepository({ databaseDriver }),
  candidateRepository: createCandidateRepository({ databaseDriver }),
  applicationRepository: createApplicationRepository({ databaseDriver }),
  async reindexAll() {
    await applicationIndexRepository.recreate();
    return indexingService.indexAll({ batchSize: 1000 });
  },
});

try {
  const indexed = await seedService.seed([
    {
      organisationId: process.env.ORGANISATION_ID ?? 'org_0001',
      applicationCount: Number(process.env.SEED_APPLICATIONS ?? '10000'),
    },
  ]);
  console.info(`Seeded and indexed ${indexed} applications.`);
} finally {
  await databaseDriver.close();
}
