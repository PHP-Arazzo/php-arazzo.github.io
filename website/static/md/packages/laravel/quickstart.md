<!-- Canonical URL: https://php-arazzo.github.io/packages/laravel/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Laravel Quickstart

In this tutorial, you install `alama/laravel-arazzo`, run the five package migrations, and inject `AsyncRunner` inside a Laravel controller in under 5 minutes.

## Step 1: Install the Package

While `alama/laravel-arazzo` is in `2.0.0-alpha.1`, link your local clone via a Composer path repository (or require the published pre-release):

```json
{
  "repositories": [
    { "type": "path", "url": "../laravel-arazzo" },
    { "type": "path", "url": "../php-arazzo/packages/*" }
  ],
  "require": {
    "php": "^8.4",
    "alama/laravel-arazzo": "@dev"
  },
  "minimum-stability": "dev",
  "prefer-stable": true
}
```

```bash
composer update alama/laravel-arazzo
```

Laravel auto-discovers `LaravelArazzoServiceProvider` and the three protocol service providers automatically.

## Step 2: Publish Config and Run Migrations

```bash
php artisan vendor:publish --tag=laravel-arazzo-config
php artisan migrate
```

This creates `arazzo_definitions`, `arazzo_executions`, `arazzo_events`, and `arazzo_pending_correlations`.

## Step 3: Inject and Run a Workflow

Inject `Alama\Arazzo\Document\DocumentInterface` and `Alama\Arazzo\Runner\AsyncRunner` (or `Alama\Arazzo\Runner\Runner`) directly through Laravel's container:

```php
<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Alama\Arazzo\Document\DocumentInterface;
use Alama\Arazzo\Runner\AsyncRunner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class CheckoutWorkflowController
{
    public function start(
        Request $request,
        DocumentInterface $documents,
        AsyncRunner $asyncRunner,
    ): JsonResponse {
        $document = $documents->load(resource_path('arazzo/checkout.arazzo.yaml'));

        $executionId = $asyncRunner->start($document, 'checkoutFlow', [
            'orderId' => (string) $request->string('order_id'),
        ]);

        return response()->json(['execution_id' => $executionId], 202);
    }
}
```

## Step 4: Start a Queue Worker

```bash
php artisan queue:work
```

`LaravelQueueDriver` wraps each `ExecuteStepJob` in `RunExecuteStepJob` and executes workflow steps durably across your Laravel queue workers.

## Live Execution Output

_Verified live terminal demo: Live execution verifying LaravelArazzoServiceProvider migrations, container bindings, and config loading._
## Next Steps

- [Durable Queues & Webhooks (How-To)](./durable-queues-and-webhooks) — configure Redis locks, hot state, and webhook correlation resume.
- [Laravel Bridge Architecture (Explanation)](./architecture) — understand how `PersistenceBindings`, `ExecutionBindings`, and hot/cold state work together.
- [Installation & Config Reference](./installation-and-config) — inspect every `config/arazzo.php` key and route.

---
Canonical page: https://php-arazzo.github.io/packages/laravel/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
