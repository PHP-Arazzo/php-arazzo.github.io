---
title: Usage
description: Running workflows, single steps, preflight validation, policies, credentials, AsyncRunner, and PSR-14 events
---

# Usage

`Alama\Arazzo\Runner\Runner` (`RunnerInterface`) handles synchronous in-process execution, while `Alama\Arazzo\Runner\AsyncRunner` (`AsyncRunnerInterface`) handles durable, queue-driven, and correlation-resumed execution.

## Running a Single Step (`runStep`) & Preflight Checks

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Runner\Policy\ExecutionPolicy;

try {
    $arazzo = Arazzo::make();
    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');
    $runner = $arazzo->runner();

    // 1. Run preflight validation (document + inputs + step existence) without side effects
    $preflight = $runner->preflight($document, 'loginFlow', ['username' => 'alice']);
    if (!$preflight->isValid()) {
        foreach ($preflight->errors as $error) {
            echo "[{$error->code}] {$error->path}: {$error->message}" . PHP_EOL;
        }
        exit(1);
    }

    // 2. Run a single target step along with its transitive dependencies
    $result = $runner->runStep($document, 'fetchProfile', ['username' => 'alice'], 'loginFlow');

    // 3. Or skip upstream dependencies with ExecutionPolicy::withNoDeps(true)
    $isolated = $runner->runStep(
        $document,
        'fetchProfile',
        ['username' => 'alice'],
        'loginFlow',
        ExecutionPolicy::default()->withNoDeps(true),
    );

    echo 'Target step succeeded: ' . ($isolated->targetStepResult()?->isSucceeded() ? 'yes' : 'no') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

![Live execution of `preflight()`, `runStep()`, and `Credential` redaction in debug output](/img/demos/runner-step-and-preflight.gif)

## Execution Budgets, Credentials & `SourcePolicy`

Use `ExecutionPolicy`, `SourcePolicy`, and `Credential` (secret-redacting value objects) to configure budgets, base server overrides, headers, and per-source authentication:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Contracts\Policy\Credential;
use Alama\Arazzo\Contracts\Policy\SourcePolicy;
use Alama\Arazzo\Runner\Policy\ExecutionPolicy;
use Alama\Arazzo\Runtime\Policy\RetryPolicy;

try {
    $sourcePolicy = SourcePolicy::default()
        ->withServer('https://staging.api.example.com')
        ->withCredential('bearerAuth', Credential::bearer('live-token-123'))
        ->withHeader('X-Client', 'php-arazzo')
        ->withTimeoutSeconds(15.0)
        ->withStrictValidation(true);

    $executionPolicy = ExecutionPolicy::default()
        ->withMaxSteps(500)                 // default: 1000
        ->withMaxWorkflowDepth(16)          // default: 32
        ->withExecutionTimeout(120.0)       // default: 300.0s
        ->withPreflight(true)               // default: true
        ->withRetryPolicy(
            RetryPolicy::default()
                ->withMaxAttempts(5)
                ->withBackoffMultiplier(2.0),
        )
        ->withSourcePolicy('usersApi', $sourcePolicy);

    $arazzo = Arazzo::make();
    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');

    $result = $arazzo->runner()
        ->withPolicy($executionPolicy)
        ->run($document, 'loginFlow', ['username' => 'alice']);

    echo "Executed {$result->stepsSpent} step(s): {$result->status->value}" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

Available `Credential` factories:
- `Credential::apiKey(string $key)`
- `Credential::bearer(string $token)`
- `Credential::basic(string $username, string $password)`
- `Credential::oauth2(string $accessToken, string $tokenType = 'Bearer')`

## Live Execution Output

![Live execution of step budgets, `UnknownWorkflowException`, `StepBudgetExceededException`, and `AsyncRunner::start()`](/img/demos/runner-error-recovery.gif)

## Durable & Correlated Execution (`AsyncRunner`)

For long-running workflows, queued step workers, or suspended AsyncAPI / actor-handoff steps that resume via correlation IDs, use `AsyncRunner`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;

try {
    $arazzo = Arazzo::make();
    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');

    $asyncRunner = $arazzo->asyncRunner();

    // Start a durable workflow execution (returns the executionId)
    $executionId = $asyncRunner->start($document, 'orderApprovalFlow', [
        'orderId' => 'ord_100',
    ]);

    echo "Started durable execution: {$executionId}" . PHP_EOL;

    // Later, when an external callback or message arrives for a suspended step:
    // $asyncRunner->resumeCorrelation($correlationId, ['approved' => true]);
} catch (\Throwable $e) {
    echo 'Async execution error: ' . $e->getMessage() . PHP_EOL;
}
```

Replace the default in-memory adapters with persistent storage and queues using:
- `withStore(ExecutionStoreInterface $store)`
- `withDefinitions(DefinitionStoreInterface $definitions)`
- `withQueueDriver(QueueDriverInterface $queue)`
- `withLockManager(LockManagerInterface $locks)`

## PSR-14 Lifecycle Events & Observability

Pass a PSR-14 `EventDispatcherInterface`, PSR-3 `LoggerInterface`, PSR-20 `ClockInterface`, or OpenTelemetry `TracerInterface` via `ObservabilityContext` (on `Arazzo::withObservability()`) or directly on `Runner` (`withEventDispatcher()`, `withLogger()`, `withTracer()`, `withClock()`).

Emitted events in `Alama\Arazzo\Runner\Events\`:
- `RunStartedEvent`, `RunCompletedEvent`, `RunFailedEvent`
- `StepStartedEvent`, `StepExecutedEvent`, `StepRetriedEvent`, `StepFailedEvent`
- `CorrelationPendingEvent`, `CorrelationResumedEvent`

## Live Execution Output

![Live execution of deterministic SHA-256 `Idempotency-Key` injection on POST requests (never on GET)](/img/demos/runner-idempotency-key.gif)
