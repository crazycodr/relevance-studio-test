# 0009 — Quality is controlled through versioned standards, checked automatically and in review

Copied from software factory base ADR 0009, base version 1

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 1

## Context
Without written standards, each piece of work ends up in its own style, and agents and people cannot tell good work from bad. A project must say what *good* is, must not depend on anything outside itself to say it, and must check it on every change. This ADR decides how quality is controlled: how standards are codified, stored, adopted and applied. It does not define the standards themselves.

## Decision

### Standards definitions
- A **standard** defines what good is in one area: code style, testing, scanning, reviewing. Each area has its own standard.
- Each rule of a standard has an **id** (for instance CQ-5) so a check, a review or a report can cite it, and the standard explains **why** its rules exist.
- A standard separates the **concepts**, which hold in any language, from **how each language or tool checks them** (for instance a linter's rules and their settings).
- A standard names what it **leaves to the project**.
- Standards are written in English and follow base ADR 0003.

### Storage and versions
- The software factory keeps the master copy of every standard in `docs/standards/<area>/`.
- Each standard has a **version**, raised when a rule changes, with a history line saying what changed. A standard changes through reconciliation (base ADR 0002), like a base ADR.

### Adoption by a project
- A project **copies** each standard it adopts into its own `docs/standards/<area>/`, **verbatim**, with its version, and never edits the copy (as base ADR 0001 decides for base ADRs).
- A project ADR, "Quality standards", lists each adopted standard and its version, and defines what each one leaves to the project (domains, tools, exceptions…). A departure from a rule is written in that ADR, with its reason, so reconciliation can evaluate it.
- Adopting a newer version is a decision of the project, recorded in that ADR; until then the adopted version applies.
- The adopted standards are final: every change in the project follows them, whoever writes it, agent or person.

### Quality validation
- **Automatically**: what is mechanical is checked by tools (type checker, linter, formatter, tests, scanners) in the project's pipeline. A violation fails the pipeline, and a change with a failing pipeline is not merged (base ADR 0007).
- **In review**: what needs judgement (single purpose, naming, design, evidence) is checked by a reviewer, agent or person, citing the rule ids.
- A rule that a tool can check is checked by a tool, not only in review.

## Consequences
- A project's quality rules travel with it: whoever receives it needs nothing else.
- Agents and people cite the same rule ids in checks, reviews and reports.
- Improving a standard is a merge request in the software factory with a new version; no project changes until it adopts it.

## Rejected
- **Style left to each piece of work**: inconsistent code.
- **Rules only in prose, without tools**: they drift as soon as someone forgets them.
- **Standards written inside ADRs**: an ADR records a decision; a standard is a reference that grows and has its own versions.
- **Pointing to the factory's copy instead of copying it**: the project would lose its standards when handed over.
- **Line-count limits**: clarity and single purpose are the criteria, not length.

