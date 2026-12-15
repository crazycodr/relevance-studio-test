# Modules, boundaries and architecture style

Part of the **code-style** standard, version 3.

## Why
Organising code by business domain keeps everything about one concept together, so a change to that concept stays in one place. Stateless services over plain data models, with one direction of dependencies, keep behaviour testable and the structure predictable.

## Rules
- **CQ-8** One module, one responsibility (Single Responsibility Principle), judged the same way as CQ-4: by what the module is about, not by its line count. A banner comment that separates sections (`// ===== BILLING =====`) means the file holds several modules.
- **CQ-9** Business domains, not technical layers. A project has `src` and `tests`; `src` holds one folder per business domain (`billing`, `catalog`, `account`, `common`), never one per technical layer (no `domain/`, `application/`, `infrastructure/`). Inside a domain, one folder per file role (CQ-29): `models/`, `enums/`, `constants/`, `controllers/`, `services/`, `repositories/`, `drivers/`, and for the UI `components/`, `views/`, `stores/`. Folders for operations (devops, deployment) only when files need them, and they hold no business logic. Dependencies keep one direction: models depend on nothing but models and enums; controllers call services, and repositories for retrieval only; services work on models and receive their repositories, drivers and collaborators (CQ-14); repositories use drivers and never call one another; UI code calls stores and services, never a driver.
- **CQ-10** Stateless services and data models, never Java-style object orientation. A model is a data structure (mutable or immutable, see CQ-11): in TypeScript a `type` or `interface` with its fields, built by plain object literals or a factory function; no behaviour, not even derived values. All processing lives in stateless services that take models as arguments. Mutable state is allowed and is the default in an imperative language; it is kept in the models a service is given, never in hidden module-level variables.
- **CQ-11** Immutability only where it is strictly necessary (a value shared across a boundary, a snapshot that must not change, concurrency). It is not a default, and when used, a comment says why.
- **CQ-12** Never attach your own properties to a library's objects (`request._receivedAt`): wrap the object in an adapter that owns that state.
- **CQ-13** Law of Demeter: talk to your direct collaborators only. No train wrecks (`order.customer.addresses[0].city.name`): ask the object that owns the data for what you need.
