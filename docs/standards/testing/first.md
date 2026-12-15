# FIRST

Part of the **testing** standard, version 2.

## Why
Tests that are slow are not run; tests that depend on each other or on the environment fail at random and are then ignored. FIRST keeps the test suite something everyone trusts and runs at every change.

## Rules
- **CQ-24** Tests follow FIRST:
  - **Fast**: the unit tests of a module run in seconds; slow work goes to the integration level.
  - **Independent**: each test sets up its own data and leaves nothing behind; tests pass in any order and in parallel.
  - **Repeatable**: same result on every machine and every run: seeded randomness, no real clock, no real network.
  - **Self-validating**: a test passes or fails by its assertions, never by someone reading its output.
  - **Timely**: written with the code it tests, in the same merge request.
- **TS-4** Randomness and time are injected so tests are repeatable. External services are replaced by fake drivers that honour the same contract as the real ones (Liskov, CQ-14).

Classic mistakes:
- A test that passes alone and fails in the suite, because another test left data behind.
- `sleep(2000)` to wait for something, instead of waiting for the condition.
- A test that depends on today's date.
