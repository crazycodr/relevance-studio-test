# SOLID

Part of the **code-style** standard, version 3.

## Why
SOLID describes code that can grow without being rewritten: each piece has one reason to change, new behaviour is added beside the old instead of inside it, and pieces depend on contracts rather than on each other's details. It applies at every scale: function, module, service, component.

## Rules
- **CQ-14** Apply SOLID at every scale. Each principle below, with the classic mistakes that break it.

### S: Single responsibility
One piece, one reason to change, judged by what it is about, not by its length (CQ-4, CQ-8).

Classic mistakes:
- An `OrderService` that computes prices, sends the confirmation email and writes the audit log: three reasons to change in one file.
- A controller that validates, applies business rules and builds SQL.
- A function named `processOrder` whose body has sections separated by comments (`// validate`, `// save`, `// notify`).
- A `utils` or `helpers` module that collects everything with no home.

### O: Open for extension, closed for modification
New behaviour is added by adding code (a handler, a strategy, an adapter), not by editing code that works.

Classic mistakes:
- A `switch` on a type or a kind that grows with every new case, repeated in several places (`switch (payment.method)` in the service, the adapter and the report).
- An `if (customer.country === 'CA')` added inside a shared function for one client's need.
- A boolean parameter added to change a function's behaviour for one new caller (`sendEmail(order, true, false)`).

The fix is usually a chain of responsibility or a strategy (see [design patterns](design-patterns.md)).

### L: Liskov substitution
Any implementation of a contract can replace another without the caller noticing: same inputs accepted, same kind of results and errors.

Classic mistakes:
- A fake driver in tests that accepts inputs the real driver rejects, so tests pass and production fails.
- An implementation that throws `NotImplemented` for part of the interface.
- A second payment provider that returns amounts in cents where the first returns dollars.
- An implementation that throws errors the contract does not declare (CQ-38).

### I: Interface segregation
A caller depends only on what it uses; contracts are small and named after the role they play for their caller.

Classic mistakes:
- A single `Repository` interface with forty methods that every consumer receives, when each uses two.
- A component receiving a whole `order` object to display its number.
- A fake in tests that must implement twenty methods to test one call.

### D: Dependency inversion
Business code depends on abstractions it owns; the concrete drivers and repositories are injected from outside, at the composition root (CQ-30).

Classic mistakes:
- A service that imports the database client or `fetch` directly.
- A service that reads `process.env` or a configuration file itself instead of receiving its settings.
- A function that calls `new Date()` or `Math.random()` inside business logic, so tests cannot control time or chance (CQ-24).
- Creating dependencies inside the code that uses them instead of receiving them (`const repo = new OrderRepository()` inside a service).
