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
- **Domains and file roles (CQ-9, CQ-29)**: one domain, `applications`, beside `common` (and `health` in the API); deployable units `api/`, `worker/` and `web/`, and the tooling unit `tools/` (project ADR 0107 lists them; this list is kept in step). File roles added to CQ-9's list: `adapters/` (CQ-16), `errors/` (CQ-21), `http/` (the API's server and error boundary), `i18n/` with `locales/`, `contract/` (generated types), and the `seed/`, `pipeline/`, `reports/`, `diagrams/` and `stack/` folders of `tools/`.
- **Composition roots**: `api/src/main.ts`, `worker/src/reindex.ts`, `web/src/main.tsx`, and each `tools/src/*/main.ts`.
- **Shared code (CQ-23)**: the API contract types, generated from the OpenAPI description into both units.
- **Internationalisation (CQ-32)**: French and English (project ADR 0101); every interface text by key.
- **Testing**: Vitest for unit and integration tests, Playwright for end-to-end; integration tests run against PostgreSQL, Elasticsearch, Redis and RabbitMQ in the pipeline's stack; JUnit XML and lcov reports in `reports/`; no coverage threshold.
- **Reviewing**: captures with Playwright; evidence uploaded to the merge request.
- **Diagrams**: in `docs/diagrams/`, Mermaid sources rendered to PNG by `npm run diagrams`, with the SHA-256 of each source in `<name>.fingerprint`.

- **Coverage in reviews (TS-10)**: the lcov report and its readable summary stay in the local `reports/<suite>/coverage/`, and the merge request carries the summary. Departure: no line-by-line view in the merge request, as the project has no hosted pipeline nor coverage service (project ADR 0102); accepted by the operator on 2026-12-15.

Not copied: the linting pages for JavaScript and PHP, languages the project does not use; the code-style README still lists them. No other departure from any rule.

## History
- Created at factorization, software factory v1.3.0.
- Adjusted with the first code (merge request 1 of the application grid): units, composition roots, added file roles and the diagram format, as the code has them.
- Adjusted on 2026-12-15: coverage shown in reviews by its summary only, without a line-by-line view (TS-10), as the operator decided.
