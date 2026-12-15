import type { Recruiter } from '../models/SeedData.ts';

/** Adapter from recruiter models to the columns of one bulk insert, in the order of its statement. */
export const RecruiterColumnsAdapter = Object.freeze({
  /** One array per column, each holding that column's value for every model. */
  toColumns(models: Recruiter[]): unknown[][] {
    return [
      models.map((model) => model.id),
      models.map((model) => model.organisationId),
      models.map((model) => model.name),
    ];
  },
});
