# 0003 — English deliverables and Domain-Driven Design

Copied from software factory base ADR 0003, base version 2

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 2

## Context
A project is easier to hand over, review and extend when everything in it uses one language and one vocabulary, whatever language the people working on it speak.

## Decision
- **Everything the project produces is in English**: code (names, files, JSON keys, comments), documentation, ADRs, skills, tests, commit messages and merge requests.
- **Conversation and reports follow the person's language**, which may differ from English.
- **Domain-Driven Design**: a single **ubiquitous language**, in English, defined in the project's glossary `docs/ubiquitous-language.md` and used as is in code, tests and docs. A domain word that is not in the glossary is added there first.
- **What the deliverables never name is decided once.** When a project's deliverables must stay free of some content (people, clients, tools used to build them, other projects), the project writes that rule once, in a project ADR, and every agent applies it from the start; it is never left to corrections made one deliverable at a time.
- **The user interface is the exception**: its language is decided by a project ADR. Code still refers to every user-facing text by its key, so the interface language never leaks into the code.

## Consequences
- A project's glossary starts from the words of its brief.
- A word used in conversation in another language gets one English term in the glossary, and only that term appears in the project.

## Rejected
- Mixing languages between code, documentation and interface.
- **Content rules given as corrections only**: each agent repeats the same mistake until it is corrected again.

## Left to the project
A later project ADR defines: interface language(s), the glossary's location if it differs, and what the deliverables must never name, if anything.

## History
- Base version 2: what a project's deliverables must never name is decided once, in a project ADR.
