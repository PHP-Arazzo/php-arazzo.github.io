---
title: Step Lifecycle
description: StepState state machine, StepStatus values, retries, and onSuccess / onFailure actions in php-arazzo
---

# Step Lifecycle

Each step progresses through the `Alama\Arazzo\Engine\StepStateMachineEngine` using the `Alama\Arazzo\Contracts\Spec\Enum\StepState` state machine:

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

![Live execution of PSR-14 lifecycle events and automatic retry on HTTP 503](/img/demos/runner-step-lifecycle.gif)

## `StepState` vs `StepStatus`

- **`StepState`** (`Alama\Arazzo\Contracts\Spec\Enum\StepState`) — fine-grained engine state:
  `Pending`, `ExecutingRequest`, `EvaluatingCriteria`, `AwaitingActorInput`, `ActorInputReceived`, `Completed`, `Failed`, `Cancelled`.
- **`StepStatus`** (`Alama\Arazzo\Contracts\Spec\Enum\StepStatus`) — durable run status stored in `ExecutionState`:
  `Pending`, `Succeeded`, `Failed`, `Retrying`, `Suspended`.

## Control Flow (`onSuccess` & `onFailure`)

Define Arazzo action objects on a step (or at workflow level) with `name`, `type` (`end`, `goto`, or `retry`), and optional `criteria`:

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

## Inspecting Step Results in PHP

Every `WorkflowExecutionResult` exposes `$result->stepResults` (keyed by `stepId`), each being an `Alama\Arazzo\Runner\Data\StepExecutionResult`:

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
