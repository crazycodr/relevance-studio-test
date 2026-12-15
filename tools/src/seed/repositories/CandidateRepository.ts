import type { DatabaseDriver } from '@relevance-studio/worker/indexing';
import type { Candidate } from '../models/SeedData.ts';
import { CandidateColumnsAdapter } from '../adapters/CandidateColumnsAdapter.ts';
import { insertColumns } from './insertColumns.ts';

/** Candidates of organisations. */
export function createCandidateRepository(dependencies: { databaseDriver: DatabaseDriver }) {
  return Object.freeze({
    /** @throws {SeedStorageFailure} when the database refuses. */
    async saveAll(candidates: Candidate[]): Promise<void> {
      await insertColumns(
        dependencies.databaseDriver,
        {
          statement: `INSERT INTO candidate (id, organisation_id, name, email)
            SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[])`,
          models: candidates,
        },
        CandidateColumnsAdapter.toColumns,
      );
    },
  });
}
