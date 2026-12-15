import type { DatabaseDriver } from '@relevance-studio/worker/indexing';
import { SeedStorageFailure } from '../errors/SeedErrors.ts';
import type { Organisation } from '../models/SeedData.ts';
import { OrganisationColumnsAdapter } from '../adapters/OrganisationColumnsAdapter.ts';
import { insertColumns } from './insertColumns.ts';

/** Organisations, and the removal of everything generated before. */
export function createOrganisationRepository(dependencies: { databaseDriver: DatabaseDriver }) {
  return Object.freeze({
    /**
     * Removes every organisation and, by cascade, everything they own.
     * @throws {SeedStorageFailure} when the database refuses.
     */
    async removeAll(): Promise<void> {
      try {
        await dependencies.databaseDriver.query('TRUNCATE organisation CASCADE', []);
      } catch (cause) {
        throw new SeedStorageFailure('Previous data could not be removed.', { cause });
      }
    },

    /** @throws {SeedStorageFailure} when the database refuses. */
    async saveAll(organisations: Organisation[]): Promise<void> {
      await insertColumns(
        dependencies.databaseDriver,
        {
          statement: 'INSERT INTO organisation (id, name) SELECT * FROM unnest($1::text[], $2::text[])',
          models: organisations,
        },
        OrganisationColumnsAdapter.toColumns,
      );
    },
  });
}
