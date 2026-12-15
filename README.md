# Relevance Studio test

A worked solution to a volume problem: a grid of 500,000 job applications that stays fluid. The problem, the design and the evaluation criteria are in [docs/brief.md](docs/brief.md).

## What works today

A recruiter opens the grid of one organisation and scrolls through its 10,000 generated applications. The grid reads a search index, never the database, one page of 100 rows at a time by cursor; it renders only the rows on screen and keeps at most 5 pages in memory. French and English.

Not yet: filters, sorts and search; more than one organisation; changes after seeding; a frozen order while paging. Each comes in a later merge request.

## Run it

Prerequisites: git, Docker with Compose, and the software factory's shared proxy (`tools/local-proxy/` of the factory), which creates the `proxy` network.

```sh
docker compose up -d --build
npm run seed        # or: docker compose run --rm --build tools npm run seed --workspace tools
```

Then open the grid. Host names follow `<service>.<project>.localhost`, where the project is the clone's folder name, or `COMPOSE_PROJECT_NAME` from `.env` in a worktree:

| Service    | Host name                                 | What                                                                      |
| ---------- | ----------------------------------------- | ------------------------------------------------------------------------- |
| web        | `web.relevance-studio-test.localhost`     | The application grid                                                      |
| api        | `api.relevance-studio-test.localhost`     | The API (`/health`, `/orgs/{org}/applications`)                           |
| kibana     | `kibana.relevance-studio-test.localhost`  | Console of the search index                                               |
| adminer    | `adminer.relevance-studio-test.localhost` | Console of the database (server `db`, user, password and database `grid`) |
| db, search | inside the Compose network only           | PostgreSQL, Elasticsearch                                                 |

No service publishes a host port (base ADR 0015).

## Commands

| Command            | What                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run ci`       | The whole pipeline in its own stack (`<project>-ci`); writes `reports/ci-summary.md`. Also runs before every push. Needs only git and Docker: `sh tools/ci/run-pipeline.sh` does the same. |
| `npm run seed`     | Replaces the data by one generated organisation of 10,000 applications, then indexes it.                                                                                                   |
| `npm run diagrams` | Renders `docs/diagrams/*.mmd` to PNG and records their fingerprints.                                                                                                                       |
| `npm run generate` | Regenerates the contract types from `contract/openapi.yaml`.                                                                                                                               |

Node.js runs only in containers (project ADR 0108).

## Layout

| Folder       | What                                                                                  |
| ------------ | ------------------------------------------------------------------------------------- |
| `contract/`  | The API contract, OpenAPI ([ADR 0110](docs/adr/0110-api-contract.md))                 |
| `api/`       | HTTP API: lists applications from the search index                                    |
| `worker/`    | Indexing: builds application documents from the database and writes them to the index |
| `web/`       | The grid: React, virtualised                                                          |
| `tools/`     | Data generator, pipeline, test reports, diagram checks                                |
| `db/schema/` | Database schema, applied when the database volume is created                          |
| `docs/`      | Brief, decisions, standards, diagrams                                                 |

## Diagrams

- [Infrastructure](docs/diagrams/infrastructure.png)
- [One page of the grid](docs/diagrams/list-applications-page.png)

## Compensations of the local stack

As project ADR 0107 lists them: one Elasticsearch node without replicas, no autoscaling of workers, a schema applied when the database volume is first created (no migration tool yet: `docker compose down --volumes` after a schema change).
