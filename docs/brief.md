# Brief

As given by the operator, translated to English (base ADR 0003); the original is in French.

> **A real problem, your solution.** Here are five problems our platform really has. Pick one. Solve it, or explain your approach and why. We are looking for people who solve problems.
>
> **Chosen problem: Volume — 500,000 applications, a grid that stays fluid.**
> A recruiter opens the list of her organisation's applications: hundreds of thousands of rows, filters, sorts, and colleagues who change the same files at the same time.
> Design the API contract and the grid so that the first screen shows fast, and the rest too, even when the volume doubles. Tell us what you load, when, and what you refuse to load.

## Evaluation criteria

As given by the operator, translated to English.

**What will be looked at**
- What the solution solves, and how.
- The why and the how: the design patterns chosen, and the simple solution that comes out of them.
- How it holds in a multi-tenant environment: a thousand organisations, one codebase.
- The choices and trade-offs: why this solution and not another.

**Rules of the game**
- Every tool is allowed: AI coding agents, libraries, documentation, any Azure, AWS or GCP resource. Say what was used and why.
- Lines of code are not counted; a README explaining the approach and its reasons can be enough.
- External services (mail, chat, antivirus…) may be simulated: the logic is judged, not the access.
- Delivered as a link to a GitHub repository, a video presentation, or both.

The operator's decision: the solution is proven running locally.

## Design

The grid never reads the database. It reads a denormalised Elasticsearch index, kept in sync by a queue and workers, and pages with a cursor that caches application IDs only. The first screen costs 100 IDs and 100 documents, whether the organisation holds 500,000 applications or 1,000,000.

### Data model

The row of the grid is an **application**: one candidate applying to one job opening. A candidate may apply several times, even to the same job opening; each application is its own row.

| Entity | Volume per organisation | In the grid |
|---|---|---|
| Organisation | 1 | Scope of every read |
| Recruiter | 10 to 500 | As owner |
| Job opening | 100 to 5,000 | Title, department, location |
| Candidate | 300,000 to 400,000 | Name, email |
| **Application** | **500,000, then 1,000,000** | **One row** |
| Evaluation | 1 to 5 per application | Score only |
| Note, attachment, activity | up to 50 per application | No (last activity date only) |
| Tag | 50 to 500 | As chips |

Indexed application fields: `id`, `revision`, `candidate_id`, `candidate_name`, `candidate_email`, `job_id`, `job_title`, `department`, `location`, `stage`, `status`, `rejection_reason`, `owner_id`, `source`, `tags`, `score`, `applied_at`, `last_activity_at`, `updated_at`. Fields copied from the candidate and the job opening are rewritten by the workers when those change.

**Out of scope** (other briefs or a full system): per-recruiter visibility, hiring pipeline stages, custom fields, how the score is computed, and search in CV text (normally a vector search). Concurrent edits would use optimistic concurrency: the `PATCH` sends the revision it read in `If-Match`, and gets `412` if it changed.

### Quantities (assumed)

| Quantity | Today | Doubled |
|---|---|---|
| Applications per organisation | 500,000 | 1,000,000 |
| Index size (about 2 KB per application) | 1 GB | 2 GB |
| Writes at peak | 10 per second | 20 per second |
| One bulk action or job opening rename | up to 5,000 applications | up to 10,000 |
| Recruiters online at once | 50 | 100 |
| List requests at peak | 10 per second | 20 per second |
| One cache entry (1,000 IDs) | about 15 KB | about 15 KB |

### Constraints

| Part | What it cannot do at this volume | Consequence |
|---|---|---|
| Browser | Hold 500,000 rows (about 200 MB of JSON) | A 100-row window in a virtualised grid |
| Database | Deep `OFFSET`, filtered counts, relevance, five joins per row at 20 requests per second | Source of truth and writes only |
| Elasticsearch | Show a write in search before its refresh (1 s); page past 10,000 with `from`/`size`; count exactly past 10,000 | Order from the cache, content from `mget` by ID (real-time); no paging past the cached rows; estimated totals |
| Queue | Deliver exactly once, in order | Idempotent workers, external versioning |

