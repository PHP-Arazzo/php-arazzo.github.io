<!-- Canonical URL: https://php-arazzo.github.io/getting-started -->
<!-- Diátaxis mode: tutorial -->

# Getting Started

In this tutorial, you install `php-arazzo/arazzo-core`, author a two-step OpenAPI workflow, and execute it end to end in PHP 8.4 in under 5 minutes.

## Step 1: Install `php-arazzo/arazzo-core`

```bash
composer require php-arazzo/arazzo-core:^1.0.0-alpha.1
```

## Step 2: Create an OpenAPI Source Description (`api.yaml`)

Save this minimal OpenAPI 3.1 document as `api.yaml`:

```yaml
openapi: 3.1.0
info:
  title: Demo Store API
  version: 1.0.0
servers:
  - url: https://api.example.com
paths:
  /sessions:
    post:
      operationId: createSession
      responses:
        '200':
          description: Session token issued
  /orders/{orderId}:
    get:
      operationId: getOrder
      parameters:
        - name: orderId
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Order detail
```

## Step 3: Create an Arazzo Workflow (`workflow.arazzo.yaml`)

Save this two-step workflow beside `api.yaml`:

```yaml
arazzo: 1.0.0
info:
  title: Session and Order Lookup
  version: 1.0.0
sourceDescriptions:
  - name: storeApi
    url: ./api.yaml
    type: openapi
workflows:
  - workflowId: lookupOrder
    inputs:
      type: object
      required: [apiKey, orderId]
      properties:
        apiKey: { type: string }
        orderId: { type: string }
    steps:
      - stepId: authenticate
        operationId: createSession
        parameters:
          - name: X-API-Key
            in: header
            value: $inputs.apiKey
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          token: $response.body#/token

      - stepId: fetchOrder
        operationId: getOrder
        dependsOn: [authenticate]
        parameters:
          - name: Authorization
            in: header
            value: Bearer {$steps.authenticate.outputs.token}
          - name: orderId
            in: path
            value: $inputs.orderId
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          orderStatus: $response.body#/status
    outputs:
      orderStatus: $steps.fetchOrder.outputs.orderStatus
```

## Step 4: Execute the Workflow in PHP 8.4

Create `run.php` using `Arazzo::make()` and a local mock PSR-18 client so the tutorial executes offline with zero external dependencies:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Contracts\Composition\TransportContext;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Psr7\HttpFactory;
use GuzzleHttp\Psr7\Response;

try {
    $mock = new MockHandler([
        new Response(200, ['Content-Type' => 'application/json'], json_encode(['token' => 'tok_live_99'])),
        new Response(200, ['Content-Type' => 'application/json'], json_encode(['id' => 'ord_7', 'status' => 'shipped'])),
    ]);

    $client = new Client(['handler' => HandlerStack::create($mock)]);
    $httpFactory = new HttpFactory();

    $arazzo = Arazzo::make()->withTransport(
        TransportContext::fromPsrClient($client, $httpFactory),
    );

    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');
    $result = $arazzo->runner()->run($document, 'lookupOrder', [
        'apiKey' => 'sk_test_123',
        'orderId' => 'ord_7',
    ]);

    echo 'Status: ' . $result->status->value . PHP_EOL;
    echo 'Steps spent: ' . $result->stepsSpent . PHP_EOL;
    echo 'Order status: ' . ($result->outputs['orderStatus'] ?? 'unknown') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Workflow failed: ' . $e->getMessage() . PHP_EOL;
    exit(1);
}
```

## Step 5: Run `run.php`

```bash
php run.php
```

Expected output:

```text
Status: succeeded
Steps spent: 2
Order status: shipped
```

## Live Execution Output

_Verified live terminal demo: Live execution of the 5-minute Getting Started workflow chaining authentication and order lookup._
## Next Steps

- Replace the `MockHandler` with `new Client()` to call live HTTP endpoints.
- Read [Architecture & Execution Models](./architecture-and-execution) to pick between `Runner` and `AsyncRunner`.
- Explore [Durable Workflows](https://php-arazzo.github.io/packages/runner/durable-workflows) or [Laravel Quickstart](https://php-arazzo.github.io/packages/laravel/quickstart) for queued production workloads.

---
Canonical page: https://php-arazzo.github.io/getting-started
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
