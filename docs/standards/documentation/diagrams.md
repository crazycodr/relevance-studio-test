# Diagrams

**Version**: 3 · **Date**: 2026-12-09

How a project draws, stores and maintains its diagrams. The same diagrams serve the documentation of the project and the review of its merge requests. How a project adopts and applies this standard is decided by base ADR 0009; why a project keeps reference diagrams is decided by base ADR 0010.

## Why
A diagram shows in seconds how pieces fit together, which code and text show only after long reading. It is worth that only when it has a reason to exist, stays true to the system, and stays readable: an outdated or overloaded diagram misleads more than no diagram at all.

## Rules

### Every diagram
- **DG-1** A diagram exists **only when it has a reason to exist**: it shows something the code and the text do not show quickly. One that redraws the obvious, or is too complex to read, is simplified, split or removed.
- **DG-2** Every diagram is kept in two forms, committed side by side: its **Mermaid** source, which an agent can study and change, and its **bitmap** render. Documentation, reviews and links show the bitmap. A render older than its source is regenerated; the pipeline checks it (base ADR 0012).
  - The render command records, next to each bitmap, a **fingerprint of the source** it was drawn from (a hash of the Mermaid file). The pipeline recomputes the fingerprints and **fails when one differs or is missing**. The check needs no renderer and does not depend on the bitmap being identical from one machine to another.
  - A project does not leave this check out, even for a while: a diagram that may be stale cannot be trusted in a review.
- **DG-3** Diagrams are drawn by **levels of detail**. A high-level diagram shows each kind of piece once; a **sub-diagram** details one piece when its structure matters, and the high-level diagram links to it.
- **DG-9** **One small diagram per question.** A diagram answers one question (how is it deployed, how does this operation run, how do these components relate), never all of them at once: no single graph of screens, modules and files together. Modules and files are not drawn: the code shows them. A sequence diagram covers one operation. A flow of screens is drawn only for screens that carry logic (a choice, a condition, a state), not for plain navigation.

### Reference diagrams
- **DG-4** A project keeps **reference diagrams** of its system: infrastructure, components, and the main flows. They are updated in the merge request that changes what they show.
- **DG-5** Every project has one or more **infrastructure diagrams**: its third-party and cloud dependencies, and the general structure of the application at the infrastructure level.
  - The high-level diagram shows each kind of service once. A project on cloud functions shows that it uses cloud functions, not every function. A project with replicated SQL behind HAProxy shows that it uses SQL.
  - A sub-diagram details HAProxy with multi-master and multi-read replicas.

### Diagrams of a change
- **DG-6** A **flow between new interfaces** shows how a new function fits in.
- **DG-7** A **sequence diagram** (lanes with directional arrows) is drawn only for a new function of an endpoint or a process, not for one changed in passing.
- **DG-8** A **component diagram** of the relation between important components is drawn in the merge request that adds one. For instance, a merge request that adds SendGrid shows `MessagingService` → `MessagingRepository` → `SendGridMessagingDriver`.

## Left to the project
Where diagrams live, the render command and bitmap format, and where the fingerprints are kept.

## History
- Version 3 (2026-12-09): DG-9, one small diagram per question; no module or file diagrams; screen flows only for screens with logic.
- Version 2 (2026-12-05): DG-2 says how the pipeline checks that renders are up to date, through a fingerprint of each source, and that the check is never left out.
- Version 1 (2026-12-03): first version, from the diagram rules of the visual evidence standard.
