# 0100 — Quality standards

**Status**: Proposed · **Date**: 2026-12-15

## Context
Base ADR 0009 asks the project to list the standards it adopts, their versions, and what each leaves to the project.

## Decision
The project adopts, from software factory v1.3.0, verbatim in `docs/standards/`:

| Area | Standard | Version |
|---|---|---|
| Code style | [code-style](../standards/code-style/README.md), with the TypeScript linting page only | 4 |
| Testing | [testing](../standards/testing/README.md) | 3 |
| Reviewing | [visual-evidence](../standards/reviewing/visual-evidence.md) | 3 |
| Documentation | [diagrams](../standards/documentation/diagrams.md) | 3 |

What they leave to the project, *assumed* until the first code lands:
- **Domains and file roles (CQ-9, CQ-29)**: one domain, `applications`; deployable units `api/`, `worker/` and `web/` (project ADR 0107 lists them; this list is kept in step).
- **Composition roots**: `api/src/main.ts`, `worker/src/main.ts` and `web/src/main.tsx`.
- **Shared code (CQ-23)**: the API contract types, generated from the OpenAPI description into both units.
- **Internationalisation (CQ-32)**: French and English (project ADR 0101); every interface text by key.
- **Testing**: Vitest for unit and integration tests, Playwright for end-to-end; integration tests run against PostgreSQL, Elasticsearch, Redis and RabbitMQ in the pipeline's stack; JUnit XML and lcov reports in `reports/`; no coverage threshold.
- **Reviewing**: captures with Playwright; evidence uploaded to the merge request.
- **Diagrams**: in `docs/diagrams/`, Mermaid sources rendered to SVG.

Not copied: the linting pages for JavaScript and PHP, languages the project does not use; the code-style README still lists them. No departure from any rule.

## History
- Created at factorization, software factory v1.3.0.
