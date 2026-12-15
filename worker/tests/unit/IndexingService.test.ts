// Indexing reads the database batch by batch, in ID order, and makes the documents visible once at the end.
import { describe, expect, it } from 'vitest';
import { createIndexingService } from '../../src/applications/services/IndexingService.ts';
import type { ApplicationIndexRepository } from '../../src/applications/repositories/ApplicationIndexRepository.ts';
import type {
  ApplicationRecordBatch,
  ApplicationRecordRepository,
} from '../../src/applications/repositories/ApplicationRecordRepository.ts';
import type { ApplicationDocument } from '../../src/applications/models/ApplicationDocument.ts';
import { anApplicationRecord } from './ApplicationRecordBuilder.ts';

function aRecordRepository(ids: string[], batches: ApplicationRecordBatch[] = []): ApplicationRecordRepository {
  return {
    getBatch(batch) {
      batches.push(batch);
      const start = batch.afterId === undefined ? 0 : ids.indexOf(batch.afterId) + 1;
      return Promise.resolve(ids.slice(start, start + batch.limit).map((id) => anApplicationRecord({ id })));
    },
  };
}

function anIndexRepository(saved: ApplicationDocument[], events: string[] = []): ApplicationIndexRepository {
  return {
    recreate: () => Promise.resolve(),
    saveAll(documents) {
      saved.push(...documents);
      events.push('save');
      return Promise.resolve(documents.length);
    },
    publish() {
      events.push('publish');
      return Promise.resolve();
    },
  };
}

describe('IndexingService', () => {
  it('every application of the database is indexed', async () => {
    const saved: ApplicationDocument[] = [];
    const service = createIndexingService({
      applicationRecordRepository: aRecordRepository(['app_1', 'app_2', 'app_3', 'app_4', 'app_5']),
      applicationIndexRepository: anIndexRepository(saved),
    });

    const indexed = await service.indexAll({ batchSize: 2 });

    expect(indexed).toBe(5);
  });

  it('each batch starts after the last ID of the previous one', async () => {
    const batches: ApplicationRecordBatch[] = [];
    const service = createIndexingService({
      applicationRecordRepository: aRecordRepository(['app_1', 'app_2', 'app_3'], batches),
      applicationIndexRepository: anIndexRepository([]),
    });

    await service.indexAll({ batchSize: 2 });

    expect(batches.map((batch) => batch.afterId)).toEqual([undefined, 'app_2', 'app_3']);
  });

  it('documents are made visible once, after the last batch', async () => {
    const events: string[] = [];
    const service = createIndexingService({
      applicationRecordRepository: aRecordRepository(['app_1', 'app_2', 'app_3']),
      applicationIndexRepository: anIndexRepository([], events),
    });

    await service.indexAll({ batchSize: 2 });

    expect(events).toEqual(['save', 'save', 'publish']);
  });
});
