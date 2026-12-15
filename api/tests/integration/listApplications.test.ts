// Seeded applications are listed page by page by cursor, from the real database and search index of the pipeline.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createApplicationIndexRepository,
  createApplicationRecordRepository,
  createElasticsearchIndexDriver,
  createIndexingService,
  createPostgresDriver,
} from '@relevance-studio/worker/indexing';
import type { FastifyInstance } from 'fastify';
import { createApplicationSearchRepository } from '../../src/applications/repositories/ApplicationSearchRepository.ts';
import { createElasticsearchDriver } from '../../src/common/drivers/SearchDriver.ts';
import { createHttpServer } from '../../src/common/http/createHttpServer.ts';
import { createSeededRandomDriver } from '../../../tools/src/seed/drivers/SeededRandomDriver.ts';
import { createApplicationRepository } from '../../../tools/src/seed/repositories/ApplicationRepository.ts';
import { createCandidateRepository } from '../../../tools/src/seed/repositories/CandidateRepository.ts';
import { createJobOpeningRepository } from '../../../tools/src/seed/repositories/JobOpeningRepository.ts';
import { createOrganisationRepository } from '../../../tools/src/seed/repositories/OrganisationRepository.ts';
import { createRecruiterRepository } from '../../../tools/src/seed/repositories/RecruiterRepository.ts';
import { createOrganisationDataService } from '../../../tools/src/seed/services/OrganisationDataService.ts';
import { createSeedService } from '../../../tools/src/seed/services/SeedService.ts';

const databaseUrl = process.env.DATABASE_URL ?? 'postgres://grid:grid@db:5432/grid';
const searchUrl = process.env.SEARCH_URL ?? 'http://search:9200';
// An index of its own: the end-to-end data of the pipeline is never touched by this test.
const indexName = 'applications_integration';
const databaseDriver = createPostgresDriver({ url: databaseUrl });

interface PageBody {
  rows: Record<string, unknown>[];
  cursor: string | null;
  total?: { value: number; exact: boolean };
  code?: string;
}

function createServer(url: string): FastifyInstance {
  const searchDriver = createElasticsearchDriver({ url });
  return createHttpServer({
    searchDriver,
    applicationSearchRepository: createApplicationSearchRepository({ searchDriver, indexName }),
    isLogging: false,
  });
}

const server = createServer(searchUrl);

async function getPage(path: string): Promise<{ status: number; body: PageBody }> {
  const response = await server.inject({ method: 'GET', url: path });
  return { status: response.statusCode, body: response.json<PageBody>() };
}

async function listEveryRow(organisationId: string): Promise<PageBody['rows']> {
  const rows: PageBody['rows'] = [];
  let cursor: string | null = null;
  do {
    const query: string = cursor === null ? 'limit=100' : `limit=100&cursor=${cursor}`;
    const page = await getPage(`/orgs/${organisationId}/applications?${query}`);
    rows.push(...page.body.rows);
    cursor = page.body.cursor;
  } while (cursor !== null);
  return rows;
}

beforeAll(async () => {
  const applicationIndexRepository = createApplicationIndexRepository({
    searchIndexDriver: createElasticsearchIndexDriver({ url: searchUrl }),
    indexName,
  });
  const indexingService = createIndexingService({
    applicationRecordRepository: createApplicationRecordRepository({ databaseDriver }),
    applicationIndexRepository,
  });
  const seedService = createSeedService({
    organisationDataService: createOrganisationDataService({
      random: createSeededRandomDriver(42),
      referenceDate: new Date('2026-12-01T00:00:00Z'),
    }),
    organisationRepository: createOrganisationRepository({ databaseDriver }),
    recruiterRepository: createRecruiterRepository({ databaseDriver }),
    jobOpeningRepository: createJobOpeningRepository({ databaseDriver }),
    candidateRepository: createCandidateRepository({ databaseDriver }),
    applicationRepository: createApplicationRepository({ databaseDriver }),
    async reindexAll() {
      await applicationIndexRepository.recreate();
      return indexingService.indexAll({ batchSize: 100 });
    },
  });
  await seedService.seed([
    { organisationId: 'org_large', applicationCount: 250 },
    { organisationId: 'org_small', applicationCount: 30 },
  ]);
});

afterAll(async () => {
  await server.close();
  await databaseDriver.close();
});

describe('GET /orgs/{org}/applications', () => {
  it('paging by cursor serves every application of the organisation exactly once', async () => {
    const rows = await listEveryRow('org_large');

    expect(new Set(rows.map((row) => row.id)).size).toBe(250);
  });

  it('rows come newest first', async () => {
    const rows = await listEveryRow('org_large');

    const appliedAt = rows.map((row) => String(row.applied_at));
    expect(appliedAt).toEqual([...appliedAt].sort().reverse());
  });

  it('an organisation never sees the applications of another', async () => {
    const rows = await listEveryRow('org_small');

    expect(rows.every((row) => String(row.id).startsWith('app_org_small_'))).toBe(true);
  });

  it('a row carries every field of its application as stored in the database', async () => {
    const page = await getPage('/orgs/org_small/applications?limit=1');
    const row = page.body.rows[0];

    const [stored] = await databaseDriver.query<Record<string, unknown>>(
      `SELECT application.id, application.revision, candidate.name AS candidate_name, job_opening.title AS job_title,
              job_opening.department, job_opening.location, application.stage, application.status,
              to_char(application.applied_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS applied_at,
              application.score
       FROM application
       JOIN candidate ON candidate.id = application.candidate_id
       JOIN job_opening ON job_opening.id = application.job_opening_id
       WHERE application.id = $1`,
      [row?.id],
    );
    expect(row).toEqual({ ...stored, relevance: null, matches: true });
  });

  it('the first page carries the exact total', async () => {
    const page = await getPage('/orgs/org_large/applications');

    expect(page.body.total).toEqual({ value: 250, exact: true });
  });

  it('the last page carries no cursor', async () => {
    const page = await getPage('/orgs/org_small/applications?limit=100');

    expect(page.body.cursor).toBeNull();
  });

  it("a cursor used on another organisation's path is refused", async () => {
    const first = await getPage('/orgs/org_large/applications?limit=10');

    const page = await getPage(`/orgs/org_small/applications?cursor=${first.body.cursor ?? ''}`);

    expect({ status: page.status, code: page.body.code }).toEqual({ status: 400, code: 'invalid_cursor' });
  });

  it('a limit above 200 is refused', async () => {
    const page = await getPage('/orgs/org_large/applications?limit=500');

    expect({ status: page.status, code: page.body.code }).toEqual({ status: 400, code: 'invalid_limit' });
  });

  it('the list answers 503 when the search index does not answer', async () => {
    const serverWithoutIndex = createServer('http://unreachable-search:9200');

    const response = await serverWithoutIndex.inject({ method: 'GET', url: '/orgs/org_large/applications' });

    await serverWithoutIndex.close();
    expect({ status: response.statusCode, code: response.json<PageBody>().code }).toEqual({
      status: 503,
      code: 'search_unavailable',
    });
  });
});
