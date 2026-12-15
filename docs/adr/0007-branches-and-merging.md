# 0007 — Branches, commits and merging

Copied from software factory base ADR 0007, base version 4

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 4

## Context
Several agents work on the same repositories in parallel, and reviews happen away from a desk. `main` must always build and pass its tests, and its history must read as a list of changes.

## Decision

### Branches and commits
- No commit goes directly to `main`. Each piece of work goes on its own branch (`feat/…`, `fix/…`, `docs/…`, `chore/…`, `test/…`), then a merge request.
- Commit messages follow Conventional Commits. Each commit adds only the files its task touched, by name, since several agents may share a folder.

### Tags
- Release tags follow **Semantic Versioning** (`vMAJOR.MINOR.PATCH`): MAJOR for an incompatible change, MINOR for a compatible addition, PATCH for a compatible fix.
- A tag is applied **only on the operator's decision**: an agent proposes the version number with its reason, and tags once the operator says so.

### Merging
- A merge request is merged once its pipeline passes **and** a merge is authorised: someone with authority says so **explicitly in a thread**, or approves it in the hosting service.
- **A merge settles no open choice.** A choice an agent made alone, that the brief, the plan, the ADRs and the reference projects (base ADR 0004) do not settle, is put to the operator as a question before the merge request is opened. A merge request that still holds an unanswered choice lists it at the top of its description, and is merged only once each choice has an explicit answer; a choice that departs from an ADR or a reference project always needs one.
- A merge request is **up to date with `main`** when it is announced for review: its description names the commit of `main` it was last merged with, and its pipeline passed after that merge. When another merge request lands first, it is brought up to date again before its own merge.
- **A merge is pinned to the commit it was authorised for.** The merge names the head commit of the merge request, and the hosting service refuses it if the branch moved since (for instance the expected-head option of the merge command or API, `--sha` or `sha`). A merge started right after a push waits until the hosting service shows that push as the head.
- *Planned, not yet in force*: risk classification. A merge request validated by a strict code-review bot, which checks that it fulfils the request and judges its impact low, may merge automatically.

### Repository settings
- Every repository **squashes commits when merging** (one commit per merge request on the target branch) and **deletes the source branch on merge**. Temporary commits on a branch need no hand rewriting.
- Every repository has **auto-merge once the pipeline succeeds** enabled. When a merge is authorised while the pipeline is still running, auto-merge is turned on for that merge request (by the agent, or by the reviewer with one click), and it merges once the pipeline passes. Auto-merge is never turned on without an authorisation.

### Protection of the main branch
The rules above are **enforced by the hosting service**, not left to good will:
- A **protection rule on the default branch**, active, with **no one allowed to bypass it**, operator and agents included.
- A **merge request is required** to change it, with **0 approvals required**: a hosting service may refuse an author's approval of their own merge request, and the explicit authorisation in a thread (see *Merging*) is what counts.
- **Squash is the only merge method**, so the history stays linear.
- **Deleting the branch and force-pushing to it are blocked.**
- **Required checks only when a hosted pipeline exists** (base ADR 0012): a required check that nothing runs blocks every merge.
- The protection and the repository settings are **checked by a tool, not by eye** (base ADR 0009): when a project is set up or brought up to date with the factory, and in every review, so that a drift is found before it costs anything. Where the hosting service or its plan refuses a protection, the project records it in a project ADR, with what makes up for it.

## Consequences
- `main` always builds and passes its tests, and reads as one commit per merge request.
- `main` cannot change outside a merge request, even by mistake, and a repository whose protection drifted is found at its next review.

## Rejected
- **Committing straight to `main`**: no review point, and a broken `main` blocks everyone.
- **A hand-rewritten history of one commit per change**: squash on merge gives the same readable `main` with no rewriting.
- **"Choices to confirm" left at the end of a merge request and accepted by its merge**: they are rarely read, and a wrong one reaches `main` unnoticed.
- **Leaving conflicts with `main` for the reviewer to find**: the reviewer spends their time on what the author should have seen.
- **Repository settings written only in prose**: a repository set up without them leaves `main` open, and nothing notices.
- **Merging whatever the branch holds when the merge runs**: a push still on its way is left out, or one nobody reviewed is let in.
- **Required approvals from another person**: with a single person directing the work, merges would wait forever, or an approval would be given for form only.

## Left to the project
A later project ADR defines: hosting service, and whether a hosted pipeline exists; any protection the hosting service or its plan refuses, and what makes up for it.

## History
- Base version 2: a merge no longer settles an open choice, which needs an explicit answer; a merge request is up to date with `main` when it is announced for review.
- Base version 3: the main branch is protected by the hosting service (no bypass, merge request required with 0 approvals, squash only, no deletion or force-push, required checks only with a hosted pipeline), and the protection is checked by a tool.
- Base version 4: a merge is pinned to the head commit it was authorised for.
