<!-- Canonical URL: https://php-arazzo.github.io/packages/runner/durable-workflows -->
<!-- Diátaxis mode: how-to -->

# Durable Workflows

Use `Alama\Arazzo\Runner\AsyncRunner` when workflows span multiple queue workers, survive process restarts, or pause for external AsyncAPI messages and webhooks.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-core` (or `php-arazzo/arazzo-runner`) installed.
- Implementations of `ExecutionStoreInterface`, `DefinitionStoreInterface`, `QueueDriverInterface`, and `LockManagerInterface` (or use the built-in in-memory defaults for local tests).

## 1. Wire `AsyncRunner` with Explicit Durable Ports

1. Instantiate your persistence, queue, and lock adapters.
2. Chain `withStore()`, `withDefinitions()`, `withQueueDriver()`, and `withLockManager()` on `$arazzo->asyncRunner()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Runner\Execution\Defaults\InMemoryLockManager;
use Alama\Arazzo\Runner\Queue\SyncQueueDriver;
use Alama\Arazzo\Runner\Store\InMemoryDefinitionStore;
use Alama\Arazzo\Runner\Store\InMemoryExecutionStore;

try {
    $arazzo = Arazzo::make();
    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');

    $store = new InMemoryExecutionStore();
    $definitions = new InMemoryDefinitionStore();
    $queue = new SyncQueueDriver();
    $locks = new InMemoryLockManager();

    $asyncRunner = $arazzo->asyncRunner()
        ->withStore($store)
        ->withDefinitions($definitions)
        ->withQueueDriver($queue)
        ->withLockManager($locks);

    $executionId = $asyncRunner->start($document, 'approvalFlow', [
        'orderId' => 'ord_500',
    ]);

    echo "Started durable execution: {$executionId}" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Durable start failed: ' . $e->getMessage() . PHP_EOL;
}
```

## 2. Process Queued Step Jobs (`handleStep`)

In a background queue worker, pass each dequeued `Alama\Arazzo\Runner\Data\ExecuteStepJob` to `handleStep()`:

```php
<?php

declare(strict_types=1);

use Alama\Arazzo\Runner\AsyncRunner;
use Alama\Arazzo\Runner\Data\ExecuteStepJob;

function consumeStepJob(AsyncRunner $asyncRunner, ExecuteStepJob $job): void
{
    $asyncRunner->handleStep($job);
}
```

## 3. Resume Suspended Correlations (`resumeCorrelation`)

When a workflow suspends on an AsyncAPI `receive` step or actor interaction, `AsyncRunner` dispatches `CorrelationPendingEvent` containing `$correlationId`. When the external callback arrives, call `resumeCorrelation()`:

```php
<?php

declare(strict_types=1);

use Alama\Arazzo\Runner\AsyncRunner;

function handleWebhook(AsyncRunner $asyncRunner, string $correlationId, array $payload): void
{
    $asyncRunner->resumeCorrelation($correlationId, $payload);
}
```

For production queues, locks, persistence, and webhook routes, follow [Laravel Durable Queues & Webhooks](https://php-arazzo.github.io/integrations/laravel/durable-queues-and-webhooks) or [Drupal Durable Queues & Webhooks](https://php-arazzo.github.io/integrations/drupal/durable-queues-and-webhooks).

## Live Execution Output

_Verified live terminal demo: Live execution of AsyncRunner::start() persisting state into InMemoryExecutionStore and dispatching jobs._
## Verification

1. Run Step 1 with `InMemoryExecutionStore` and assert `$executionId` is a non-empty string.
2. Inspect `$store` for `$executionId` and assert the execution state exists.
3. Attach a PSR-14 dispatcher and assert `CorrelationPendingEvent` fires when a `receive` step suspends and `CorrelationResumedEvent` fires after `resumeCorrelation()`.

---
Canonical page: https://php-arazzo.github.io/packages/runner/durable-workflows
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
