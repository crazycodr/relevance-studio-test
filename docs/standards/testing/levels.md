# Test levels

Part of the **testing** standard, version 3.

## Why
Each level catches what the others cannot: unit tests prove the domain rules fast, integration tests prove each boundary against what it really talks to, end-to-end tests prove the user journeys on the application as deployed. Security, validation and edge cases matter most, so the levels make them visible.

## Rules
- **TS-1 Unit tests** of the services: pure logic, no network, no real clock, no real randomness. Every domain rule has its unit tests.
- **TS-2 Integration tests** of each boundary against its real dependencies (for an API, every endpoint against a real test database): authentication and authorisation, input validation, error codes, and what must never leak.
- **TS-3 End-to-end tests** in a real browser (or the real runtime) for the main user journeys, against the application as it is deployed. A new user journey gets its end-to-end test, and so does a **new variant of an existing journey** (a new type, field or option a user can choose).
- **TS-7** The project's pipeline runs every level. A failing test blocks further work.
- **TS-13** Every **error and recovery path** a change adds has its own test, at the level where it happens: a refused action, a lost or restored connection, a reload or a resume, a stop in the middle of a journey. A path that only the happy journey goes near is not tested.
- **TS-14** A **new field** (or type, or variant) is traced across **every boundary it crosses**: the client's mapping to a request, the API contract, storage, and the response back. Each crossing has a **round-trip test** (what goes in comes back out), in the merge request that adds the field. A journey whose steps all pass while one crossing drops the field is not tested.
