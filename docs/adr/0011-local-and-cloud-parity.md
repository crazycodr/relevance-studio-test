# 0011 — Local and cloud environments are equivalent or compensated; everything can be developed locally

Copied from software factory base ADR 0011, base version 2

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 2

## Context
Code that only runs in the cloud can only be tried by deploying it: every change waits for a deployment, costs money, and an agent cannot check its own work on the machine. Code that runs differently locally and in the cloud passes locally and fails once deployed.

## Decision
- **Everything can be developed and run locally**: the whole application, its data stores and the services it depends on, started by one documented command, with no cloud account needed.
- **Both stacks are declared as code and documented**:
  - The **local stack** installs naturally, without difficulty: its prerequisites are few and listed, it is declared as code (for instance a container composition file), and one command installs and starts it on a fresh machine. Its documentation is kept up to date in the same merge request as any change to it; an installation step that only works with help is a defect.
  - The **cloud stack** is governed by **Terraform**: every cloud resource is declared in it, and nothing is created or changed by hand in a console.
- The local structure is **equivalent** to the cloud structure: same services, same versions, same configuration keys, same network boundaries, as far as a machine allows (containers for the databases, caches, queues and the application itself).
- Where the cloud piece has no local equivalent, it is **compensated**: an emulator of the cloud service, or a fake driver that honours the same contract, behind the same interface. Each compensation is listed, with what it does not reproduce (for instance a managed SQL replica set run locally as one instance).
- **Only the configuration differs** between local and cloud, never the code: drivers are chosen at the composition root from the configuration.
- The reference diagrams (base ADR 0010) show the cloud structure; the list of compensations shows how the local structure differs from it.
- **Only merged code reaches a shared cloud environment.** Production and every environment others rely on run code from `main` only. Work not yet merged is shown on the local stack, or in a preview environment of its own that nothing else depends on.

## Consequences
- A person or an agent can build, run and test any change on a machine before pushing it.
- Every new cloud dependency comes with its local equivalent or its compensation, in the same merge request.
- What a compensation does not reproduce is tested in a cloud environment, and the project says where.

## Rejected
- **Developing against shared cloud environments only**: slow, costly, and one person's change breaks another's work.
- **Code paths specific to local runs** (`if (isLocal)`): what is tested locally is then not what runs in the cloud.
- **Undocumented differences**: a failure in the cloud becomes a mystery.
- **A local setup written down as manual steps**: it drifts, and each new machine costs a day.
- **Cloud resources created by hand**: they cannot be reviewed, reproduced or compared with the local stack.
- **Deploying unmerged work to production to show it**: production then runs code no review accepted, and the next deployment from `main` silently removes it.

## Left to the project
A later project ADR defines: the local install and start commands, where their documentation lives, the local equivalent of each cloud piece, and the list of compensations with what they do not reproduce; the preview environment, if any.

## History
- Base version 2: only merged code reaches production and shared environments; unmerged work is shown locally or in a preview environment.
