# 0106 — Actions approved at setup

**Status**: Proposed · **Date**: 2026-12-15

## Context
Base ADR 0004 asks the project to list every action of its work that the agents' environment refuses without approval, so the operator approves each one once.

## Decision
The operator approves once, in the agents' environment settings:
- `git push` of `feat/`, `fix/`, `docs/`, `chore/` and `test/` branches to `origin` (never `main`);
- opening merge requests with `gh` on this repository;
- `docker compose` commands in the project's clones and worktrees (base ADRs 0015, 0016);
- `npm run ci` and the versioned `pre-push` hook (base ADR 0012);
- `git worktree add` and `git worktree remove` in `relevance-studio-test.worktrees/`.

Merges are never approved in advance: each one is authorised explicitly (base ADR 0007).

## History
- Created at factorization, software factory v1.3.0.
