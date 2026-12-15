# Functions

Part of the **code-style** standard, version 3.

## Why
A function that does one thing, at one level of abstraction, can be named truthfully, tested alone and changed without surprises. Few parameters, no switching flags and no hidden side effects keep each call easy to read and safe to move.

## Rules
- **CQ-4** SOLID applies to functions, not only to classes: a function does exactly what its name says, and nothing else. Its name states its single purpose; if describing it truthfully needs "and" (validates *and* saves *and* notifies), it is several functions. Its body stays at one level of abstraction: a 40-line function that reads as a sequence of well-named calls is clean, a 15-line function that mixes rules, network and formatting is not. Length is never the criterion, only a hint to look closer.
- **CQ-5** Three parameters at most; beyond that, one parameter object with named fields.
- **CQ-6** No flag arguments that switch behaviour (`save(order, customer, force)`, `mode === 'fast'`): write two functions with clear names.
- **CQ-7** Command–query separation: a function either changes state or returns information, not both. No hidden side effects.
