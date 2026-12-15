# Test reports and pipeline data

Part of the **testing** standard, version 2.

## Why
Results that exist only in a terminal are gone when the run ends. A reviewer needs to read what was checked and how it went, and the pipeline and the hosting service need results in a format they understand, to show failures in the merge request and keep a history.

## Rules
- **TS-5 Readable report**: every test run writes a **Markdown report** per suite: overall result, date (local time), commit, a table per test file with **what it checks** (the first comment line of the test file), then each test and its result.
- **TS-9 Pipeline data**: every suite also writes its results in **JUnit XML** (`junit.xml`), the format pipelines and hosting services read in general, so failures show in the merge request and their history is kept.
- **TS-6** Reports go to `reports/` at the repository root, ignored by git, and the pipeline keeps them as artefacts. The reporters are tooling code, with their own unit tests.
