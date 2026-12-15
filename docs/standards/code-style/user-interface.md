# User interface

Part of the **code-style** standard, version 3.

## Why
Components that follow the domain's entities stay separate as they grow, and texts reached by key from the first line make another language, or a wording change, a data change instead of a code change.

## Rules
- **CQ-31** One component per domain entity, and one per way of showing it when the layouts differ (`CustomerCard`, `CustomerRow`, `CustomerSummary`), even when it is small: the entities stay separate as they grow. A component whose parts each have their own responsibility (a form's fields, summary and actions) is split into sub-components, whatever its size.
- **CQ-32** Every text the user sees goes through an internationalisation library from the first line, even with one language and no language switch. Code refers to a text by its key, never by its wording.
