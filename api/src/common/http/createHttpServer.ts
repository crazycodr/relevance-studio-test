import Fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import { registerApplicationController } from '../../applications/controllers/ApplicationController.ts';
import type { ApplicationSearchRepository } from '../../applications/repositories/ApplicationSearchRepository.ts';
import { registerHealthController } from '../../health/controllers/HealthController.ts';
import type { SearchDriver } from '../drivers/SearchDriver.ts';
import { registerErrorBoundary } from './ErrorBoundary.ts';

/** Builds the HTTP server from its collaborators, so tests can build it with theirs. */
export function createHttpServer(dependencies: {
  searchDriver: SearchDriver;
  applicationSearchRepository: ApplicationSearchRepository;
  isLogging: boolean;
}): FastifyInstance {
  const server = Fastify({ logger: dependencies.isLogging });
  registerErrorBoundary(server);
  registerHealthController(server, dependencies);
  registerApplicationController(server, dependencies);
  return server;
}
