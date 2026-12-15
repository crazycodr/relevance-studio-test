# 0005 — Work is driven by agents, with recurring operations as skills

Copied from software factory base ADR 0005, base version 2

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 2

## Context
The person directing the work rarely opens an editor or a terminal: they direct Claude agents on many pieces of work in parallel, and say when they are satisfied. Commands to remember and type are of no use to them. What matters is that any agent session, today or months from now, performs recurring operations the same way.

## Decision
- A project's **recurring operations** are **Claude skills**, versioned with the code in `.claude/skills/`.
- A skill states **when** to use it, the **steps**, what to **check** and what to **report**.
- Scripts remain the **engine** under a skill; a skill does not redo their work by hand. Scripts are not removed, but they are no longer the documented interface.
- **Skills useful beyond one project live in the software factory** (`skills/`): global skills are copied from there into the global skills, project skills into the project. Base ADRs apply to skills like to any other deliverable: English, one subject each, no personal reference or preference.
- The project's root `CLAUDE.md` points agents to its ADRs and skills.
- **One agent session per merge request.** The coordinating agent starts a new session (a thread, a sub-agent) for each merge request of a plan; a session that finishes one never goes on with the next. Each session starts from the plan and the repository, not from what an earlier session remembers, and its history stays readable for the retrospective.
- **Execution is always clear and explicit.** A long operation (an analysis, a report, running a script, a `terraform plan` or `apply`…) runs **in the background**, with its output going to a log the person can read, so its progress can be checked at any time and nobody waits on the agent for news. The agent stays available while it runs, and reports its result when it ends.

## Consequences
- A new recurring operation means a new skill, committed with the code it uses.
- A skill is updated in the same commit as a script or path it uses.

## Rejected
- **Commands as the interface**: useful at a keyboard, not for directing agents.
- **Chaining merge requests in one session**: the session drifts on what it remembers instead of the plan, and its history mixes several changes.
- **Running long operations in the foreground**: the agent is blocked and silent until they end, and nobody can tell a slow operation from a stuck one.

## Left to the project
A later project ADR defines: its skills, one line each.

## History
- Base version 2: one agent session per merge request, started by the coordinating agent.
