# 0001 — Decisions are recorded as ADRs; projects copy the base ADRs and override them with their own

Copied from software factory base ADR 0001, base version 3

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 3

## Context
Decisions made in conversation are lost when the conversation ends, and a project driven by several agents needs one place where each of them finds what was decided and why. When every project makes its process decisions again, they drift apart; the process needs one owner, and projects need a clear way to depart from it.

## Decision

### Why ADRs
- Every decision that shapes how a project is built is recorded as an **Architecture Decision Record**, so any person or agent finds what was decided, why, and what was rejected, without asking again.

### How an ADR is written
- An ADR records **one subject**: its context, what was chosen, what was rejected and what follows from it. Two ADRs never decide the same thing; an ADR that needs another's decision cites it instead of repeating it.
- ADRs live in `docs/adr/`, named `NNNN-kebab-title.md`, with an index in `docs/adr/README.md`.
- **Order of importance**: policies, directives and processes come first, then the definitions of standards, then structures and procedures.
- **Statuses**: *Proposed* (to review) · *Adopted* · *Replaced by NNNN* · *Overridden by NNNN* (a base ADR in a project).
- ADRs contain no personal reference or preference, and no reference to a past event or another project: they state the decision and its reasons only.
- ADRs are written in English and use the project's ubiquitous language.
- **References go backwards only**: an ADR may cite an earlier ADR, never a later one. A later ADR that builds on an earlier one cites it; the earlier one states its own decision without pointing ahead.

### When an existing ADR may be updated in place
An ADR is updated in place, with a history line, **only in three cases**:
1. **Reconciliation in the software factory**: a base ADR changes through the reconciliation of finished projects.
2. **A new ADR not yet in `main`**: during the development of a branch, an ADR that this branch created can be adjusted freely until the branch is merged.
3. **A non-systemic adjustment during a branch**: an existing ADR may get an adjustment that has no systemic impact (a clarification, a detail, a completed list), to avoid chains of ADRs that each change one line.

**Condition**: a project **never rewrites an ADR of the software factory**.

Any other change to an existing ADR, above all one with a systemic impact, is a **new ADR** that replaces it (*Replaced by NNNN*), or, for a base ADR in a project, overrides it.

### Base ADRs and the source of truth
- The software factory repository is the **source of truth** of the process. It holds the **base ADRs**, each with a **base version** that goes up by one each time its decision changes.
- A new project **copies** the base ADRs **before its first line of code**, whatever its size or expected life; a repository found without them is brought under the factory before any other work on it. Rules written from memory or taken from another project are not a substitute: they drift from the factory and miss what it learned since.
- The copy goes into the project's own `docs/adr/`, **verbatim**, keeping their numbers, with a line in each header: `Copied from software factory base ADR NNNN, base version N`. The project copy is self-contained: whoever receives the project needs nothing else.
- A base ADR that leaves details to the project (stack, tools, commands) lists them in its **"Left to the project"** section. A later **project ADR** defines them; the copy of the base ADR is never completed or edited.
- **Numbering**: numbers 0001 to 0099 are reserved for base ADRs; a project's own ADRs are numbered from 0100. A new base ADR never takes a number a project already uses.
- Adopting a newer base version is a decision of the project: it replaces its whole copy by the newer version, never edits it.

### Overriding a base ADR in a project
- A project that departs from a base ADR **never edits its copy**. It writes **its own ADR that overrides it**: it names the base ADR and its base version, states exactly which points it replaces and why (a technical limitation, a client requirement, a chosen technology, or a better way the base should learn), and leaves the rest in force.
- The copied base ADR gets the status *Overridden by NNNN* on those points, with a link, so a reader of either finds the other.

## Consequences
- Each subject has exactly one current ADR.
- Reading a project's `docs/adr/README.md` shows what it took from the factory and what it decided differently.
- A new base version changes no project automatically.

## Rejected
- **A new ADR for every small adjustment**: chains of ADRs that each change one line, which the reader has to follow to know what holds.
- **Updating any ADR in place, even for a systemic change**: the decision that was in force disappears.
- **Projects pointing to the factory instead of copying**: a project handed over would lose its rules.
- **Projects editing their copy of a base ADR**: the departure is invisible, and the factory cannot tell what a project changed.
- **Project ADRs numbered right after the base ADRs**: every new base ADR would take a number that projects already use.
- **Skipping the factory for a short project**: its rules are then rebuilt from memory or from another project, corrected one by one, and it lacks the factory's standards and skills.

## History
- Base version 2: project ADRs are numbered from 0100, numbers 0001 to 0099 being reserved for base ADRs, so that a new base ADR never collides with a project ADR.
- Base version 3: the base ADRs are copied before the first line of code, whatever the project's size, and a repository found without them is brought under the factory first.