### Architecture

- **Write path**: grid → API → database → queue → workers → index.
- **Read path**: grid → API → ID cache (order) → index `mget` (content). The database is never read for the list.

#### 1. One index carries the whole list

- One denormalised document per application with everything the grid shows, filters, sorts or searches.
- `keyword` fields for filters and sorts, `text` fields with a French analyser for search, `search_as_you_type` on the candidate name.
- Relevance: BM25 with boosts (candidate name ×5, job title ×3, tags ×2), then a `function_score` favouring recent, active applications. `id` breaks ties so the order is total.
- Documents are routed by organisation, so a query touches one shard.

#### 2. A queue keeps the index in sync

1. The API writes to the database (optimistic concurrency), then publishes the ID and revision to RabbitMQ, which runs in Docker like the rest of the stack. No outbox: it is only worth its weight when one write spans several systems.
2. A worker reloads the application from the database, builds the full document and indexes it with `version_type=external` and the revision. A late or replayed message is rejected by the index.
3. Bulk propagations (bulk actions, job opening renamed) use a separate low-priority queue, in batches of 500, so they never delay interactive changes.
4. Workers autoscale on queue lag; target: 2 s at p95 from database write to index.
5. A scheduled worker reads the applications changed since its last run (`updated_at`, kept by a database trigger so scripts and migrations are covered), checks their revisions against the index by `mget` in batches, and republishes the stale IDs. This catches a lost publish, a dead-lettered message or a write outside the API. A full reindex into a new index with an alias swap is the last resort.

#### 3. A cursor backed by an ID cache

- **Search key** = hash of everything that affects the search: organisation, normalised filters, sort, search text, relevance settings version. The position is not part of it.
- **Value** (Redis): IDs of the first 10 pages (1,000 IDs), sort values of the last one, total and facets. About 15 KB.
- **Each page**: read the slice of IDs, extend the 5-minute TTL, then `mget` the documents from the index.
- **Nothing past page 10**: the list stops at 1,000 rows. The grid shows the total and asks the recruiter to narrow the search. Paging deeper would mean searching the index again for every page, which is what this design avoids.
- **Lifetime**: the key is only used to page. Changing the sort, a filter or the search text, or leaving the grid, drops it; it is no longer extended and dies with its TTL.
- **Expired key**: the search is replayed, the entry rebuilt, and the response says `reordered: true`.
- **One build per key**: a short `SET NX` lock makes a second identical request wait instead of rebuilding.

The code must explain this choice where the entry is written and where a page is read, in substance:

```text
This cache holds application IDs only, in search-result order.
It freezes the order of rows while paging (no gaps, no duplicates between pages),
but not their content: every page re-reads the documents by ID from the index (mget, real-time).
So when the recruiter refreshes, rows stay in place and show up to date.
Never store content here: it would be stale after the first change.
```

**Expected grid behaviour**

1. Order is frozen, content is not. An application moved from "New" to "Interview" stays in place in the "New" view, up to date, flagged `matches: false` and greyed. A deleted application is skipped.
2. New applications appear only with a new search: the grid offers a forced refresh button that drops the key.

### API contract

| Call | Purpose |
|---|---|
| `GET /orgs/{org}/applications?{filters}&sort=&q=&limit=` | New search: first page, cursor, total, facets |
| `GET /orgs/{org}/applications?cursor=` | Next page; no other search parameter accepted |
| `GET /orgs/{org}/applications/{id}` | Full application, when opened |
| `PATCH /orgs/{org}/applications/{id}` | Change, with `If-Match: <revision>` |
| `POST /orgs/{org}/applications/jobs` | Bulk action or export, asynchronous (`202`) |

