# Naming and ubiquitous language

Part of the **code-style** standard, version 3.

## Why
Code is read far more often than it is written. Names in the domain's own words let a reader, a reviewer or an agent understand the code without translating, and keep code, tests and documentation saying the same thing.

## Rules
- **CQ-1** Every name (variable, function, class, file, test) uses the terms of the project's ubiquitous-language glossary (Domain-Driven Design). A new domain concept goes into the glossary first, then into the code.
- **CQ-2** No abbreviations and no single-letter names: `definition`, not `def`; `orderState`, not `s`; `customer`, not `c`. The only exception is a loop index (`i`, `j`) in a loop of three lines or less.
- **CQ-3** Names reveal intent: a function is a verb phrase that says what it does (`calculateInvoiceTotal`), a boolean reads as a question (`hasFinished`, `isReady`). No namespace aliases that hide where a name comes from (`import * as U`).
