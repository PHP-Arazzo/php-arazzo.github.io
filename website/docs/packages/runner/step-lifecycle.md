---
title: Step lifecycle
sidebar_label: Step lifecycle
---

Each step moves through these states:

| Status | Meaning |
|---|---|
| `pending` | Step not yet executed |
| `running` | Step in progress |
| `completed` | Step succeeded |
| `failed` | Step failed — `onFailure` branch runs |

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> running : runner starts step
    running --> completed : step succeeds
    running --> failed : step fails
    completed --> [*]
    failed --> [*] : onFailure branch runs
    failed --> pending : retry
```

### Transition example

```php
<?php

try {
    $result = $runner->run($document, 'get-user');
    
    foreach ($result->getStepStates() as $stepId => $state) {
        switch ($state->getStatus()) {
            case 'completed':
                echo "$stepId done\n";
                break;
            case 'failed':
                echo "$stepId failed: " . $state->getError() . "\n";
                break;
        }
    }
} catch (\Throwable $e) {
    echo "Workflow error: " . $e->getMessage() . "\n";
}
```

## onSuccess / onFailure

Steps can declare `onSuccess` and `onFailure` branches that run after the step completes:

```yaml
steps:
  - stepId: createOrder
    operationId: createOrder
    onSuccess:
      - stepId: sendConfirmation
    onFailure:
      - stepId: notifyAdmin
```
