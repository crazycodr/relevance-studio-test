import type { Candidate } from '../models/SeedData.ts';

/** Adapter from candidate models to the columns of one bulk insert, in the order of its statement. */
export const CandidateColumnsAdapter = Object.freeze({
  /** One array per column, each holding that column's value for every model. */
  toColumns(models: Candidate[]): unknown[][] {
    return [
      models.map((model) => model.id),
      models.map((model) => model.organisationId),
      models.map((model) => model.name),
      models.map((model) => model.email),
    ];
  },
});
