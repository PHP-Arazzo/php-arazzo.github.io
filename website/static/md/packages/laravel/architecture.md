<!-- Canonical URL: https://php-arazzo.github.io/packages/laravel/architecture -->
<!-- Diátaxis mode: explanation -->

# Laravel Bridge Architecture

`alama/laravel-arazzo` keeps every framework-specific concern outside the core `php-arazzo` packages by implementing the contract ports in `Alama\Arazzo\Contracts\Interfaces\*` and `Alama\Arazzo\Runner\*`.

## Container Binding Topology

`LaravelArazzoServiceProvider::packageRegistered()` splits container wiring across six dedicated domain registrars so core package updates never bloat one monolithic service provider:

```mermaid
flowchart LR
    SP["LaravelArazzoServiceProvider"] --> B1["HttpBindings<br/>Psr18HttpClient"]
    SP --> B2["EventBindings<br/>IlluminatePsrEventDispatcher"]
    SP --> B3["PersistenceBindings<br/>DatabaseExecutionStore<br/>DatabaseDefinitionStore<br/>LaravelRedisLockManager<br/>LaravelQueueDriver"]
    SP --> B4["GeneratorBindings<br/>Workflow Generator"]
    SP --> B5["ExecutionBindings<br/>AsyncRunner & Runner"]
    SP --> B6["FacadeBindings<br/>Document, Expression, Sources"]
```

## Hot vs. Cold State Topology

Durable workflows read and update execution state on every step hop while also needing an auditable relational ledger. The bridge splits these two concerns cleanly:

- **Hot state (`RedisHotStateStore`)**: Stores active `ExecutionContext` payloads in Redis with TTL `config('arazzo.state_ttl')` (`86400` seconds by default) for low-latency worker reads.
- **Cold relational ledger (`DatabaseExecutionStore`, `DatabaseEventLedger`)**: Persists definitions, execution statuses, append-only event rows, and pending correlations via Eloquent (`ArazzoDefinition`, `ArazzoExecution`, `ArazzoEvent`, `ArazzoPendingCorrelation`).
- **Concurrency safety (`LaravelRedisLockManager`)**: Implements both `LockManagerInterface` and `LockStrategyInterface` so two concurrent queue workers or duplicate webhook deliveries never corrupt the same `executionId`.

## Asynchronous Webhook Resume Path

`WebhookResumeController` deliberately avoids executing workflow steps inside the inbound HTTP request lifecycle. Instead, it validates correlation existence, pushes `RunResumeCorrelationJob` onto `LaravelQueueDriver`, and returns `202 Accepted` immediately so webhook callers never time out during slow downstream API chains.

## Live Execution Output

_Verified live terminal demo: Live execution inspecting the six LaravelArazzoServiceProvider binding registrars and Eloquent models._
## Related Pages

- [Installation & Configuration Reference](./installation-and-config)
- [Laravel Quickstart (Tutorial)](./quickstart)
- [Durable Queues & Webhooks (How-To)](./durable-queues-and-webhooks)
- [Architecture & Execution Models](https://php-arazzo.github.io/architecture-and-execution)

---
Canonical page: https://php-arazzo.github.io/packages/laravel/architecture
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
