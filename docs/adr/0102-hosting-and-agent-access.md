# 0102 — Hosting service and agent access

**Status**: Proposed · **Date**: 2026-12-15

## Context
Base ADR 0004 leaves to the project its hosting service, CLI and tokens; base ADR 0007 leaves whether a hosted pipeline exists and any protection the host refuses.

## Decision
- **Hosting service**: GitHub, repository `crazycodr/relevance-studio-test`; CLI `gh`.
- **Hosted pipeline**: none (*assumed*); the local pipeline of base ADR 0012 is the only one, so the protection of `main` requires no check.
- **Agents' token**: a fine-grained GitHub token limited to this repository, *Contents* and *Pull requests* in read and write, *Administration* in read only, kept in the agents' credential store on the workstation, never in the repository.
- **Protections refused by the host**: none known; the factorization report records the check.

## History
- Created at factorization, software factory v1.3.0.
