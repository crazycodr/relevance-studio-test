# Arrange, Act, Assert

Part of the **testing** standard, version 2.

## Why
A test that reads in three steps (what is given, what is done, what must be true) is understood at a glance, and when it fails, its name and its single assertion say which behaviour broke. A test that checks several behaviours fails for several reasons and explains none.

## Rules
- **CQ-25** One behaviour per test, named in the ubiquitous language as a sentence (`an order paid in full is marked as settled`), laid out Arrange–Act–Assert. Tests are code: every rule of the [code-style standard](../code-style/README.md) applies to them too.
- **TS-8** The three parts are visible: arrange first (with builders or factories for the data, never copy-pasted setup), then **one** act, then the assertions on that act only. No act inside the assertions, no assertion inside the arrange.

Classic mistakes:
- A test named `test1` or `works`.
- Several acts in one test (`create`, then `update`, then `delete`), each with its assertions: three tests in one.
- Conditional logic or loops in a test, so what it checks depends on the data.
