/** A request the API answered with an error, or did not answer. */
export class HttpRequestFailure extends Error {
  readonly code = 'http_request_failure';

  constructor(
    message: string,
    readonly status: number | undefined,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = 'HttpRequestFailure';
  }
}

export interface HttpDriver {
  /**
   * Reads one JSON resource.
   * @throws {HttpRequestFailure} when the API answers with an error status or does not answer.
   */
  getJson: (path: string, signal: AbortSignal | undefined) => Promise<unknown>;
}

/** The only code of the grid that talks to the network. */
export function createFetchHttpDriver(settings: { baseUrl: string }): HttpDriver {
  return Object.freeze({
    async getJson(path: string, signal: AbortSignal | undefined): Promise<unknown> {
      let response: Response;
      try {
        response = await fetch(`${settings.baseUrl}${path}`, { signal: signal ?? null });
      } catch (cause) {
        throw new HttpRequestFailure(`No answer for ${path}.`, undefined, { cause });
      }
      if (!response.ok) {
        throw new HttpRequestFailure(`${path} answered ${response.status}.`, response.status);
      }
      return response.json();
    },
  });
}
