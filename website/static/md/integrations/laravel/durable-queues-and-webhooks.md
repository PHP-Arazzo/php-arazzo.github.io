<!-- Canonical URL: https://php-arazzo.github.io/integrations/laravel/durable-queues-and-webhooks -->
<!-- Diátaxis mode: how-to -->

# Durable Queues & Webhooks

> **INFO — Status — Active Alpha (`1.0.0-alpha.1`)**
> Repository: [`PHP-Arazzo/laravel-arazzo`](https://github.com/PHP-Arazzo/laravel-arazzo) · Milestones: [`1.0.0-alpha` / `1.0.0-beta`](https://github.com/PHP-Arazzo/laravel-arazzo/milestones)
Run durable, crash-safe Arazzo workflows in Laravel backed by Eloquent tables, Redis hot state, distributed Redis locks, queued jobs, and webhook resume routes.

## Prerequisites

- Laravel 11, 12, or 13 on PHP `^8.4` with `php-arazzo/laravel-arazzo` installed and migrated.
- A configured Laravel queue connection (Redis or database) and Redis cache store.

## 1. Configure Environment Variables

Add durable runtime settings to `.env`:

```dotenv
ARAZZO_STRICT_SCHEMA_VALIDATION=true
ARAZZO_IDEMPOTENCY_ENABLED=true
ARAZZO_IDEMPOTENCY_HEADER=Idempotency-Key
ARAZZO_RETRY_CEILING=10
ARAZZO_STATE_TTL=86400
ARAZZO_WEBHOOK_PREFIX=api/arazzo
```

## 2. Inspect Auto-Wired Durable Container Bindings

`PersistenceBindings` and `ExecutionBindings` bind every `AsyncRunner` port as a container singleton automatically:

| Contract | Concrete Laravel Adapter |
|---|---|
| `ExecutionStoreInterface` | `DatabaseExecutionStore` (writes `arazzo_executions`, `arazzo_events`, `arazzo_pending_correlations`, plus `RedisHotStateStore`) |
| `DefinitionStoreInterface` | `DatabaseDefinitionStore` (persists definitions in `arazzo_definitions`) |
| `LockManagerInterface` / `LockStrategyInterface` | `LaravelRedisLockManager` |
| `QueueDriverInterface` | `LaravelQueueDriver` (dispatches `RunExecuteStepJob` and `RunResumeCorrelationJob`) |
| `EventDispatcherInterface` | `IlluminatePsrEventDispatcher` (forwards all 10 PSR-14 events to the Laravel event dispatcher) |

## 3. Listen to Arazzo Lifecycle Events in Laravel

Register a standard Laravel listener for any event in `Alama\Arazzo\Runner\Events\*`:

```php
<?php

declare(strict_types=1);

namespace App\Listeners;

use Alama\Arazzo\Runner\Events\CorrelationPendingEvent;
use Illuminate\Support\Facades\Log;

final class LogPendingWebhook
{
    public function handle(CorrelationPendingEvent $event): void
    {
        Log::info('Workflow waiting for callback', [
            'execution_id' => $event->executionId,
            'step_id' => $event->stepId,
            'correlation_id' => $event->correlationId,
            'resume_url' => url("/api/arazzo/webhooks/{$event->correlationId}"),
        ]);
    }
}
```

## 4. Resume a Suspended Workflow via Webhook

When an external provider posts JSON to `POST /api/arazzo/webhooks/{correlationId}`, `WebhookResumeController::resume()` executes three steps:

1. Looks up `$correlationId` in `PendingCorrelationRegistryInterface` (returns HTTP `404` when absent).
2. Extracts the JSON body via `Payload::record($request->json()->all())`.
3. Dispatches `RunResumeCorrelationJob($correlationId, $payload)` through `QueueDriverInterface` and returns HTTP `202 Accepted`.

```bash
curl -X POST https://app.example.com/api/arazzo/webhooks/corr_98765 \
  -H "Content-Type: application/json" \
  -d '{"approved": true, "reviewer": "ops"}'
```

## Live Execution Output

_Verified live terminal demo: Live execution inspecting WebhookResumeController 404/202 flow, LaravelQueueDriver job wrapping, and DatabaseExecutionStore bindings._
## Verification

1. Run `php artisan route:list --path=api/arazzo` and confirm `POST api/arazzo/webhooks/{correlationId}` appears.
2. Send a `POST` request with an unknown `correlationId` and confirm HTTP `404` (`{"error":"correlation not found"}`).
3. Send a `POST` request with an active `correlationId` and confirm HTTP `202` and a queued `RunResumeCorrelationJob`.

---
Canonical page: https://php-arazzo.github.io/integrations/laravel/durable-queues-and-webhooks
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
