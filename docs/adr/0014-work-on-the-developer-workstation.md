# 0014 — Agents work on the developer's workstation whenever it is available

Copied from software factory base ADR 0014, base version 1

**Status**: Adopted · **Date**: 2026-12-09 · **Base version**: 1

## Context
Base ADR 0011 makes the whole application run on a developer's machine, and base ADR 0012 makes that machine run the pipeline before every push. An agent can still work elsewhere: in a cloud container that holds a clone of the repository but not the local stack, the container runtime, the versioned hooks once installed, the reference projects or the tools the project needs. Tests run there are not the run that guards the push, a stack that cannot start there is skipped or replaced by guesses, and the work has to be pushed before anyone can try it. The workstation is the one place where everything the factory decides can run as decided.

## Decision
- **Agent work runs on the developer's workstation whenever it is available**: building, starting the local stack, running the tests and the pipeline (base ADR 0012), git operations, commits and pushes. The agent reaches it through a session that runs there (a local command-line session, or a session the developer lets a remote agent run on it).
- **A cloud container is the exception**, for two cases only:
  - the workstation is **unavailable** (off, unreachable, or busy with work that must not be disturbed);
  - **parallel work that only reads and writes text**: research, framing and planning, reviewing a diff, writing documentation, skills or ADRs, none of which needs the stack.
- **Code changed in a cloud container is checked on the workstation before its merge request is opened**: the pipeline runs there on the pushed commit, and its summary is the evidence (base ADR 0012), or the hosted pipeline's result when the project has one. A run in the agent's container is never presented as that evidence.
- **A session says where it runs** in its first report (workstation or cloud container), and the merge request says where its pipeline ran.
- On the workstation, an agent still uses **the agents' own token**, never the developer's own sign-in (base ADR 0004), and works only in the folders its task needs, with the tool's own approvals left on.
- **The agent runs on the workstation; the project's code runs in containers.** The agent uses the workstation's tools (git, the hosting service's CLI, the container engine) directly. Everything that executes the project's code (installing dependencies and their scripts, builds, tests, the pipeline's stack, base ADRs 0011 and 0012) runs in containers that mount only the project, hold no credential of the workstation, and never get the container engine's socket. No container engine runs inside another.
- **Isolation where the content is not trusted**: an agent working on a third party's or a client's code, or on content it did not write and nobody reviewed, runs in an **isolated container** on the workstation. It sees only the project and its reference projects (read only), holds only the agents' token, reaches only the network hosts the project lists, and runs the project's stack with a container engine of its own, never with the workstation's (whose access equals full control of the machine).

## Consequences
- What an agent tests is what the developer would test, with the same stack, hooks and tools.
- The workstation must be on and reachable for code work; when it is not, code work waits or is done in the cloud and checked on the workstation afterwards.
- Text-only work can still run in parallel in the cloud without taking the workstation.

## Rejected
- **Cloud containers for all agent work**: their tests are not the pre-push run, the local stack and the reference projects are often out of reach, and every result must be pushed to be seen.
- **The workstation for all agent work, text included**: parallel research and writing would queue behind code work for no gain.
- **An isolated container for every task**: a second container engine to install and maintain, for code whose author is already trusted.
- **Running the project's code directly on the workstation**: an install script or a test could reach the developer's files and credentials.
- **No isolation for untrusted content**: content written to mislead an agent could act with everything the developer's account reaches.
- **Trusting a hosted pipeline instead of the workstation run**: some hosts have no runner, and the pipeline is one local command by design (base ADR 0012).

## Left to the project
A later project ADR defines: how agent sessions reach the workstation, the tools it needs (with base ADR 0012's list), where the agents' token lives on it, the isolated container and its network allowlist, and any work the project allows in the cloud beyond the two cases above.
