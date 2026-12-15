import type { FastifyError, FastifyInstance } from 'fastify';
import type { components } from '../contract/openapi.generated.ts';
import { BadRequestError, UnavailableError } from '../errors/CodedError.ts';
import type { CodedError } from '../errors/CodedError.ts';

type ErrorResponse = components['schemas']['Error'];
type PublicErrorCode = ErrorResponse['code'];

/**
 * The outermost error boundary of the API: maps each error to its response in one place,
 * and logs the whole chain of causes of what it cannot map.
 */
export function registerErrorBoundary(server: FastifyInstance): void {
  server.setErrorHandler((error: FastifyError | Error, request, reply) => {
    if (error instanceof BadRequestError) {
      return reply.code(400).send(toErrorResponse(error));
    }
    if (error instanceof UnavailableError) {
      request.log.warn({ err: error }, error.message);
      return reply.code(503).send(toErrorResponse(error));
    }
    request.log.error({ err: error }, 'Unexpected error');
    const response: ErrorResponse = { code: 'internal_error', message: 'Something went wrong.' };
    return reply.code(500).send(response);
  });

  server.setNotFoundHandler((_request, reply) => {
    const response: ErrorResponse = { code: 'not_found', message: 'No such route.' };
    return reply.code(404).send(response);
  });
}

function toErrorResponse(error: CodedError): ErrorResponse {
  return { code: toPublicCode(error.code), message: error.message };
}

const publicCodes: readonly string[] = [
  'invalid_limit',
  'invalid_cursor',
  'cursor_with_params',
  'unsupported_filter',
  'unsupported_sort',
  'invalid_filter',
  'search_unavailable',
];

function toPublicCode(code: string): PublicErrorCode {
  // Safe: only the codes listed in the contract pass this check.
  return publicCodes.includes(code) ? (code as PublicErrorCode) : 'internal_error';
}
