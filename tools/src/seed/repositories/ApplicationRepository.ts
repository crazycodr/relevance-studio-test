import type { DatabaseDriver } from '@relevance-studio/worker/indexing';
import type { Application } from '../models/SeedData.ts';
import { insertColumns } from './insertColumns.ts';

/** Applications of organisations. */
export function createApplicationRepository(dependencies: { databaseDriver: DatabaseDriver }) {
  return Object.freeze({
    /** @throws {SeedStorageFailure} when the database refuses. */
    async saveAll(applications: Application[]): Promise<void> {
      await insertColumns(
        dependencies.databaseDriver,
        {
          // Tags travel as one JSON array per row: unnest cannot take an array of arrays of different lengths.
          statement: `INSERT INTO application (id, organisation_id, candidate_id, job_opening_id, owner_id, stage, status,
              rejection_reason, source, tags, score, applied_at, last_activity_at)
            SELECT id, organisation_id, candidate_id, job_opening_id, owner_id, stage, status, rejection_reason, source,
              ARRAY(SELECT jsonb_array_elements_text(tags_json)), score, applied_at, last_activity_at
            FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::text[], $8::text[],
              $9::text[], $10::jsonb[], $11::int[], $12::timestamptz[], $13::timestamptz[])
              AS row (id, organisation_id, candidate_id, job_opening_id, owner_id, stage, status, rejection_reason,
                source, tags_json, score, applied_at, last_activity_at)`,
          models: applications,
        },
        (models) => [
          models.map((model) => model.id),
          models.map((model) => model.organisationId),
          models.map((model) => model.candidateId),
          models.map((model) => model.jobOpeningId),
          models.map((model) => model.ownerId),
          models.map((model) => model.stage),
          models.map((model) => model.status),
          models.map((model) => model.rejectionReason),
          models.map((model) => model.source),
          models.map((model) => JSON.stringify(model.tags)),
          models.map((model) => model.score),
          models.map((model) => model.appliedAt),
          models.map((model) => model.lastActivityAt),
        ],
      );
    },
  });
}
