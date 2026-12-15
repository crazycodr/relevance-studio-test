import type { DatabaseDriver } from '@relevance-studio/worker/indexing';
import type { Recruiter } from '../models/SeedData.ts';
import { RecruiterColumnsAdapter } from '../adapters/RecruiterColumnsAdapter.ts';
import { insertColumns } from './insertColumns.ts';

/** Recruiters of organisations. */
export function createRecruiterRepository(dependencies: { databaseDriver: DatabaseDriver }) {
  return Object.freeze({
    /** @throws {SeedStorageFailure} when the database refuses. */
    async saveAll(recruiters: Recruiter[]): Promise<void> {
      await insertColumns(
        dependencies.databaseDriver,
        {
          statement:
            'INSERT INTO recruiter (id, organisation_id, name) SELECT * FROM unnest($1::text[], $2::text[], $3::text[])',
          models: recruiters,
        },
        RecruiterColumnsAdapter.toColumns,
      );
    },
  });
}
