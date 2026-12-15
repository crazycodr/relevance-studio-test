# Visual evidence in merge requests

**Version**: 3 · **Date**: 2026-12-09

A reviewer of a merge request sees what the change does without checking out the branch and running it. Code and test results say what was built and that it behaves; they do not show what a user sees, nor how the pieces fit together. How a project adopts and applies this standard is decided by base ADR 0009.

## Rules

### What evidence a change carries
- **VE-1** Every merge request carries visual evidence of its change, in its description:

| The change touches | Evidence in the merge request |
|---|---|
| A screen, a component or a user journey | A **screenshot** of every new or changed screen state, error states included, and a **video** of each new or changed journey, on a desktop and on a phone screen |
| A new function, a new interface or a new important component | The diagrams of the change that the [diagrams standard](../documentation/diagrams.md) gives a reason to exist (DG-6 to DG-8) |
| Reference diagrams | Updated in the merge request (DG-4); see VE-3 |
| Neither (tooling, documentation only) | A line saying so; a diagram when it explains the change better than text |

- **VE-2** Evidence follows the rules for multimedia traces of base ADR 0006, and adds understanding for the reviewer.
- **VE-3** The description does not have to show every updated reference diagram: it lists them in bullets, each with what changed and why, and shows only those that help the review.
- **VE-4** Each merge request carries only the evidence of its own change. When the evidence runs to many screens, journeys or diagram pages, the merge request holds too much change and is split (base ADR 0008).

### Producing and attaching it
- **VE-5** A project command replays the end-to-end journeys on a desktop and a phone screen and writes a video and final screenshot per journey.
- **VE-6** Videos are **watchable at human pace**: a reviewer follows each step without pausing or replaying. The tests stay fast; only the evidence run is paced. The capture command replays the journeys in a separate, paced mode, **paced by screen rather than by action**: a pause of 0.325 seconds after each action, and a hold on each new screen so that the journey runs at about twenty seconds per screen (longer on a screen with much text), typing at a visible speed, the pointer shown, and the element about to be used highlighted before the action. These values are the same in every project; the capture command holds them in one place, not spread through the journeys. A video where screens flash by, or one so slow that the reviewer skips ahead, is not evidence and is captured again.
- **VE-7** Screenshots and videos are shown under a "Visual evidence" heading of the merge request; they are not committed. They are uploaded to the hosting service when it shows them **in the merge request itself, videos played in place**. When it does not (for instance a host that does not play uploaded videos, or images linked from a private repository, which do not display), they go to a **private evidence page**, viewable on a phone, that the merge request links under that heading. Diagrams show their bitmap render (DG-2).
- **VE-8** Evidence is truthful: captured from the merge request's branch, after its last commit that changes what it shows, and never edited.
- **VE-9** A merge request whose change is visible but carries no evidence is not ready for review.
- **VE-11** Evidence is **reduced, never dropped**, when time is short: at least one screenshot of the end of each new or changed journey. Whatever VE-1 asks and the merge request does not carry is named under an **"Evidence missing"** heading, with the reason, so the reviewer knows what was not shown.
- **VE-10** Evidence is **reviewable from a phone**: screenshots, videos and the evidence page read on a phone screen without an editor or a checkout.

## Not done
- **Visual regression testing** (pixel comparison in the pipeline): it checks that nothing moved, not that what is shown is right, and fails on every intended change.
- **Committing screenshots and videos**: they grow the repository and go stale.
- **Evidence only on request**: the question would come after the review has started.

## Left to the project
The capture command, where uploads go when the host refuses merge-request uploads or does not show them in place, and where the private evidence page is published.

## History
- Version 3 (2026-12-09): VE-11, the minimum evidence when time is short, and an "Evidence missing" heading for the rest.
- Version 2 (2026-12-05): VE-6 paced by screen, with the same values in every project (0.325 seconds after each action, about twenty seconds per screen), the previous pace of about one second per action having proved too slow to review; VE-7 a private evidence page when the host does not show the evidence in place; VE-10 evidence reviewable from a phone.
- Version 1 (2026-12-03): from the former base ADR "Visual evidence in merge requests"; diagram rules in the diagrams standard.
