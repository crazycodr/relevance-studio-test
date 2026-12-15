# Code style

**Version**: 4 · **Date**: 2026-12-09

What *good* code is, in any language: Domain-Driven Design, Clean Code, SOLID, FIRST, avoiding STUPID, the Law of Demeter, stateless services and data models. Each rule has an id (CQ-n) so a review can cite it. How a project adopts and applies this standard is decided by base ADR 0009.

| Concept | Rules |
|---|---|
| [Naming and ubiquitous language](naming.md) | CQ-1 to CQ-3 |
| [Functions](functions.md) | CQ-4 to CQ-7 |
| [Modules, boundaries and architecture style](architecture.md) | CQ-8 to CQ-13 |
| [File roles](file-roles.md) | CQ-29, CQ-30 |
| [SOLID](solid.md) | CQ-14 |
| [STUPID to avoid](stupid.md) | CQ-15 |
| [Design patterns](design-patterns.md) | CQ-16 |
| [User interface](user-interface.md) | CQ-31, CQ-32 |
| [Values, formatting and comments](values-formatting-comments.md) | CQ-17 to CQ-20, CQ-33 to CQ-35, CQ-45 |
| [Errors](errors.md) | CQ-21, CQ-22, CQ-36 to CQ-38 |
| [Duplication](duplication.md) | CQ-23 |
| [Performance](performance.md) | CQ-26, CQ-39 to CQ-44 |
| [Enforcement](enforcement.md) | CQ-27, CQ-28 |

The test rules CQ-24 and CQ-25 are part of the [testing standard](../testing/README.md).

## Validating it by language
What is mechanical is checked by a linter, a formatter and a type checker, in the project's pipeline (CQ-27). Judgement (single purpose, abstraction levels, naming quality) is checked in review.

| Language | Tools | Guide |
|---|---|---|
| TypeScript | `tsc`, ESLint with `typescript-eslint`, Prettier | [linting/typescript.md](linting/typescript.md) |
| JavaScript (Node.js and browser) | ESLint, Prettier, `tsc --checkJs` | [linting/javascript.md](linting/javascript.md) |
| PHP | PHP-CS-Fixer, PHPStan | [linting/php.md](linting/php.md) |

Other languages get their guide when a first project uses them, through reconciliation (base ADR 0002).

## Left to the project
- **Domains and file roles (CQ-9, CQ-29)**: the project's domains, the path of each deployable unit, its file-role folders, and any file role it adds (route, schema, factory, locale, reporter…).
- **Composition roots**: the only files that read the environment and wire drivers into services.
- **Shared code (CQ-23)**: what is written once in one unit and copied by a script into another.
- **Internationalisation (CQ-32)**: languages, library.
- **Forced device and browser states (CQ-34)**: each one, with its ADR, or "None".
- **Performance exceptions (CQ-26)**: each one, with its measurement, or "None".
- **Tools (CQ-27)**: type checker, linter rules, formatter settings, from the guide of each language.
- **Plain JavaScript exceptions (CQ-35)**: or "None".
- **Existing code (CQ-28)**: what is not yet under this standard, and the plan to rewrite it.

## History
- Version 4 (2026-12-09): CQ-16 Adapter covers the client side: requests built from a screen's state, and screen models built from responses.
- Version 3 (2026-12-01): TypeScript by default, plain JavaScript only as a decided exception (CQ-35); enums as `as const` objects with a union type, never the `enum` keyword (CQ-29); TypeScript idioms (CQ-20); models as types (CQ-10).
- Version 2: business domains instead of technical layers (CQ-9), data-only models (CQ-10), file roles and drivers (CQ-29, CQ-30), components per domain entity (CQ-31), internationalisation from the start (CQ-32), English-only comments (CQ-33), decisions for forced device behaviour (CQ-34).
- 2026-12-03: split into one file per concept, with a guide per language; rules unchanged.
