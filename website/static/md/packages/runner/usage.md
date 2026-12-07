<!-- Canonical URL: https://php-arazzo.github.io/packages/runner/usage -->
<!-- Diátaxis mode: how-to -->

# Usage

Use these Cookbook recipes to run preflight validation, execute targeted steps, attach secret-redacting credentials, and enforce execution budgets with `Runner`.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-core` (or `arazzo-runner` + a protocol plugin) installed.
- A valid Arazzo workflow file (`workflow.arazzo.yaml`).

## 1. Run Preflight Validation and Target a Single Step

`preflight()` validates the document, inputs, and target step without sending outbound network calls. `runStep()` executes one step with its transitive dependencies (or skips them with `withNoDeps(true)`).

1. Call `$runner->preflight($document, 'loginFlow', $inputs)`.
2. Call `$runner->runStep($document, 'fetchProfile', $inputs, 'loginFlow')`:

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

    $preflight = $runner->preflight($document, 'loginFlow', ['username' => 'alice']);
    if (!$preflight->isValid()) {
        foreach ($preflight->errors as $error) {
            echo "[{$error->code}] {$error->path}: {$error->message}" . PHP_EOL;
        }
        exit(1);
    }

    $result = $runner->runStep($document, 'fetchProfile', ['username' => 'alice'], 'loginFlow');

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

_Verified live terminal demo: Live execution of `preflight()`, `runStep()`, and `Credential` redaction in debug output._
## 2. Configure Budgets, Retries, and Secret-Redacting `Credential` Objects

1. Construct a `SourcePolicy` per upstream service with `Credential::bearer()`, `Credential::apiKey()`, `Credential::basic()`, or `Credential::oauth2()`.
2. Attach `RetryPolicy` and step budgets to `ExecutionPolicy`.
3. Pass the policy to `$runner->withPolicy($executionPolicy)`:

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
        ->withMaxSteps(500)
        ->withMaxWorkflowDepth(16)
        ->withExecutionTimeout(120.0)
        ->withPreflight(true)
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

_Verified live terminal demo: Live execution of step budgets, `UnknownWorkflowException`, `StepBudgetExceededException`, and `AsyncRunner::start()`._
## 3. Wire PSR-14 Events, PSR-3 Logging, and Idempotency Keys

Attach observability ports through `Runner::withEventDispatcher()`, `withLogger()`, `withTracer()`, and `withClock()`, or globally via `Arazzo::make()->withObservability()`.

_Verified live terminal demo: Live execution of deterministic SHA-256 `Idempotency-Key` injection on POST requests (never on GET)._
For full durable queue execution (`AsyncRunner`), follow [Durable Workflows](./durable-workflows). For all 10 PSR-14 events and exceptions, consult [Events & Exceptions](./events-and-exceptions).

## Verification

1. Run `preflight()` with an invalid input payload and assert `$preflight->isValid() === false`.
2. Print `var_export(Credential::bearer('secret-token'), true)` and assert the secret value stays redacted.
3. Lower `withMaxSteps(1)` on a multi-step workflow and assert `StepBudgetExceededException` triggers.

---
Canonical page: https://php-arazzo.github.io/packages/runner/usage
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
