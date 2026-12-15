# STUPID to avoid

Part of the **code-style** standard, version 3.

## Why
STUPID names the habits that make code rot: each one makes the next change slower and riskier. They are easy to fall into under time pressure, so naming them lets a review point at them precisely.

## Rules
- **CQ-15** Avoid every STUPID habit below. A review that finds one cites CQ-15 and the letter.

### S: Singletons and hidden state
Global or module-level state that any code can read or change.

Classic mistakes:
- A module-level `let currentUser` set by one request and read by another.
- A cache kept in a module variable, shared by every test, so tests depend on their order.
- A `getInstance()` that every service calls instead of receiving its dependency.

### T: Tight coupling
A piece that knows the details of another and breaks when they change.

Classic mistakes:
- A service that reads a driver's response format (`result.rows[0].order_id`) instead of receiving a model from an adapter.
- Train wrecks (`order.customer.addresses[0].city.name`), see CQ-13.
- Two modules that import each other.
- A repository that calls another repository to load related data (see [design patterns](design-patterns.md)).

### U: Untestable code
Code that cannot be tested without its real environment.

Classic mistakes:
- Business logic inside a controller or a component, testable only through HTTP or a browser.
- Hidden dependencies on the clock, randomness, the network or the file system.
- A function that does work and logs or sends as a side effect, with no way to observe the result.

### P: Premature optimisation
Clever code written before a measurement shows the need (CQ-26).

Classic mistakes:
- Caching a value read once per request.
- Hand-rolled loops and bit tricks where a named function would be read at a glance.
- Denormalising data "for speed" before any query is slow.

### I: Indescriptive naming
Names that do not say what something is or does in the ubiquitous language (CQ-1, CQ-2).

Classic mistakes:
- `data`, `info`, `item`, `obj`, `tmp`, `result`, `manager`, `handler` with nothing after it.
- Abbreviations only the author knows (`ordAmtCalc`).
- A name that lies: `getOrder` that also creates one when it is missing.
- A technical name for a business concept (`row`, `record`) in a service.

### D: Duplication
The same knowledge written in several places, which then drift apart (CQ-23).

Classic mistakes:
- The same validation in the client and the server, written twice instead of shared.
- A business rule copied into a report query and a service.
- Copy-pasted test setup instead of a factory or a builder.
