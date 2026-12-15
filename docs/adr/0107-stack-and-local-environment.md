# 0107 — Stack and local environment

**Status**: Proposed · **Date**: 2026-12-15

## Context
Base ADRs 0011, 0015 and 0016 leave to the project its stack, its local install and start commands, its services and host names, and where its clones live. The brief asks for an API contract and a grid that stay fast on hundreds of thousands of rows.

## Decision (*assumed* until the first code lands)
- **Stack**: TypeScript on Node.js; an HTTP API described by OpenAPI (`api/`); a React grid (`web/`); PostgreSQL as the store of applications.
- **Local stack**: `compose.yaml` at the root; `docker compose up -d` installs and starts it. Services and host names: `web.<project>.localhost`, `api.<project>.localhost`, `db` (inside the network only), `adminer.<project>.localhost` as the database console. The README lists them.
- **Cloud stack**: none; the project is a worked solution shown locally, so there is nothing to compensate and no preview environment.
- **Clones**: the main clone `Documents/GitHub/relevance-studio-test/` on the workstation; worktrees in `Documents/GitHub/relevance-studio-test.worktrees/`, as base ADR 0016 places them. No shared service beyond the proxy.
- **HTTPS**: not needed; plain HTTP on `localhost`.

## History
- Created at factorization, software factory v1.3.0.
