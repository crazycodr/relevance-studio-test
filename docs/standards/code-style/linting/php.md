# Linting PHP

How the mechanical rules of the [code-style standard](../README.md) are checked in a PHP project.

> **Draft**: no project of the factory has recorded its PHP configuration yet. The first PHP project defines it in a project ADR, and reconciliation (base ADR 0002) brings the result back here.

## Tools
- **Formatter and style fixer**: PHP-CS-Fixer (`.php-cs-fixer.dist.php`), rule set `@PER-CS` (the PHP-FIG coding style), with `declare_strict_types` and `strict_param` on.
- **Static analysis**: PHPStan (`phpstan.neon`) at the highest level the code can hold, `max` for new code; it carries the type rules that TypeScript's `strict` gives elsewhere.
- Both are installed as Composer dev dependencies.

## Rules that encode the standard
| Check | Tool | Standard |
|---|---|---|
| `declare(strict_types=1);` in every file | PHP-CS-Fixer `declare_strict_types` | CQ-20 |
| Braces on every block, one statement per line | `@PER-CS` | CQ-18 |
| Line length 120 | PHPStan rule or review (PHP-CS-Fixer does not wrap lines) | CQ-18 |
| No untyped parameter, property or return | PHPStan `max` | CQ-20 |
| No `mixed` without a narrowing check | PHPStan `max` | CQ-20 |
| Three parameters at most | review, or a PHPStan custom rule | CQ-5 |
| Native `enum` for enumerations | review | CQ-29 |
| `@throws` on every function that throws or lets an exception through | PHPStan `exceptions.check.missingCheckedExceptionInThrows: true`, with `checkedExceptionClasses` listing the base exception classes | CQ-38 |

## Commands
- `composer lint`: `php-cs-fixer fix --dry-run --diff && phpstan analyse`
- `composer format`: `php-cs-fixer fix`
