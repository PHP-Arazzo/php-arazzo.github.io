<!-- Canonical URL: https://php-arazzo.github.io/integrations/laravel/architecture-and-cli -->
<!-- Diátaxis mode: explanation -->

# Laravel Bridge Architecture & CLI

> **INFO — Status — Active Alpha (`1.0.0-alpha.1`)**
> Repository: [`PHP-Arazzo/laravel-arazzo`](https://github.com/PHP-Arazzo/laravel-arazzo) · Milestones: [`1.0.0-alpha` / `1.0.0-beta`](https://github.com/PHP-Arazzo/laravel-arazzo/milestones)
`php-arazzo/laravel-arazzo` keeps every framework concern outside the core `php-arazzo` packages by implementing the contract ports in `Alama\Arazzo\Contracts\Interfaces\*` and `Alama\Arazzo\Runner\*`.

## Container Binding Topology

`LaravelArazzoServiceProvider::packageRegistered()` splits container wiring across six dedicated domain registrars so core updates never bloat one monolithic provider:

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

Durable workflows read and update execution state on every step hop while also keeping an auditable relational ledger. The bridge splits these two concerns cleanly:

- **Hot state (`RedisHotStateStore`)**: Stores active `ExecutionContext` payloads in Redis with TTL `config('arazzo.state_ttl')` (`86400` seconds by default) for low-latency worker reads.
- **Cold relational ledger (`DatabaseExecutionStore`, `DatabaseEventLedger`)**: Persists definitions, execution statuses, append-only event rows, and pending correlations via Eloquent (`ArazzoDefinition`, `ArazzoExecution`, `ArazzoEvent`, `ArazzoPendingCorrelation`).
- **Concurrency safety (`LaravelRedisLockManager`)**: Implements both `LockManagerInterface` and `LockStrategyInterface` so concurrent queue workers or duplicate webhooks never corrupt one `executionId`.

## Asynchronous Webhook Resume Path

`WebhookResumeController` avoids executing workflow steps inside the inbound HTTP request lifecycle. Instead, it checks correlation existence, pushes `RunResumeCorrelationJob` onto `LaravelQueueDriver`, and returns `202 Accepted` immediately.

## Artisan CLI Parity (`1.0.0-alpha` Milestone)

Use `vendor/bin/arazzo` today for terminal execution. Native Artisan commands (`php artisan arazzo:run`, `arazzo:validate`, `arazzo:list-workflows`, `arazzo:explain`, `arazzo:render`) delegate to `php-arazzo/arazzo-cli` in the [`1.0.0-alpha` milestone](https://github.com/PHP-Arazzo/laravel-arazzo/milestones).

## Live Execution Output

_Verified live terminal demo: Live execution inspecting the six LaravelArazzoServiceProvider binding registrars and Eloquent models._
## Related Pages

- [Framework Bridges Overview](../overview)
- [Installation & Configuration Reference](./installation-and-config)
- [Laravel Quickstart (Tutorial)](./quickstart)
- [Durable Queues & Webhooks (How-To)](./durable-queues-and-webhooks)
- [Architecture & Execution Models](https://php-arazzo.github.io/architecture-and-execution)

---
Canonical page: https://php-arazzo.github.io/integrations/laravel/architecture-and-cli
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
