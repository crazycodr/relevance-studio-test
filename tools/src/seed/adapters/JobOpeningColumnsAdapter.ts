import type { JobOpening } from '../models/SeedData.ts';

/** Adapter from jobOpening models to the columns of one bulk insert, in the order of its statement. */
export const JobOpeningColumnsAdapter = Object.freeze({
  /** One array per column, each holding that column's value for every model. */
  toColumns(models: JobOpening[]): unknown[][] {
    return [
      models.map((model) => model.id),
      models.map((model) => model.organisationId),
      models.map((model) => model.title),
      models.map((model) => model.department),
      models.map((model) => model.location),
    ];
  },
});
