<!-- Canonical URL: https://php-arazzo.github.io/packages/engine/state-stores-and-locks -->
<!-- Diátaxis mode: how-to -->

# State Stores & Locks

Use these recipes to persist workflow `ExecutionContext` snapshots on disk, serialize concurrent execution with locks, or build a custom `StateStoreInterface` adapter.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-engine` (or `php-arazzo/arazzo-core`) installed.

## 1. Persist Execution State with `FileStateStore` and `StoredWorkflowStateRepository`

1. Point `FileStateStore` at a writable directory.
2. Wrap the store in `StoredWorkflowStateRepository` with a TTL in seconds (`86400` by default).
3. Save, load, and delete `ExecutionState` records by `executionId`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Runtime\State\Data\ExecutionContext;
use Alama\Arazzo\Runtime\State\FileStateStore;
use Alama\Arazzo\Runtime\State\StoredWorkflowStateRepository;

try {
    $dir = sys_get_temp_dir() . '/arazzo-state-demo';
    $store = new FileStateStore($dir);
    $repository = new StoredWorkflowStateRepository($store, stateTtlSeconds: 3600);

    $context = ExecutionContext::start(
        executionId: 'exec_001',
        definitionId: 'checkout-v1',
        workflowId: 'placeOrder',
        inputs: ['orderId' => 'ord_55'],
    );

    $repository->save('exec_001', $context->toWorkflowContext());
    $loaded = $repository->load('exec_001');

    echo 'Loaded definition: ' . ($loaded?->getDefinitionId() ?? 'missing') . PHP_EOL;
    echo 'State file: ' . $store->path('exec_001') . PHP_EOL;

    $repository->delete('exec_001');
} catch (\Throwable $e) {
    echo 'State store error: ' . $e->getMessage() . PHP_EOL;
}
```

## 2. Guard Concurrent Access with `FileLockStrategy`

Use `FileLockStrategy` on single-host workers or `PessimisticLockStrategy` with a distributed `LockManagerInterface` (such as `LaravelRedisLockManager`):

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Runtime\Infrastructure\FileLockStrategy;

try {
    $locks = new FileLockStrategy(sys_get_temp_dir() . '/arazzo-locks');

    $result = $locks->acquire('exec_001', 30, static function (): string {
        return 'critical-section-complete';
    });

    echo 'Lock callback result: ' . $result . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Lock error: ' . $e->getMessage() . PHP_EOL;
}
```

## 3. Implement a Custom `StateStoreInterface`

Implement the three methods of `Alama\Arazzo\Runtime\State\Interfaces\StateStoreInterface` for Redis, DynamoDB, or PostgreSQL:

```php
<?php

declare(strict_types=1);

use Alama\Arazzo\Runtime\State\Interfaces\StateStoreInterface;

final class ArrayStateStore implements StateStoreInterface
{
    /** @var array<string, array<string, mixed>> */
    private array $rows = [];

    public function save(string $executionId, array $data, ?int $ttlSeconds = null): void
    {
        $this->rows[$executionId] = $data;
    }

    public function load(string $executionId): ?array
    {
        return $this->rows[$executionId] ?? null;
    }

    public function delete(string $executionId): void
    {
        unset($this->rows[$executionId]);
    }
}
```

## Live Execution Output

_Verified live terminal demo: Live execution saving and reloading ExecutionState via FileStateStore and acquiring FileLockStrategy locks._
## Verification

1. Run Recipe 1 and assert `$loaded->workflowId === 'placeOrder'` and `$repository->load('exec_001') === null` after `delete()`.
2. Run Recipe 2 and assert `$locks->acquire('exec_001', 30, fn () => 'ok')` returns `'ok'` and releases the lock when the callback exits.

---
Canonical page: https://php-arazzo.github.io/packages/engine/state-stores-and-locks
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
