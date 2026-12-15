import type { DatabaseDriver } from '@relevance-studio/worker/indexing';
import type { JobOpening } from '../models/SeedData.ts';
import { insertColumns } from './insertColumns.ts';

/** Job openings of organisations. */
export function createJobOpeningRepository(dependencies: { databaseDriver: DatabaseDriver }) {
  return Object.freeze({
    /** @throws {SeedStorageFailure} when the database refuses. */
    async saveAll(jobOpenings: JobOpening[]): Promise<void> {
      await insertColumns(
        dependencies.databaseDriver,
        {
          statement: `INSERT INTO job_opening (id, organisation_id, title, department, location)
            SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[])`,
          models: jobOpenings,
        },
        (models) => [
          models.map((model) => model.id),
          models.map((model) => model.organisationId),
          models.map((model) => model.title),
          models.map((model) => model.department),
          models.map((model) => model.location),
        ],
      );
    },
  });
}
