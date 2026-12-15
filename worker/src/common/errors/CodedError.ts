/** Base of every error the system throws on purpose: a stable code, and the error it wraps as its cause. */
export abstract class CodedError extends Error {
  abstract readonly code: string;

  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = new.target.name;
  }
}

/** Base of the errors caused by a request the caller can fix. */
export abstract class BadRequestError extends CodedError {}

/** Base of the errors caused by a dependency that does not answer; the caller may retry. */
export abstract class UnavailableError extends CodedError {}
