# Design patterns

Part of the **code-style** standard, version 4.

## Why
A named pattern carries its intent: a reader who sees `Strategy` or `Adapter` knows how the pieces relate. A pattern added without a problem to solve only adds indirection.

## Rules
- **CQ-16** Use a named design pattern when it fits the problem, and use its name in the code (Strategy, State, Adapter, Repository, Command, Factory…). Never add a pattern for its own sake. The patterns below are preferred, each for the problem it names.

## Preferred patterns

### Adapter: every transformation from one model to another
- Any conversion between two shapes of data is an adapter, never inline code in a service.
- A database row is not a business model: the repository passes the row to an adapter that builds the model, and the model to an adapter that builds the row.
- An HTTP request or response is not a business model: an adapter applies the request to a model, and another builds the response from a model. The same holds for messages, files and third-party payloads.
- **The client side too**: building an API request from a form or a screen's state, and a screen's model from an API response, are adapters, never a field-by-field mapping written inline in a component, a store or a driver. An adapter is the one place to change, and to test, when a field is added (TS-14).

### Factory: injecting the creation of a dependency
- A factory is used when the code must create a dependency dynamically and the creation must be replaceable (by a test or a configuration).
- Not every model gets a factory: a repository or a database adapter instantiating its models directly is normal. Over-factoring adds indirection without value.

### Chain of responsibility: open for extension, closed for modification
- A behaviour that grows by cases is a list of handlers. The chain loops over them; each handler says whether it applies and what it does.
- A new case is a new handler added to the list, never a new branch in existing code (OCP).

### Command: undoing or deferring an action
- An action that must be undone, replayed, queued or run later is a command object holding what it needs to run (and to undo).

### Strategy: one interchangeable algorithm
- When one step can be done several ways (a pricing rule, a sort, a provider), each way is a strategy behind one interface, chosen by configuration or by the caller, instead of a `switch` on a kind.

### Controller, service, repository: the structure of a request
- A request goes through three roles: a **controller** is the entry point, a **service** holds the business logic, a **repository** reads and writes the data.
- A controller is an entry point of any kind: HTTP, WebSocket or command line. It talks mainly to services. It maps the incoming **request** to the system, and the resulting model to the **response**, through adapters.
- Requests and responses are their own types, never business models, and they are **versionable**: a new version of the contract is a new request or response type (`v2/CreateOrderRequest`), and the previous one keeps working until it is retired.
- A service may depend on other services.
- A controller may call a repository directly, **for retrieval only**; every create, update or delete goes through a service. Exception: when a journaling structure exists (reads are recorded, for instance an access audit), retrieval goes through a service too, so that every read is journaled.

### Repository: business operations, explicit loading
- A repository exposes **business operations**, which include create, update and delete, named in the ubiquitous language.
- Searches are methods that return a **collection** of items, such as `getByFields`.
- The criteria of a search are a **parameter object specific to the model** (`OrderSearch`). It supports several values per field (any of these statuses, any of these customers), which a standard model cannot hold, so it is never the model itself. The same object carries **sorting and paging**, with enums for the allowed values (sort fields, directions).
- Repositories are **independent**, never stacked: a repository never calls another one and never loads related data by itself. A service loads related data **only when its caller asks for it**, by calling each repository; nothing is ever loaded automatically.
- **Expansion is the caller's order.** The caller names the related data it wants; the service sees the request and calls the matching repositories. For instance, `OrderController` receives `expand=items,payments`, passes the expansion to `OrderService`, which calls `OrderItemRepository` and `OrderPaymentRepository`; without `expand`, only the order is loaded. The allowed expansions are an enum.

### Decorator: adding a concern without touching the code it wraps
- Caching, retries, logging or metrics around a service or a driver are decorators with the same interface, composed at the composition root.

### Specification: business rules that combine
- A business condition used in several places, or combined with others (`isOverdue.and(isUnpaid)`), is a specification object named in the ubiquitous language, instead of a repeated boolean expression.

### State: behaviour that depends on a lifecycle
- An entity whose allowed actions change with its state (draft, published, archived) delegates them to one state object per state, instead of checking the state in every method.

### Domain events (Observer): reacting without coupling
- When one change must trigger others in other domains, the domain publishes an event named in the past tense (`OrderPaid`) and the other domains subscribe; the emitter does not know them.
