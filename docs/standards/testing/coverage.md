# Coverage report

Part of the **testing** standard, version 2.

## Why
Coverage shows what code no test runs. It is a map to find untested rules, not a goal: a high percentage reached with tests that assert nothing proves nothing.

## Rules
- **TS-10** Every unit and integration run produces a **coverage report**: a readable summary in `reports/` (lines and branches per module), and a machine format **chosen to match the project's code hosting and pipeline solution**, so that coverage shows **in the review**, line by line in the merge request diff. For instance, GitLab reads Cobertura XML declared as a coverage report artefact of the pipeline; GitHub shows coverage only through a pipeline step or service that annotates the pull request. A coverage format that the hosting service does not show in reviews does not meet this rule.
- **TS-11** The coverage of the **lines a merge request changes** is what the review looks at: a domain rule added without a test that runs it is a review finding.
- **TS-12** Coverage is never reached for its own sake: no test without an assertion, no test written only to run lines. A coverage threshold that fails the pipeline, if any, is left to the project.
