import type { DatabaseDriver } from '../../common/drivers/DatabaseDriver.ts';
import { ApplicationRecordAdapter } from '../adapters/ApplicationRecordAdapter.ts';
import type { ApplicationRecordRow } from '../adapters/ApplicationRecordAdapter.ts';
import { ApplicationRecordsUnavailable } from '../errors/IndexingErrors.ts';
import type { ApplicationRecord } from '../models/ApplicationRecord.ts';

export interface ApplicationRecordBatch {
  /** Last ID of the previous batch; undefined for the first one. */
  afterId: string | undefined;
  limit: number;
}

export interface ApplicationRecordRepository {
  /**
   * Reads the next batch of applications in ID order, with their candidate and job opening.
   * @throws {ApplicationRecordsUnavailable} when the database does not answer.
   */
  getBatch: (batch: ApplicationRecordBatch) => Promise<ApplicationRecord[]>;
}

// Keyset paging on the primary key: each batch costs the same, however deep it is.
const batchStatement = `
  SELECT application.id, application.organisation_id, application.revision,
         application.candidate_id, candidate.name AS candidate_name, candidate.email AS candidate_email,
         application.job_opening_id, job_opening.title AS job_title, job_opening.department, job_opening.location,
         application.stage, application.status, application.rejection_reason, application.owner_id,
         application.source, application.tags, application.score,
         application.applied_at, application.last_activity_at, application.updated_at
  FROM application
  JOIN candidate ON candidate.id = application.candidate_id
  JOIN job_opening ON job_opening.id = application.job_opening_id
  WHERE $1::text IS NULL OR application.id > $1
  ORDER BY application.id
  LIMIT $2`;

/** Reads applications from the database, the source of truth, for the indexing worker. */
export function createApplicationRecordRepository(dependencies: {
  databaseDriver: DatabaseDriver;
}): ApplicationRecordRepository {
  return Object.freeze({
    async getBatch(batch: ApplicationRecordBatch): Promise<ApplicationRecord[]> {
      try {
        const rows = await dependencies.databaseDriver.query<ApplicationRecordRow>(batchStatement, [
          batch.afterId ?? null,
          batch.limit,
        ]);
        return rows.map((row) => ApplicationRecordAdapter.toRecord(row));
      } catch (cause) {
        throw new ApplicationRecordsUnavailable('Applications could not be read for indexing.', { cause });
      }
    },
  });
}
