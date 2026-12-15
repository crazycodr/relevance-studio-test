# Performance

Part of the **code-style** standard, version 3.

## Why
Optimisation that costs readability is paid for at every future reading; it is only worth it when a measurement shows the need. Most performance problems are design problems (a query per item, data loaded too late, a cache with no way to invalidate it), so established principles and good design patterns solve them before any clever code does. A cache filled during a request under load saturates the very resources it should protect.

## Rules
- **CQ-26** Readability comes first. An optimisation that costs readability is allowed only when a measurement shows it is needed; it then stays isolated in one module, documented with its measurement, and still follows the naming rules. Each project lists its exceptions.
- **CQ-39** Optimise with established principles and good design patterns first (the preferred patterns of the [design patterns](design-patterns.md) concept), before any technique specific to one case.
- **CQ-40** Batch. Related data is loaded in one call per kind (`OrderItemRepository.getByFields({ orderIds })`), never one call per item: an N+1 is avoided at all costs.
- **CQ-41** Lazy loading is decided **at a high level**, by the caller that knows what it needs (the expansion of the [repository](design-patterns.md) section), never deep in a loop or a model accessor: low-level lazy loading only defers an N+1 and hides it.
- **CQ-42** Cache only when it makes sense, and only with a clear **invalidation** layer: every cached value has an owner that knows when it changes and invalidates it.
- **CQ-43** **Micro-caching** (a few seconds) is the strategy for data read very often and changing rarely.
- **CQ-44** Long-term caches are **pre-filled by a queued job** and **refreshed before their TTL** expires, never filled during a request: filling a long-term cache in a request causes saturation and bottlenecks when many requests miss it at once.
