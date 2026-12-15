# Linting TypeScript

How the mechanical rules of the [code-style standard](../README.md) are checked in a TypeScript project (Node.js or browser).

## Tools
- **Type checker**: `tsc --noEmit` with `strict` on (`vue-tsc --noEmit` for Vue single-file components).
- **Linter**: ESLint (flat config, `eslint.config.ts`) with `@eslint/js` `recommended`, `typescript-eslint` `strictTypeChecked` and `stylisticTypeChecked`, plus the framework's plugin (for instance `eslint-plugin-vue` `flat/recommended`).
- **Formatter**: Prettier, print width 120, single quotes; `eslint-config-prettier` last, so ESLint never fights the formatter. Prettier leaves `docs/` alone: decision records are formatted by hand.

## Rules that encode the standard
| Rule | Setting | Standard |
|---|---|---|
| `id-length` | `{ min: 2, exceptions: ['i', 'j'], properties: 'never' }` | CQ-2 |
| `no-restricted-syntax` | `ImportNamespaceSpecifier`: import each name explicitly | CQ-3 |
| `max-params` | `3` | CQ-5 |
| `curly` | `all` | CQ-18 |
| `max-statements-per-line` | `{ max: 1 }` | CQ-18 |
| `no-var`, `prefer-const`, `prefer-template` | error | CQ-20 |
| `@typescript-eslint/no-explicit-any` | error | CQ-20 |
| `@typescript-eslint/no-non-null-assertion` | error | CQ-20 |
| `@typescript-eslint/consistent-type-imports` | error | CQ-20 |
| `no-restricted-syntax` | `TSEnumDeclaration`: use a frozen `as const` object in `enums/` | CQ-29 |
| `no-empty` | `{ allowEmptyCatch: false }` | CQ-22 |
| `jsdoc/require-throws` (`eslint-plugin-jsdoc`) | error: a function that throws has a `@throws` tag | CQ-38 |

Line length (CQ-18) is Prettier's job.

## Commands
- `npm run lint`: `eslint . && prettier --check .`
- `npm run format`: `prettier --write .`
- `npm run typecheck`: `tsc --noEmit` (and `vue-tsc --noEmit` where needed)

All three run in the project's pipeline; a violation fails it.
