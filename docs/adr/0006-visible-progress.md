# 0006 — Every piece of work leaves a visible trace of its progress

Copied from software factory base ADR 0006, base version 2

**Status**: Adopted · **Date**: 2026-12-03 · **Base version**: 2

## Context
The person directing the work runs several projects in parallel and does not follow agents live. Silence reads as a blocked or broken task. They must be able to tell where any piece of work stands in thirty seconds, without rereading a conversation.

## Decision
- **The working method is configurable**: agents may be directed from a project orchestration session in Claude Code, from a chat bot (for instance in Slack), or another channel. Whatever the method, the rules below hold: progress can always be followed efficiently, and backed by evidence.
- **Every report an agent gives**, a progress report as much as a merge request, lets the person **see what changed in a few minutes of reading at most**.
- Work is therefore **split into named, checkable steps** before it starts, each small enough that its report reads in a few minutes.

### What a report says
- A report is **simple and actionable**: it shows that the request is met, through the results that back it, in the ubiquitous language.
- It gives the general changes and, briefly, the shape of an API that was added. It does **not** list code sections, services, files, or database fields: the reader wants to see the request met, not the implementation.
- **The only exception**: critical changes, uncertain effects and significant risks that need a second check are described in whatever detail they need, technical names included, so the reviewer can verify them. They are highlighted at the top of the report, under their own heading.
- What the person must do or decide comes first.

### Multimedia traces in a report
- Traces are **useful**: screenshots, videos and diagrams that are smooth and clear, chosen to show the result, not to show everything.
- They are **structured**: grouped in sections, in a clear order, never a bare series of images.
- Every trace that is not a video comes with **a short text** saying what it shows.

### Following the work
- A **`PROGRESSION.md`** at the root of the working folder lists each step with its state (done, in progress, to do, blocked), the local time and how it was validated, with its **evidence** (a test report, a merge request, a screenshot, a link); it opens with a "Where I am" line and any blocker or decision waiting on the person. It is created before the first step and updated at each step. It is a working file, **never committed**: the project's `.gitignore` lists it.
- The agent **reports at each step**, in one or two lines with a link to its evidence, through the channel the working method uses, and at once when a blocker or a question waits on them; a report that needs the person **opens with what they must do**.
- **Delegated work** (another session, a sub-agent, another thread) receives these same rules, and its reports are relayed; when none arrives, the agent says so instead of guessing. A defect that another agent reports is **checked before it is relayed or turned into work**, on more than one sample, and relayed with what the check showed.
- **At the end**, a short report: the result, what changed on the machine, the assumptions and departures, and what the person must do next.
- The skill `visible-progress` applies this decision.

## Consequences
- Any project's state can be read from its `PROGRESSION.md` alone.
- A step marked done without evidence is not done.

## Rejected
- **Reporting only at the end**: a long silence cannot be told apart from a stuck task.
- **Reports that walk through the implementation** (sections of code, service names, database fields): long to read, and they hide whether the request is met.
- **A bare series of images**: the reader has to guess what each one proves.
- **Relaying a reported defect without checking it**: a false defect costs the person a decision and a fix for nothing.

## Left to the project
A later project ADR defines: the working method and the channel used to direct agents and receive their reports.

## History
- Base version 2: a defect reported by another agent is checked before it is relayed or turned into work.
