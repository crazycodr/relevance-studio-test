import { BadRequestError, CodedError, UnavailableError } from '../../common/errors/CodedError.ts';

/** The limit is not a whole number between 1 and 200. */
export class InvalidLimit extends BadRequestError {
  readonly code = 'invalid_limit';
}

/** The cursor cannot be read, or it belongs to another organisation. */
export class InvalidCursor extends BadRequestError {
  readonly code = 'invalid_cursor';
}

/** The search index did not answer, so no page can be served. */
export class ApplicationSearchUnavailable extends UnavailableError {
  readonly code = 'search_unavailable';
}

/** The search index answered in a shape the API does not expect: a defect, not an outage. */
export class UnexpectedSearchAnswer extends CodedError {
  readonly code = 'unexpected_search_answer';
}
