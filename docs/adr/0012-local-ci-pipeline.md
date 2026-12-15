# 0012 — The pipeline is one local command; a hosted pipeline only calls it

Copied from software factory base ADR 0012, base version 3

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 3


## Context
Base ADR 0011 makes the whole application run locally, and base ADR 0009 needs the checks of the adopted standards (lint, type checks, every test level) to run before a merge. A pipeline file that only a hosting service runs drifts from the commands developers run, and some hosts offer no runner at all. Claude threads must also be able to run the exact pipeline on the machine before pushing.

## Decision
- **One command is the pipeline** (`npm run ci` or the stack's equivalent). It runs, in order, and stops at the first failure:
  1. lint and formatting (code-style standard, base ADR 0009);
  2. type checks;
  3. generated artefacts are up to date (API types, diagrams, shared-code copies);
  4. unit tests;
  5. integration tests against their real dependencies;
  6. the application builds and its stack becomes healthy;
  7. end-to-end tests against that stack.
- **Readable results**: each suite writes its report (testing standard, base ADR 0009), and the pipeline adds `reports/ci-summary.md`: overall result, date, commit, and each step with its result and duration.
- **The summary is evidence of one commit only.** The pipeline writes it itself, never a person or an agent by hand, with the full hash of the commit it ran on, and marks the run as not valid for that commit when the working tree held uncommitted changes. A summary whose commit is not the head of the branch proves nothing about the branch.
- **The pipeline's stack is its own.** It starts the application under its own name, ports and data, so a run never stops, rebuilds or replaces the stack someone is developing on or showing, and two clones of the repository on one machine never share a stack. Its test data is never the development or demonstration data.
- **Run before every push**: a versioned `pre-push` git hook runs the pipeline; installing the project's dependencies points git at the versioned hooks folder. A push with a failing pipeline is refused. The hook does not run the pipeline again when `reports/ci-summary.md` is already green for the exact commit being pushed and the working tree holds no uncommitted change; in every other case it runs the whole pipeline.
- **A hosted pipeline, when the host offers runners, only calls that same command**, so local and hosted results cannot differ. Where there is no runner, there is no hosted pipeline file at all.
- The pipeline script is tooling code under the code-style standard (base ADR 0009): steps are constants, the run is a stateless service, the shell is reached through a driver, and the summary has unit tests.

## Consequences
- Running the pipeline needs the project's runtime and tools on the machine (defined by a project ADR).
- Auto-merge once the pipeline succeeds (base ADR 0007) needs a hosted pipeline. Without one, the merge request states the result of the local run with its `reports/ci-summary.md`, and is merged on authorisation.
- `git push --no-verify` skips the hook; the merge request then states the result of the pipeline on its branch.
- The merge request links the summary of its head commit; a reviewer checks that commit before anything else.

## Rejected
- **A hosted pipeline file that no one can run locally**: it drifts from the real commands.
- **A pipeline file kept "for later" on a host with no runner**: it never runs, and every pipeline stays pending.
- **Running only some checks before a push**: end-to-end tests are the ones that catch a broken build or stack.
- **A pipeline result written or copied by hand into a merge request**: it drifts from the commit it claims to cover.
- **One stack shared by the pipeline and the people using the application**: a run replaces the application being shown, and a push waits until the shown application can be rebuilt.

## Left to the project
A later project ADR defines: the command, the actual steps, the hosting (runner or none), the tools a machine needs.

## History
- Base version 2: the pipeline writes its summary itself, for the exact commit it ran on; a summary of another commit, or of a working tree with uncommitted changes, is no evidence. The pre-push hook skips a run already green for the pushed commit.
- Base version 3: the pipeline runs its own stack, apart from the development and demonstration stacks and from other clones.
