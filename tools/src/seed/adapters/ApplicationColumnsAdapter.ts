import type { Application } from '../models/SeedData.ts';

/** Adapter from application models to the columns of one bulk insert, in the order of its statement. */
export const ApplicationColumnsAdapter = Object.freeze({
  /** One array per column, each holding that column's value for every model. */
  toColumns(models: Application[]): unknown[][] {
    return [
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
    ];
  },
});
