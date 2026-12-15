# Values, formatting and comments

Part of the **code-style** standard, version 3.

## Why
Named values say what a number or a state means, but a constant with no reason to exist only sends the reader elsewhere and couples code that should stay independent; automatic formatting removes style debates from reviews; comments that explain why, and only why, stay true longer than comments that repeat the code.

## Rules
- **CQ-17** No magic values. Domain states, message kinds and reason codes are **enums** (`OrderStatus.SHIPPED`, CQ-29), not loose constants.
- **CQ-45** A constant must have a reason to exist: a value **repeated** in several places that must change together, or a value **not understandable by itself** (`MAX_UPLOAD_BYTES`, a protocol code). Otherwise the value stays where it is used, in a variable whose name gives its meaning and unit.
  - Useless: `SECONDS_PER_MINUTE = 60`, `MINUTES_PER_HOUR = 60`, `HOURS_PER_DAY = 24`, `DAY_IN_SECONDS = SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY`, then `ttl = DAY_IN_SECONDS * 2`.
  - Reads perfectly: `const ttlSeconds = 60 * 60 * 24 * 2;`
  - A constant used in one place lives next to that place, not in a shared file. A shared `MAX_ITEMS_PER_PAGE` used once in a repository forces the reader to jump to its definition, and an exception for one case would change it for every other user.
- **CQ-18** One statement per line, braces on every block, lines of 120 characters at most, no nested loops on one line. Formatting is left to an automatic formatter.
- **CQ-19** Comments explain *why*, never *what*: if the code needs a comment to say what it does, rename or split it. Public functions have a one-line doc comment. No commented-out code.
- **CQ-33** Comments and documentation in the code are in English only, whatever the language of the interface: they cite a user-visible text by its i18n key, never by its wording.
- **CQ-34** Any behaviour that forces a state of the device or the browser (keeping the screen on, one tab only, asking for a permission, keeping a connection alive) is decided in an ADR, and the code that does it cites that ADR.
- **CQ-20** Use the language's current idioms only: ES modules, `const`/`let`, template literals; no `var`, no IIFE. In TypeScript: no `any` (use `unknown` and narrow it), no non-null assertion (`!`) and no type assertion (`as Type`) without a comment saying why it is safe, `import type` for type-only imports.
- **CQ-35** TypeScript by default, with `strict` on, for application code, tests and tooling scripts. Plain JavaScript is an exception, decided in an ADR that says why (a runtime that cannot compile, a one-file script with no build); it then uses JSDoc types checked by the TypeScript compiler (`// @ts-check`).
