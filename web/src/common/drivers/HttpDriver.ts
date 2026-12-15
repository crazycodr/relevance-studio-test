import { CodedError } from '../errors/CodedError.ts';

/** A request the API answered with an error, with something else than JSON, or did not answer. */
export class HttpRequestFailure extends CodedError {
  readonly code = 'http_request_failure';
}

export interface HttpDriver {
  /**
   * Reads one JSON resource.
   * @throws {HttpRequestFailure} when the API answers with an error status or no JSON, or does not answer.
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
        throw new HttpRequestFailure(`No answer for ${path}.`, { cause });
      }
      if (!response.ok) {
        throw new HttpRequestFailure(`${path} answered ${response.status}.`);
      }
      try {
        return await response.json();
      } catch (cause) {
        throw new HttpRequestFailure(`${path} did not answer JSON.`, { cause });
      }
    },
  });
}
