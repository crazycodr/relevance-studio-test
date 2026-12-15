import pg from 'pg';
import { CodedError } from '../errors/CodedError.ts';

/** The database refused or did not answer a statement. */
export class DatabaseDriverFailure extends CodedError {
  readonly code = 'database_driver_failure';
}

export interface DatabaseDriver {
  /**
   * Runs one statement and returns its rows.
   * @throws {DatabaseDriverFailure} when the database refuses the statement or does not answer.
   */
  query: <Row>(statement: string, values: unknown[]) => Promise<Row[]>;
  /** Releases the connections. */
  close: () => Promise<void>;
}

/** The only code that talks to PostgreSQL. */
export function createPostgresDriver(settings: { url: string }): DatabaseDriver {
  const pool = new pg.Pool({ connectionString: settings.url, max: 4 });

  return Object.freeze({
    async query<Row>(statement: string, values: unknown[]): Promise<Row[]> {
      try {
        const result = await pool.query(statement, values);
        // Safe: each repository states the columns its statement selects.
        return result.rows as Row[];
      } catch (cause) {
        throw new DatabaseDriverFailure('The database refused or did not answer a statement.', { cause });
      }
    },

    async close(): Promise<void> {
      await pool.end();
    },
  });
}
