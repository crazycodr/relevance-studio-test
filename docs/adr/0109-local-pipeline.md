# 0109 — Local pipeline

**Status**: Proposed · **Date**: 2026-12-15

## Context
Base ADR 0012 leaves to the project the pipeline command, its steps, its hosting and the tools a machine needs.

## Decision
- **Command**: `npm run ci`, run inside the pipeline's own Compose stack.
- **Steps**: ESLint and Prettier; `tsc --noEmit`; OpenAPI types and diagrams up to date; Vitest unit tests; Vitest integration tests against PostgreSQL, Elasticsearch, Redis and ElasticMQ; build and stack health; Playwright end-to-end tests on a seeded set of applications.
- **Load test**: outside the pipeline, `npm run load`, on 1,000,000 then 2,000,000 generated applications against the targets of the brief; its report is the evidence of a merge request that changes the read or write path.
- **Hosting**: none (project ADR 0102).
- **Tools a machine needs**: git and Docker with Compose.

## History
- Created at factorization, software factory v1.3.0.
