import type { DatabaseDriver } from '@relevance-studio/worker/indexing';
import { SeedStorageFailure } from '../errors/SeedErrors.ts';

// Rows per INSERT: large enough to load 10,000 applications in seconds, small enough for one statement.
const rowsPerStatement = 5000;

/**
 * Writes rows column by column through `unnest`, one statement per batch rather than one per row.
 * @throws {SeedStorageFailure} when the database refuses a batch.
 */
export async function insertColumns<Model>(
  databaseDriver: DatabaseDriver,
  table: { statement: string; models: Model[] },
  toColumns: (models: Model[]) => unknown[][],
): Promise<void> {
  for (let start = 0; start < table.models.length; start += rowsPerStatement) {
    const batch = table.models.slice(start, start + rowsPerStatement);
    try {
      await databaseDriver.query(table.statement, toColumns(batch));
    } catch (cause) {
      throw new SeedStorageFailure('Generated data could not be written.', { cause });
    }
  }
}
