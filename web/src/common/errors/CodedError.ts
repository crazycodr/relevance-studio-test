/** Base of every error the grid throws on purpose: a stable code, and the error it wraps as its cause. */
export abstract class CodedError extends Error {
  abstract readonly code: string;

  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = new.target.name;
  }
}
