# 0010 — The system is documented by reference diagrams that also serve the review

Copied from software factory base ADR 0010, base version 1

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 1

## Context
A person or an agent who joins a project, and a reviewer of a merge request, both need to see how the system fits together: its infrastructure, its third-party and cloud dependencies, its components and its main flows. Code and text show it only after long reading. Diagrams drawn once for a review and then forgotten go stale; diagrams kept only as images cannot be studied or changed by an agent.

## Decision
- Every project keeps **reference diagrams** of its system in its repository, at least its **infrastructure**, and keeps them true: the merge request that changes what a diagram shows updates it.
- The same diagrams serve **the documentation and the review**: a merge request shows the diagrams of its change, drawn to the same rules.
- Diagrams are kept as **text an agent can read and change, with a rendered image for people**.
- How diagrams are drawn, stored and checked is a standard, [diagrams](../standards/documentation/diagrams.md), adopted like any standard (base ADR 0009).

## Consequences
- A newcomer, person or agent, understands the system from its diagrams before reading the code.
- Every change that alters the infrastructure or the components costs a diagram update in the same merge request.

## Rejected
- **Diagrams only in merge requests**: no one finds them afterwards, and they are never updated.
- **Images only**: an agent cannot study or change them reliably, and they drift from the system.
- **A diagram of everything**: unreadable; detail goes in sub-diagrams.
