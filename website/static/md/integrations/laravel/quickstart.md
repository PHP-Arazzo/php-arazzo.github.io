<!-- Canonical URL: https://php-arazzo.github.io/integrations/laravel/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Laravel Quickstart

> **INFO — Status — Active Alpha (`1.0.0-alpha.1`)**
> Repository: [`PHP-Arazzo/laravel-arazzo`](https://github.com/PHP-Arazzo/laravel-arazzo) · Milestones: [`1.0.0-alpha` / `1.0.0-beta`](https://github.com/PHP-Arazzo/laravel-arazzo/milestones)
In this tutorial, you install `php-arazzo/laravel-arazzo`, run the five package migrations, and inject `AsyncRunner` inside a Laravel controller.

## Step 1: Install the Package

While `php-arazzo/laravel-arazzo` stays in `1.0.0-alpha.1`, link your local clone via a Composer path repository:

```json
{
  "repositories": [
    { "type": "path", "url": "../laravel-arazzo" },
    { "type": "path", "url": "../php-arazzo/packages/*" }
  ],
  "require": {
    "php": "^8.4",
    "php-arazzo/laravel-arazzo": "@dev"
  },
  "minimum-stability": "dev",
  "prefer-stable": true
}
```

```bash
composer update php-arazzo/laravel-arazzo
```

Laravel discovers `LaravelArazzoServiceProvider` and the three protocol service providers automatically.

## Step 2: Publish Config and Run Migrations

```bash
php artisan vendor:publish --tag=laravel-arazzo-config
php artisan migrate
```

This creates `arazzo_definitions`, `arazzo_executions`, `arazzo_events`, and `arazzo_pending_correlations`.

## Step 3: Inject and Run a Workflow

Inject `Alama\Arazzo\Document\DocumentInterface` and `Alama\Arazzo\Runner\AsyncRunner` directly through the Laravel container:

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

## Step 4: Run a Queue Worker

```bash
php artisan queue:work
```

`LaravelQueueDriver` wraps each `ExecuteStepJob` in `RunExecuteStepJob` and executes workflow steps durably across your Laravel queue workers.

## Live Execution Output

_Verified live terminal demo: Live execution inspecting LaravelArazzoServiceProvider migrations, container bindings, and config loading._
## Next Steps

- [Durable Queues & Webhooks (How-To)](./durable-queues-and-webhooks) — configure Redis locks, hot state, and webhook correlation resume.
- [Architecture & CLI (Explanation)](./architecture-and-cli) — explore `PersistenceBindings`, `ExecutionBindings`, hot/cold state, and Artisan CLI parity.
- [Installation & Config Reference](./installation-and-config) — inspect every `config/arazzo.php` key and route.

---
Canonical page: https://php-arazzo.github.io/integrations/laravel/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
