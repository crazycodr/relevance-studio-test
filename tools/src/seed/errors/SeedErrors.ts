import { CodedError } from '../../common/errors/CodedError.ts';

/** Generated data could not be written to the database. */
export class SeedStorageFailure extends CodedError {
  readonly code = 'seed_storage_failure';
}
