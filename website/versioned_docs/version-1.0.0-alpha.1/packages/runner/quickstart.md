---
title: Quickstart
description: Execute an Arazzo workflow step by step using Arazzo::make() or Runner::make()
---

# Quickstart

## Execution Flow

```mermaid
flowchart TD
    Doc["ArazzoDocument"] --> Pre["Runner::preflight()"]
    Pre --> Run["Runner::run(doc, workflowId, inputs)"]
    Run --> Step["StepStateMachineEngine"]
    Step --> Proto["Protocol Executor<br/>HTTP, AsyncAPI, SOAP, or RPC"]
    Proto --> Criteria["Evaluate successCriteria"]
    Criteria -->|met| Succ["onSuccess (end / goto) -> extract outputs"]
    Criteria -->|failed| Fail["onFailure (retry / goto / end)"]
    Fail -->|retry| Proto
    Succ --> Res["WorkflowExecutionResult<br/>status, outputs, stepResults"]
```

## Zero-Config Execution (`arazzo-core`)

`Alama\Arazzo\Arazzo::make()` automatically discovers installed protocol plugins (HTTP/OpenAPI + AsyncAPI out of the box, plus SOAP and RPC if installed):

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;

try {
    $arazzo = Arazzo::make();

    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');
    $result = $arazzo->runner()->run($document, 'loginFlow', [
        'username' => 'alice',
        'password' => 'secret',
    ]);

    echo 'Status: ' . $result->status->value . PHP_EOL;
    echo 'Steps executed: ' . $result->stepsSpent . PHP_EOL;

    if ($result->isSucceeded()) {
        echo 'Outputs: ' . json_encode($result->outputs) . PHP_EOL;
    } else {
        $failed = $result->failedStep();
        echo 'Failed step: ' . ($failed?->stepId ?? 'unknown') . ' — ' . ($failed?->errorMessage() ?? '') . PHP_EOL;
    }
} catch (\Throwable $e) {
    echo 'Execution error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

![Live execution of a 3-step Petstore workflow: login, find pets by status, get pet by ID](/img/demos/runner-execute-workflow.gif)

## Standalone Runner Wiring (`arazzo-runner` + `arazzo-protocol-http`)

When using `php-arazzo/arazzo-runner` without `arazzo-core`, register a protocol executor via `Runner::withExecutor()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Protocol\Http\HttpProtocol;
use Alama\Arazzo\Runner\Runner;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\HttpFactory;

try {
    $document = Document::make()->load(__DIR__ . '/workflow.arazzo.yaml');

    $http = HttpProtocol::make(
        httpClient: new Client(),
        requestFactory: new HttpFactory(),
    );

    $runner = Runner::make()->withExecutor($http->executor());
    $result = $runner->run($document, 'loginFlow', [
        'username' => 'alice',
        'password' => 'secret',
    ]);

    echo $result->isSucceeded() ? 'Succeeded' : 'Failed';
} catch (\Throwable $e) {
    echo 'Execution error: ' . $e->getMessage() . PHP_EOL;
}
```

## Next Steps

- [Usage](./usage) — single-step runs (`runStep`), preflight checks, `ExecutionPolicy`, `SourcePolicy`, `AsyncRunner`, and PSR-14 events.
- [Protocol Setup](./protocol-setup) — HTTP policies, AsyncAPI, SOAP, and Protobuf RPC plugins.
- [Step Lifecycle](./step-lifecycle) — step states, retries, and `onSuccess`/`onFailure` control flow.
