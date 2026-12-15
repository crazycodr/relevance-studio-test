# Testing

**Version**: 3 · **Date**: 2026-12-09

What the tests of a project check, how they are written, and how their results reach reviewers and the pipeline. How a project adopts and applies this standard is decided by base ADR 0009.

| Concept | Rules |
|---|---|
| [Test levels](levels.md) | TS-1 to TS-3, TS-7, TS-13, TS-14 |
| [Arrange, Act, Assert](aaa.md) | CQ-25, TS-8 |
| [FIRST](first.md) | CQ-24, TS-4 |
| [Test reports and pipeline data](reports.md) | TS-5, TS-6, TS-9 |
| [Coverage report](coverage.md) | TS-10 to TS-12 |

## Left to the project
Test tools per level, what the integration tests run against, the report file names, the coverage format and how the hosting service shows it in reviews (TS-10), and any coverage threshold.

## History
- Version 1 (2026-12-03): from the former base ADR "Testing strategy and readable report", with the test rules CQ-24 and CQ-25 of the code-style standard; split by concept, with JUnit XML and coverage reports.
- Version 2 (2026-12-05): TS-13, a test for every error and recovery path a change adds.
- Version 3 (2026-12-09): TS-3 covers a new variant of an existing journey; TS-14, a new field is traced and round-trip tested across every boundary it crosses.
