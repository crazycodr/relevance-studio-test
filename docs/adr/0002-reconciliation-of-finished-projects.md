# 0002 — The software factory evolves by reconciling what finished projects changed

Copied from software factory base ADR 0002, base version 3

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 3

## Context
Projects copy the base ADRs (base ADR 0001), and each project learns things the factory did not know: a rule that did not fit, a detail every project ends up adding, a better way to work. If those lessons stay in the project, the factory stops improving. But a project also departs from the base for reasons that belong to it alone: a technical limitation, a client requirement, the technologies chosen. Those departures must not leak into every project.

Departures written in ADRs show only part of what a project learned. Much of it never reaches an ADR: time lost waiting, corrections the operator had to make, review findings that keep coming back, friction with the tools. Once the project is over, the memory of it fades quickly.

## Decision

### Improvement notes during the project
- At any time during a project, the operator or an agent can record a point **to improve**, with its date and its context, in the project's **improvement notes**. They are kept for the retrospective; they change nothing in the project or the factory by themselves.
- The skill `note-improvement` records a point.

### Retrospective, before the reconciliation
- When a project is **finished**, a **retrospective** comes first. It measures and explains how the work went: what changed in the brief after the start, the corrections the operator made because an agent misunderstood, the time of each step of each merge request, the review findings, the operator's observations and improvement notes, and the friction with the process and the tools.
- Its guiding principle: **understand what to improve and how**. Every finding leads to an **action** that names what to change, where (base ADR, standard, skill, documentation), how, and the evidence behind it. A finding without an action is not finished.
- The operator validates the retrospective. It is then kept in the software factory, in `retrospectives/<year>-<month>-<project>/`, with the improvement notes and the raw data its figures come from, never the throwaway scripts that computed them, through a merge request.
- **The project's records are kept until the retrospective is done.** When a repository or its hosting service may be closed or lose access (a client's or a third party's host, a repository due for deletion), every merge request (description, comments, commits, timestamps) and the repository itself are exported first.
- The skill `post-project-retrospective` carries out the retrospective.

### Reconciliation
- After the retrospective, the software factory **analyses how that project departed from the base ADRs**: its overriding ADRs, the project ADRs that define what base ADRs leave to the project, and the base version each copy was at.
- **A departure is not a new standard by default.** The reconciliation first **brings out the reasons** that pushed each change, from the overriding ADR, its history and the merge requests behind it.
- Each departure is then **evaluated on those reasons**:
  - **a constraint of that project** (technical limitation, client requirement, chosen technology): the departure **stays specific**, and the base decision is unchanged. If the same constraint is likely to recur, the base ADR may name it as a known case, without changing its decision;
  - **a reason that holds beyond that project** (the base was wrong, incomplete or outdated): the change becomes part of the base ADR, as a **new base version**;
  - **a reason that did not hold up** (a mistake, a workaround not to repeat): the departure is **dropped**, and the lesson is noted.
- The outcome and its reasons go into the base ADR's history line.
- A detail that projects keep defining the same way in their project ADRs is a sign that the base ADR should decide it.
- The reconciliation also carries out the **actions of the retrospective**: each one changes a base ADR, a standard or a skill as a new version, or is set aside with its reason.
- Reconciliation is the **only way a base ADR changes**, and it is **a merge request on the software factory**. An improvement that cannot wait for the end of a project is reconciled early, the same way; the end-of-project reconciliation still checks that nothing was missed.

## Consequences
- Every finished project feeds the process, through reasons rather than through its choices alone.
- Ending a project includes the retrospective and then this reconciliation; neither is optional.
- Later projects can compare their figures with the retrospectives kept in the factory.

## Rejected
- **Standardising every departure**: a project's technical, client or technology constraint would become every project's rule.
- **Updating the base ADRs by hand, when someone thinks of it**: lessons are forgotten between projects.
- **Letting projects push changes into the factory automatically**: a local choice would become the rule without review.
- **Reconciling from the ADRs alone, without a retrospective**: the lessons that never reached an ADR (waits, misunderstandings, recurring review findings) are lost.
- **A retrospective that lists findings without actions**: it describes the project and improves nothing.

## History
- Base version 2: a retrospective, fed by improvement notes taken during the project, comes before every reconciliation and is kept in the factory; the reconciliation carries out its actions.
- Base version 3: the retrospective keeps the raw data, not the scripts that computed it; a project whose repository may be closed is exported before its retrospective.
