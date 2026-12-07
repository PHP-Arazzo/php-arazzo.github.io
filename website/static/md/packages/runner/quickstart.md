<!-- Canonical URL: https://php-arazzo.github.io/packages/runner/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Quickstart

In this tutorial, you install `php-arazzo/arazzo-core`, execute a multi-step workflow, and inspect the resulting `WorkflowExecutionResult` in under 5 minutes.

## Step 1: Install `arazzo-core`

```bash
composer require php-arazzo/arazzo-core:^1.0.0-alpha.1
```

## Step 2: Create a Runner Script

Create `run.php` beside your `workflow.arazzo.yaml`:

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
        exit(1);
    }
} catch (\Throwable $e) {
    echo 'Execution error: ' . $e->getMessage() . PHP_EOL;
    exit(1);
}
```

## Step 3: Run the Workflow

```bash
php run.php
```

## Live Execution Output

_Verified live terminal demo: Live execution of a 3-step Petstore workflow: login, find pets by status, get pet by ID._
## Optional: Standalone `Runner::make()` Without `arazzo-core`

When you install `php-arazzo/arazzo-runner` without `arazzo-core`, register an executor explicitly via `withExecutor()`:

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

- [Usage (How-To)](./usage) — run preflight validation, target single steps, set budgets, and configure `Credential` redaction.
- [Durable Workflows (How-To)](./durable-workflows) — persist state and resume workflows across queues and webhooks.
- [Step Lifecycle (Explanation)](./step-lifecycle) — trace the step state machine and `onSuccess`/`onFailure` actions.

---
Canonical page: https://php-arazzo.github.io/packages/runner/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
