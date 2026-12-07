<!-- Canonical URL: https://php-arazzo.github.io/packages/runner/step-lifecycle -->
<!-- Diátaxis mode: explanation -->

# Step Lifecycle

`Alama\Arazzo\Engine\StepStateMachineEngine` drives every step through explicit, deterministic state transitions defined in `Alama\Arazzo\Contracts\Spec\Enum\StepState`. This design separates transport errors, criteria failures, retries, and correlation suspension cleanly.

## Step State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> ExecutingRequest
    Pending --> AwaitingActorInput: receive / interaction step
    ExecutingRequest --> EvaluatingCriteria: response received
    ExecutingRequest --> Failed: transport / execution error
    AwaitingActorInput --> ActorInputReceived: resumeCorrelation()
    ActorInputReceived --> EvaluatingCriteria
    EvaluatingCriteria --> Completed: criteria met
    EvaluatingCriteria --> Failed: criteria failed
    Failed --> ExecutingRequest: onFailure retry
    Pending --> Cancelled: cancelled
    AwaitingActorInput --> Cancelled: cancelled
    Completed --> [*]
    Failed --> [*]
    Cancelled --> [*]
```

## Live Execution Output

_Verified live terminal demo: Live execution of PSR-14 lifecycle events and automatic retry on HTTP 503._
## `StepState` vs. `StepStatus`

The runtime separates transient state-machine phases from persisted execution status:

- **`StepState`** (`Alama\Arazzo\Contracts\Spec\Enum\StepState`) tracks fine-grained transitions inside `StepStateMachineEngine`: `Pending`, `ExecutingRequest`, `EvaluatingCriteria`, `AwaitingActorInput`, `ActorInputReceived`, `Completed`, `Failed`, `Cancelled`.
- **`StepStatus`** (`Alama\Arazzo\Contracts\Spec\Enum\StepStatus`) records durable outcomes inside `ExecutionState`: `Pending`, `Succeeded`, `Failed`, `Retrying`, `Suspended`.

## Control Flow (`onSuccess` and `onFailure`)

After criteria evaluation finishes, the runner evaluates step-level actions first, then falls back to workflow-level `successActions` or `failureActions`:

```yaml
steps:
  - stepId: chargeCard
    operationId: payments.charge
    successCriteria:
      - condition: $statusCode == 200
    onSuccess:
      - name: sendReceipt
        type: goto
        stepId: sendConfirmation
    onFailure:
      - name: retryTransient
        type: retry
        retryAfter: 2
        retryLimit: 3
        criteria:
          - condition: $statusCode == 503
      - name: abortOnDecline
        type: end
```

Each action supports three transitions:

- **`end`** terminates the current workflow immediately (returning current outputs or failure state).
- **`goto`** jumps to a named `stepId` or invokes another `workflowId`.
- **`retry`** sleeps for `retryAfter` seconds (or schedules a delayed queue job in `AsyncRunner`) until attempts hit `retryLimit` or `RetryPolicy::$maxAttempts`.

## Inspecting Step Outcomes in PHP

`WorkflowExecutionResult::$stepResults` maps every executed `stepId` to an `Alama\Arazzo\Runner\Data\StepExecutionResult`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;

try {
    $arazzo = Arazzo::make();
    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');
    $result = $arazzo->runner()->run($document, 'checkout');

    foreach ($result->stepResults as $stepId => $stepResult) {
        $label = $stepResult->isSucceeded() ? 'SUCCEEDED' : 'FAILED';
        echo "{$stepId}: {$label}" . PHP_EOL;

        if ($stepResult->hasError()) {
            echo '  Error: ' . $stepResult->errorMessage() . PHP_EOL;
        }
    }
} catch (\Throwable $e) {
    echo 'Runner exception: ' . $e->getMessage() . PHP_EOL;
}
```

---
Canonical page: https://php-arazzo.github.io/packages/runner/step-lifecycle
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
