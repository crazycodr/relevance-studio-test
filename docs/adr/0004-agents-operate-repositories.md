# 0004 — Agents operate repositories like a developer, with least privilege

Copied from software factory base ADR 0004, base version 4

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 4

## Context
The coordinating agent and its threads must do what a developer does on a repository, locally and on the hosting service, without holding more power than that work needs.

A project often builds on **reference projects**: an earlier application whose screens, flows and rules it takes up. An agent that cannot read them fills the gaps with assumptions, and access asked for thread by thread leaves work waiting on the operator.

## Decision
- Agents can **read code locally and remotely** in the project's repositories.
- Agents can **read the project's reference projects**, and only read them. The reference projects are listed once for the project, with what each one settles, and access to them is granted once for every agent of the project, not thread by thread.
- They can do a developer's basic operations: create branches and tags, create, edit and delete files, pull and push, open merge requests, and merge them when a merge is authorised.
- They do it with **local command-line tools**: `git`, plus the hosting service's CLI (`glab` for GitLab, `gh` for GitHub).
- **Least privilege**: tokens scoped to the project's repositories and to these operations only; no admin rights, no bypass of branch protection, no force-push to `main`, no deletion of a repository or protected branch.
- **Agents have a token of their own, never the operator's.** Whatever the operator's token can lift, an agent holding it can lift too, including the protection of the main branch (base ADR 0007). The agents' token reads and writes code and merge requests, and may read the repository settings so the protection can be checked; it cannot change settings or protections, and it is on no bypass list. For instance: on GitHub, a fine-grained token limited to the project's repositories, with *Contents* and *Pull requests* in read and write, *Administration* in read only; on GitLab, a project access token with the *Developer* role and the `api` scope.
- **Permissions are granted once, at setup.** When a project is set up, the agent lists every action of the project's work that its environment will refuse without the operator's approval (a git hook, a deployment script, a merge, a command its permission mode blocks), and the operator approves each one once, in the settings of that environment. An approval relayed by another agent is not the operator's approval.
- **Changing a protection or a repository setting is the operator's act**: the agent gives the exact settings and links, the operator applies them, and the agent checks the result. An agent applies them itself only with a token the operator granted for that operation, and only for it.

## Consequences
- Every operation an agent does is one a reviewer can see in the repository's history or merge requests.
- An agent reads the reference projects before assuming anything they settle.

## Rejected
- **Admin tokens for convenience**: one mistaken command could remove protections or history.
- **Agents using the operator's own token**: it holds admin rights, so least privilege exists only on paper.
- **Access to reference projects asked for by each thread**: work waits on the operator, and threads that do not ask work from assumptions.
- **Write access to reference projects**: reading them is all the work needs.
- **Approvals asked for when the action is blocked**: the work waits until the operator is back, sometimes overnight.

## Left to the project
A later project ADR defines: hosting service, CLI, token scopes and where tokens live on the machine; the actions approved at setup; the reference projects, where each one lives, and what each one settles (screens, flows, rules).

## History
- Base version 2: agents read the project's reference projects, listed once with what each settles, and get read access to them once for the whole project.
- Base version 3: agents have a token of their own, never the operator's, that cannot change settings or protections; changing them is the operator's act.
- Base version 4: the actions the agents' environment will refuse without approval are listed and approved once, at setup.
