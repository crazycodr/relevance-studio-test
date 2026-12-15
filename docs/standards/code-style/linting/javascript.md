# Linting JavaScript (Node.js and browser)

Plain JavaScript is an exception decided in a project ADR (CQ-35). When it is used, the mechanical rules of the [code-style standard](../README.md) are checked as follows.

## Tools
- **Types**: JSDoc types checked by the TypeScript compiler: `// @ts-check` at the top of each file, or `tsc --noEmit --allowJs --checkJs` over the project.
- **Linter**: ESLint (flat config, `eslint.config.js`) with `@eslint/js` `recommended`, `globals` for the runtime (`globals.node`, `globals.browser`), plus the framework's plugin.
- **Formatter**: Prettier, print width 120, single quotes; `eslint-config-prettier` last.

## Rules that encode the standard
| Rule | Setting | Standard |
|---|---|---|
| `id-length` | `{ min: 2, exceptions: ['i', 'j', '_'], properties: 'never' }` | CQ-2 |
| `no-restricted-syntax` | `ImportNamespaceSpecifier`: import each name explicitly | CQ-3 |
| `max-params` | `3` | CQ-5 |
| `curly` | `all` | CQ-18 |
| `max-statements-per-line` | `{ max: 1 }` | CQ-18 |
| `max-len` | `{ code: 120, ignoreUrls: true }` | CQ-18 |
| `no-var`, `prefer-const`, `prefer-template` | error | CQ-20 |
| `eqeqeq` | `smart` | CQ-20 |
| `no-empty` | `{ allowEmptyCatch: false }` | CQ-22 |
| `jsdoc/require-throws` (`eslint-plugin-jsdoc`) | error: a function that throws has a `@throws` tag | CQ-38 |

## Commands
- `npm run lint`: `eslint . && prettier --check .`
- `npm run format`: `prettier --write .`
- `npm run typecheck`: `tsc --noEmit --allowJs --checkJs`