```json
{
  "rows": [
    { "id": "app_9f3", "revision": 14, "candidate_name": "Awa Diallo", "job_title": "Backend developer",
      "stage": "screening", "status": "new", "applied_at": "2026-12-14T09:12:00Z",
      "score": 82, "relevance": 11.4, "matches": true }
  ],
  "cursor": "eyJwIjp7InN0YXR1cyI6...",
  "total": { "value": 48200, "exact": false },
  "facets": { "stage": { "screening": 31000, "new": 17200 } },
  "reordered": false
}
```

- **Cursor**: opaque; carries the normalised search parameters and the position. The server derives the search key from it and can rebuild an expired entry.
- **`limit`**: 100 by default, 200 at most. No page number, no `offset`. The last cached page returns no cursor.
- **Total**: exact up to 10,000, estimated beyond; total and facets come with the first page only.
- **Filters and sorts**: allow-list below; anything else returns `400`. With `q`, the default sort is relevance.

| Field | Filters | Sort |
|---|---|---|
| `applied_at`, `updated_at`, `last_activity_at` | range | yes |
| `status`, `stage`, `job_id`, `owner_id`, `source`, `department` | `eq`, `in` | `status`, `stage`, `job_title` |
| `tags` | contains | no |
| `score` | range | yes |
| `candidate_name` | prefix | yes |
| `q` | full text | `relevance` |

| Error | When |
|---|---|
| `400 unsupported_filter`, `unsupported_sort` | Field outside the allow-list |
| `400 cursor_with_params` | Cursor sent with other search parameters |
| `412 precondition_failed` | `If-Match` no longer matches the current revision |

### What we load, when, and what we refuse

| When | What is loaded |
|---|---|
| Grid opens | One request: 100 rows of the default view, total and facets |
| Scroll within one page of the end | Next page by cursor |
| Filter, sort or search text changes | New search, after a 250 ms debounce; the request in flight is aborted |
| Row hovered for 150 ms | Full application, prefetched |
| Row opened | Full application (CV, notes, history, attachments) |

The grid renders only visible rows plus 10 (fixed row height) and keeps at most 5 pages in memory. "Select all" stores the filter expression and exclusions, never 500,000 IDs.

| Refused | Instead |
|---|---|
| The whole list, even in the background | A 100-row window |
| Page numbers and `OFFSET` | Cursor |
| Paging past the first 1,000 rows | Narrow the search; the total says how many rows match |
| An exact total on every request | Exact up to 10,000, estimated beyond |
| Columns outside the grid (CV, notes, history) in the list | Loaded when the application is opened |
| Filters or sorts outside the allow-list | `400` |
| Filtering or sorting the whole set in the browser | Always on the server |
| Export from the grid | Asynchronous job |
| Candidate photos in rows | Initials |

### When the volume doubles

A served page does not depend on volume: 100 IDs from the cache, 100 documents by ID. What grows has its own lever:

- **Index size** (1 GB to 2 GB): one shard holds 30 to 50 GB; past that, a dedicated index with more shards.
- **Writes** (10 to 20 per second): more workers, triggered by queue lag.
- **Bulk propagations**: separate queue, batches of 500, bulk indexing.
- **Search key builds**: index replicas.

Validation: a load test on 1,000,000 then 2,000,000 generated applications, 100 simulated recruiters and 20 writes per second. Targets at p95: 150 ms per list request on the server, 1 s to an interactive first screen, 400 ms after a filter or sort change, queue lag under 2 s.

### Risks

| Risk | Mitigation |
|---|---|
| Queue lag (bulk spike, workers down) | System metrics (queue lag, indexing time, request p95) with alerts on the targets; when they degrade, adjust the architecture (workers, shards, replicas) rather than hide it in the client |
| Stale index (lost publish, worker bug) | Scheduled check worker, dead-letter queue alert, full reindex as last resort |
| Frozen order read as wrong | Greyed `matches: false` rows, forced refresh button |
| Rights or assignment changing while paging | Assignment: caught when listing or, at worst, when editing. User rights: the JWT is revoked, the recruiter signs in again and gets a new search key |
