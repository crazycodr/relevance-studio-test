# 0016 — Parallel work uses one git worktree and one stack per merge request

Copied from software factory base ADR 0016, base version 1

**Status**: Adopted · **Date**: 2026-12-09 · **Base version**: 1

## Context
Several agent sessions work on one project at the same time, one per merge request (base ADR 0005), on the developer's workstation (base ADR 0014). Two sessions in one folder overwrite each other's files and switch each other's branch. Copying the folder by hand duplicates its history, drifts from the remote, and leaves copies nobody knows are stale. Each session also runs the project's stack (base ADR 0015), and two stacks started from folders with the same name share their containers and data.

## Decision

### Folders
- **The main clone** of a project, `<project>/`, stays on `main` and is never edited by a session. It is where the operator reads the current state and where worktrees are created from.
- **Each merge request gets its own git worktree**, in a sibling folder: `<project>.worktrees/<branch>/`, the branch name with `/` replaced by `-` (for instance `shop.worktrees/feat-cancel-unpaid-order/`). It is created with `git worktree add`, from `main` or from its parent branch when stacked (base ADR 0008).
- **One session works in one worktree**, and only there. A session never opens another merge request's worktree.
- Worktrees live **outside** the main clone, so no tool of the main clone (search, linters, Compose) ever sees them.

### Stacks
- **Each worktree runs its own stack.** Its `.env`, not committed, sets `COMPOSE_PROJECT_NAME=<project>-<branch>`, so its containers, networks, volumes and host names (`<service>.<project>-<branch>.localhost`, base ADR 0015) are its own. The main clone's stack uses `<project>`.
- The pipeline's stack of a worktree (base ADR 0012) takes the worktree's name with a `-ci` suffix.
- **Stacks not in use are stopped** (`docker compose stop`), so five worktrees do not hold five running stacks; a session starts its stack when it needs it.
- Dependencies are installed inside each worktree's containers (base ADR 0014), never shared between worktrees.

### Lifecycle
- **Created** by the session that starts the merge request, before its first change.
- **Removed** once the merge request is merged or closed, by the session or the coordinating agent: `docker compose down --volumes` in the worktree, then `git worktree remove`, then the local branch is deleted. `git worktree prune` clears what a crashed session left.
- A worktree with uncommitted changes is never removed: it is reported.

## Consequences
- Five merge requests progress side by side, each with its files, its branch, its stack and its data.
- Every worktree shares the main clone's object store: no second download of the history.
- The operator finds any merge request's work under `<project>.worktrees/`, named after its branch.

## Rejected
- **Copying the main folder**: a second history that drifts from the remote, and copies left behind.
- **Several sessions in one folder**: one session's branch switch or file change breaks another's work.
- **Worktrees inside the main clone**: tools of the main clone index, lint or mount them.
- **One shared stack for all worktrees**: one merge request's migration or data breaks the others' tests.

## Left to the project
A later project ADR defines, only where it departs from the above: where its clones live, and any service the worktrees share on purpose.
