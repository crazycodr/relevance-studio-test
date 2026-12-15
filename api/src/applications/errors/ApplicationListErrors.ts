import { BadRequestError, CodedError, UnavailableError } from '../../common/errors/CodedError.ts';

/** The limit is not a whole number between 1 and 200. */
export class InvalidLimit extends BadRequestError {
  readonly code = 'invalid_limit';
}

/** The cursor cannot be read, or it belongs to another organisation. */
export class InvalidCursor extends BadRequestError {
  readonly code = 'invalid_cursor';
}

/** A cursor came with other search parameters: the cursor carries its search, which cannot change while paging. */
export class CursorWithParameters extends BadRequestError {
  readonly code = 'cursor_with_params';
}

/** A parameter is not a filter of the allow-list. */
export class UnsupportedFilter extends BadRequestError {
  readonly code = 'unsupported_filter';
}

/** The sort is not one of the allow-list, or asks for relevance without search text. */
export class UnsupportedSort extends BadRequestError {
  readonly code = 'unsupported_sort';
}

/** A filter of the allow-list has a value its field cannot take. */
export class InvalidFilter extends BadRequestError {
  readonly code = 'invalid_filter';
}

/** The search index did not answer, so no page can be served. */
export class ApplicationSearchUnavailable extends UnavailableError {
  readonly code = 'search_unavailable';
}

/** The search index answered in a shape the API does not expect: a defect, not an outage. */
export class UnexpectedSearchAnswer extends CodedError {
  readonly code = 'unexpected_search_answer';
}
