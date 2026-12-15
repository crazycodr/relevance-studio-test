# 0107 — Stack and local environment

**Status**: Proposed · **Date**: 2026-12-15

## Context
Base ADRs 0011, 0015 and 0016 leave to the project its stack, its local install and start commands, its services and host names, and where its clones live. The design in the brief settles the parts: a database for writes, a search index for the list, a queue and workers between them, and an ID cache for paging.

## Decision
- **Stack**: TypeScript on Node.js. Units: `api/` (HTTP API described by OpenAPI), `worker/` (indexing and index check), `web/` (React grid), and `tools/` (data generator, pipeline, reports), with the contract in `contract/`. PostgreSQL is the source of truth, Elasticsearch the search index, Redis the ID cache.
- **Queue**: RabbitMQ, a service that runs in Docker, since the project runs locally only (*assumed* over Kafka or Redis Streams). Two queues: interactive changes, and bulk propagations at low priority.
- **Local stack**: `compose.yaml` at the root; `docker compose up -d` installs and starts it. Behind the proxy: `web`, `api`, `kibana` (index console), `rabbitmq` (queue console) and `adminer` (database console), at `<service>.<project>.localhost`. Inside the network only: `db`, `search`, `cache`, `queue`, `worker`. The README lists them.
- **Cloud stack**: none is deployed; the project is shown locally, with no preview environment.
- **Compensations**: no autoscaling on queue lag; one Elasticsearch node for a cluster (no replicas, so no replica scaling); one worker replica, scaled by hand with `docker compose up --scale worker=N`.
- **Clones**: the main clone `Documents/GitHub/relevance-studio-test/` on the workstation; worktrees in `Documents/GitHub/relevance-studio-test.worktrees/` (base ADR 0016). No shared service beyond the proxy.
- **HTTPS**: not needed; plain HTTP on `localhost`.

## History
- Created at factorization, software factory v1.3.0.
- Adjusted with the first code: the `tools/` unit.
