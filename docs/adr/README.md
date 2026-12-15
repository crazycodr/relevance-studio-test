# ADRs of Relevance Studio test

Base ADRs 0001–0099 are copied verbatim from the software factory, **v1.3.0** (commit `29aef05`); project ADRs start at 0100 (base ADR 0001).

## Base ADRs

| # | Decision | Base version | Status |
|---|---|---|---|
| [0001](0001-architecture-decision-records.md) | Decisions are recorded as ADRs; projects copy the base ADRs and override them with their own | 3 | Adopted |
| [0002](0002-reconciliation-of-finished-projects.md) | The software factory evolves by reconciling what finished projects changed | 3 | Adopted |
| [0003](0003-english-and-ubiquitous-language.md) | English deliverables and Domain-Driven Design | 2 | Adopted |
| [0004](0004-agents-operate-repositories.md) | Agents operate repositories like a developer, with least privilege | 4 | Adopted |
| [0005](0005-agent-driven-work-with-skills.md) | Work is driven by agents, with recurring operations as skills | 2 | Adopted |
| [0006](0006-visible-progress.md) | Every piece of work leaves a visible trace of its progress | 2 | Adopted |
| [0007](0007-branches-and-merging.md) | Branches, commits and merging | 4 | Adopted |
| [0008](0008-splitting-work.md) | Work is split into small, independent changes | 2 | Adopted |
| [0009](0009-quality-control.md) | Quality is controlled through versioned standards, checked automatically and in review | 1 | Adopted |
| [0010](0010-reference-diagrams.md) | The system is documented by reference diagrams that also serve the review | 1 | Adopted |
| [0011](0011-local-and-cloud-parity.md) | Local and cloud environments are equivalent or compensated; everything can be developed locally | 2 | Adopted |
| [0012](0012-local-ci-pipeline.md) | The pipeline is one local command; a hosted pipeline only calls it | 3 | Adopted |
| [0013](0013-model-and-effort-per-task.md) | Each task runs on the model, effort and context its kind needs | 1 | Adopted |
| [0014](0014-work-on-the-developer-workstation.md) | Agents work on the developer's workstation whenever it is available | 1 | Adopted |
| [0015](0015-local-stack-in-compose-behind-a-proxy.md) | The local stack runs in Docker Compose, reached through a shared proxy, with no fixed ports | 1 | Adopted |
| [0016](0016-one-worktree-per-merge-request.md) | Parallel work uses one git worktree and one stack per merge request | 1 | Adopted |

## Project ADRs

| # | Decision | Defines for base ADR | Status |
|---|---|---|---|
| [0100](0100-quality-standards.md) | Quality standards | 0009 | Proposed |
| [0101](0101-languages.md) | Languages | 0003 | Proposed |
| [0102](0102-hosting-and-agent-access.md) | Hosting service and agent access | 0004, 0007 | Proposed |
| [0103](0103-reference-projects.md) | Reference projects | 0004 | Proposed |
| [0104](0104-skills.md) | Skills | 0005 | Proposed |
| [0105](0105-working-method.md) | Working method and reporting channel | 0006 | Proposed |
| [0106](0106-actions-approved-at-setup.md) | Actions approved at setup | 0004 | Proposed |
| [0107](0107-stack-and-local-environment.md) | Stack and local environment | 0011, 0015, 0016 | Proposed |
| [0108](0108-workstation.md) | Work on the developer's workstation | 0014 | Proposed |
| [0109](0109-local-pipeline.md) | Local pipeline | 0012 | Proposed |
| [0110](0110-api-contract.md) | API contract of the application grid | — | Proposed |
