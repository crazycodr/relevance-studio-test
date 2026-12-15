# 0008 — Work is split into small, independent changes

Copied from software factory base ADR 0008, base version 2

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 2

## Context
A merge request is only the way a change is saved and presented. What makes a change easy to review is how the work was split: base ADR 0006 asks that every report reads in a few minutes, and base ADR 0007 merges each merge request on its own into `main`. A change that is too large, or tangled with others, defeats both.

## Decision

### Plan whole, deliver by tier
- **The brief is kept in the project**, as it was given, credentials and secrets removed, as soon as the work starts (`docs/brief.md`, or one file per brief under `docs/briefs/`). The plan cites it, and every later question about what was asked is answered from it, not from memory.
- The whole piece of work is **planned first**, end to end.
- It is then delivered with a **tracer bullet** approach, **split by tier** (N-tier): starting from the **deepest tier** (storage, domain) and moving up to the interface, each tier is a change of its own that works with the tiers beneath it and is reviewed on its own.
- When a feature is **wide** (many interfaces), it is split further with **SPIDR** (Spikes, Paths, Interfaces, Data, Rules): its interfaces and functions are cut into **blocks that can each be validated and used progressively**, one after the other.

### Slicing
- **One coherent change per merge request**, sized to keep the review interesting and worthwhile: one layer, or one user journey, not a whole milestone. About 15 changed code files is a loose indication, not a rule.
- Tooling and documentation that several changes need go first, on their own.
- A change that needs a lot of evidence to show what it does is too large, and is split.

### Parallel before sequential
- **Parallelise rather than chain**: features that do not overlap go on separate branches from `main`, in parallel, instead of a long sequence of code that must be rebased again and again.

### Stacking, when a sequence cannot be avoided
- Stacked merge requests follow each other: each targets the branch of the one it builds on, and they merge into one another, in order.
- **At most 2 stacked merge requests at a time**: one active merge request under review, and one that follows it and may need a rebase. Every link added to a chain means more rebases, each rebase triggers more pipelines, and processing time is wasted.
- The hosting service's **dependency feature** blocks merging a child before its parent, so no link of the chain is merged out of order.
- Each merge request of a stack is complete in itself: its own green pipeline, its own tests, its own evidence.
- **When the parent is squash-merged**, the child is **rebased onto `main`**, keeping only its own commits, and pushed to its own branch with a force-push that checks the branch did not move (`--force-with-lease`). Merging `main` into the child instead replays the parent's commits against their squashed copy and conflicts for nothing. Force-pushing stays blocked on `main` (base ADR 0007).

## Consequences
- Each change can be reviewed in one sitting, and most changes move forward in parallel.

## Rejected
- **One merge request per milestone**: too large to review well.
- **A fixed file limit enforced by the pipeline**: it fails on mechanical changes and invites splitting at arbitrary points.
- **Long chains of stacked merge requests**: constant rebases, more pipelines, wasted processing time.
- **Merging `main` into a child after its parent was squash-merged**: conflicts with the parent's own changes, at every merge of the stack.
- **A brief known only from the conversation**: questions on what it asked cannot be answered once the conversation is gone.

## History
- Base version 2: the brief is kept in the project; a child whose parent was squash-merged is rebased onto `main` and pushed with `--force-with-lease`.
