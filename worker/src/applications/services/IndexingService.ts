import { ApplicationDocumentAdapter } from '../adapters/ApplicationDocumentAdapter.ts';
import type { ApplicationIndexRepository } from '../repositories/ApplicationIndexRepository.ts';
import type { ApplicationRecordRepository } from '../repositories/ApplicationRecordRepository.ts';

export interface IndexingService {
  /**
   * Indexes every application of the database, batch by batch, then makes them visible.
   * @throws {ApplicationRecordsUnavailable} when the database does not answer.
   * @throws {ApplicationIndexUnavailable} when the index refuses or does not answer.
   */
  indexAll: (settings: { batchSize: number }) => Promise<number>;
}

/** Copies applications from the database, the source of truth, to the search index the grid reads. */
export function createIndexingService(dependencies: {
  applicationRecordRepository: ApplicationRecordRepository;
  applicationIndexRepository: ApplicationIndexRepository;
}): IndexingService {
  const { applicationRecordRepository, applicationIndexRepository } = dependencies;

  return Object.freeze({
    async indexAll(settings: { batchSize: number }): Promise<number> {
      let indexed = 0;
      let afterId: string | undefined;
      for (;;) {
        const records = await applicationRecordRepository.getBatch({ afterId, limit: settings.batchSize });
        const lastRecord = records.at(-1);
        if (lastRecord === undefined) {
          break;
        }
        indexed += await applicationIndexRepository.saveAll(records.map(ApplicationDocumentAdapter.toDocument));
        afterId = lastRecord.id;
      }
      await applicationIndexRepository.publish();
      return indexed;
    },
  });
}
