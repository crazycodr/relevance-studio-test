import type { Organisation } from '../models/SeedData.ts';

/** Adapter from organisation models to the columns of one bulk insert, in the order of its statement. */
export const OrganisationColumnsAdapter = Object.freeze({
  /** One array per column, each holding that column's value for every model. */
  toColumns(models: Organisation[]): unknown[][] {
    return [models.map((model) => model.id), models.map((model) => model.name)];
  },
});
