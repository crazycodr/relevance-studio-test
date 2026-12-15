import type { SearchIndexDriver } from '../../common/drivers/SearchIndexDriver.ts';
import { applicationIndexDefinition } from '../constants/applicationIndexDefinition.ts';
import { ApplicationIndexUnavailable } from '../errors/IndexingErrors.ts';
import type { ApplicationDocument } from '../models/ApplicationDocument.ts';

export interface ApplicationIndexRepository {
  /**
   * Replaces the application index by an empty one.
   * @throws {ApplicationIndexUnavailable} when the index cannot be created.
   */
  recreate: () => Promise<void>;
  /**
   * Writes documents, each versioned by its revision, so a late or replayed write never wins.
   * @throws {ApplicationIndexUnavailable} when the index refuses or does not answer.
   */
  saveAll: (documents: ApplicationDocument[]) => Promise<number>;
  /**
   * Makes the writes visible to the grid.
   * @throws {ApplicationIndexUnavailable} when the index does not answer.
   */
  publish: () => Promise<void>;
}

/** Writes application documents to the search index. */
export function createApplicationIndexRepository(dependencies: {
  searchIndexDriver: SearchIndexDriver;
  indexName: string;
}): ApplicationIndexRepository {
  const { searchIndexDriver, indexName } = dependencies;

  return Object.freeze({
    async recreate(): Promise<void> {
      try {
        await searchIndexDriver.recreateIndex(indexName, applicationIndexDefinition);
      } catch (cause) {
        throw new ApplicationIndexUnavailable('The application index could not be created.', { cause });
      }
    },

    async saveAll(documents: ApplicationDocument[]): Promise<number> {
      try {
        const result = await searchIndexDriver.writeVersioned(
          indexName,
          documents.map((document) => ({ id: document.id, version: document.revision, body: document })),
        );
        return result.written;
      } catch (cause) {
        throw new ApplicationIndexUnavailable('Application documents could not be written.', { cause });
      }
    },

    async publish(): Promise<void> {
      try {
        await searchIndexDriver.refresh(indexName);
      } catch (cause) {
        throw new ApplicationIndexUnavailable('The application index could not be refreshed.', { cause });
      }
    },
  });
}
