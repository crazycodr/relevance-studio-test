# Duplication

Part of the **code-style** standard, version 3.

## Why
Duplicated logic drifts: one copy is fixed and the other is not. Between units that must stay independent, a script copies the code written once, so the copies cannot drift.

## Rules
- **CQ-23** Don't Repeat Yourself inside a deployable unit. Between independent units (apps that must stay independent), shared code or domain text is written **once** in its owning unit and copied by a script, never rewritten by hand.
