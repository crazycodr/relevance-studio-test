# 0013 — Each task runs on the model, effort and context its kind needs

Copied from software factory base ADR 0013, base version 1

**Status**: Adopted · **Date**: 2026-12-09 · **Base version**: 1

## Context
Agents work in many sessions (base ADR 0005), and every session spends from the same usage limits. The most capable model at its highest effort, reading the whole repository, costs several times what most tasks need: carrying out an accepted plan, copying files or checking a setting gains nothing from it, and the limits run out before the work does. The cheapest model everywhere costs more in the end: a weak plan or a shallow review is paid for in every merge request that follows it.

The model of a session is chosen when it starts, by whoever starts it. A skill can declare a model and an effort, but not every runtime reads those fields: some apply them only when a person calls the skill by name, others refuse or drop them.

## Decision

### Three model profiles, chosen by the kind of task
| Profile | Model (alias) | Effort | Kinds of task |
|---|---|---|---|
| **Design** | `opus` | high | Planning a brief; a retrospective; designing or changing an ADR or a standard; a delicate review (a critical change, a security question, a change to the process itself) |
| **Execution** | `sonnet` | medium | Carrying out an accepted plan; a reconciliation that applies decided actions; updating skills and documentation; factorizing a repository; a routine review |
| **Mechanical** | `haiku` | low | Renames, copies and moves; simple checks of a setting or a file; recording a note; summaries of what is already written |

- Models are named by their **alias**, never by a full model identifier, so a newer version of the same profile is taken up without changing any document.
- A task whose kind is unclear runs on the **execution** profile.
- The **design** profile is the exception, not the default: it is kept for the work whose mistakes spread into everything that follows.

### Who chooses
- **The agent that starts a session chooses its profile**, from the kind of its task, when it starts it: the coordinating agent for a thread or a merge request (base ADR 0005), any agent for a sub-agent it delegates to. A session does not switch itself to a higher profile to finish a task it was started for.
- **A skill declares the profile of its task**, in its frontmatter (`model`, `effort`) where the runtime reads them, and in one `**Model profile**:` line of its body, which every runtime keeps and which the agent starting the session reads.
- **A plan gives the profile of each merge request** it splits the work into; execution unless the merge request says otherwise and why.
- **A session that meets work above its profile stops and hands it back**: a lower-profile session that finds a design question (a choice the plan and the ADRs do not settle, base ADR 0007) does not settle it, it reports it, and the coordinating agent starts that work on the right profile.

### Light context
- A session reads **only what its task needs**: the plan or the brief, the ADRs and standards the task touches, and the files it changes. It does not read the whole repository to orient itself.
- What a session needs is **handed to it**, in its instructions or as a file on disk (the plan, the brief), never re-told from memory.
- A broad search across many files is **delegated** to a sub-agent on a lower profile, which returns its conclusion, not the files it read.

## Consequences
- Usage limits cover more work, and the work that decides the most gets the most capable model.
- Starting a session takes one more decision, read from the skill or the plan rather than made again each time.
- A retrospective notes the tasks that ran on the wrong profile, and the reconciliation adjusts this table (base ADR 0002).

## Rejected
- **The most capable model for everything**: most tasks gain nothing from it, and the limits run out mid-work.
- **The cheapest model for everything**: a weak plan or a shallow review costs more in the merge requests that follow than it saved.
- **Each session choosing its own model**: a session already runs on a model when it could choose, and a session that judges its own task tends to stay where it started.
- **Full model identifiers in documents**: they go stale with each new model version.
- **Relying on the skill's frontmatter alone**: runtimes that ignore or refuse those fields would lose the profile.

## Left to the project
A later project ADR defines, only where it departs from the table above: the profile of a kind of task for this project (for instance execution on the design profile for code where a mistake is costly), and how its runtime sets the model and effort.
