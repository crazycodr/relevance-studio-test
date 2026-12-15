# 0108 — Work on the developer's workstation

**Status**: Proposed · **Date**: 2026-12-15

## Context
Base ADR 0014 leaves to the project how agent sessions reach the workstation, its tools, where the agents' token lives, the isolated container and any work allowed in the cloud.

## Decision
- **Reach**: a Remote Control session started from the project's threads, in the main clone or a worktree.
- **Tools**: git, `gh`, Docker Desktop with Compose, and the shared proxy from the software factory's `tools/local-proxy/`. Node.js runs only in containers.
- **Token**: the agents' token of project ADR 0102, in the workstation's credential manager.
- **Isolated container**: not needed; the project holds no third-party content.
- **Cloud work**: only the two cases of base ADR 0014.

## History
- Created at factorization, software factory v1.3.0.
