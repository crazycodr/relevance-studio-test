# Enforcement

Part of the **code-style** standard, version 3.

## Why
What a tool can check, a tool checks, so reviews spend their time on judgement: purpose, abstraction, naming. Code that does not yet follow the standard is brought up to it as it is touched, behind its tests.

## Rules
- **CQ-27** A linter and a formatter run in the project's CI pipeline; a violation fails it. They check what is mechanical (line length, parameter count, one-letter names, statements per line, braces, outdated syntax). Single purpose, abstraction levels and naming quality are judgement, checked in review; no line-count limit fails the pipeline.
- **CQ-28** Boy Scout rule: code a change touches is brought up to these standards in the same merge request. Existing code that does not follow them is rewritten in dedicated merge requests, one module at a time, behind its tests.
