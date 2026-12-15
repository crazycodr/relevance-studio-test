import { CodedError } from '../../common/errors/CodedError.ts';

/** A page of applications could not be read; the recruiter may retry. */
export class ApplicationPageUnavailable extends CodedError {
  readonly code = 'application_page_unavailable';
}
