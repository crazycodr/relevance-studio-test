# 0105 — Working method and reporting channel

**Status**: Proposed · **Date**: 2026-12-15

## Context
Base ADR 0006 leaves to the project the working method and the channel used to direct agents and receive their reports.

## Decision
- Agents are directed from a **Claude project**: a coordinating session in the project chat starts one thread per piece of work; each thread reports there, with a checklist kept up to date and `PROGRESSION.md` in its working folder.
- Work is planned with the `prepare-plan` skill into `plans/` (not committed) and carried out with `apply-plan`, one merge request per session (base ADR 0005).

## History
- Created at factorization, software factory v1.3.0.
