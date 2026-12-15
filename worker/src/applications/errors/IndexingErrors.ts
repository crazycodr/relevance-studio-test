import { CodedError } from '../../common/errors/CodedError.ts';

/** Applications could not be read from the database for indexing. */
export class ApplicationRecordsUnavailable extends CodedError {
  readonly code = 'application_records_unavailable';
}

/** Application documents could not be written to the search index. */
export class ApplicationIndexUnavailable extends CodedError {
  readonly code = 'application_index_unavailable';
}
