<!-- Canonical URL: https://php-arazzo.github.io/packages/runner/execution-examples -->
<!-- Diátaxis mode: how-to -->

# Execution Examples

Use these Cookbook recipes to chain OAuth2 bearer tokens between steps, handle transient HTTP 503 retries, and invoke sub-workflows.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-core` installed.
- One or more OpenAPI 3.0 or 3.1 specs referenced in `sourceDescriptions`.

## Recipe 1: Chain an OAuth2 Access Token Between Steps

1. Define an `obtainToken` step that posts client credentials and exports `accessToken` from `$response.body#/access_token`.
2. Reference `Bearer {$steps.obtainToken.outputs.accessToken}` in the `Authorization` header of downstream steps:

```yaml
arazzo: 1.0.0
info:
  title: OAuth2 Token Chaining
  version: 1.0.0
sourceDescriptions:
  - name: authApi
    url: ./auth-openapi.yaml
    type: openapi
  - name: billingApi
    url: ./billing-openapi.yaml
    type: openapi
workflows:
  - workflowId: fetch-invoices
    inputs:
      type: object
      required: [clientId, clientSecret, accountId]
      properties:
        clientId: { type: string }
        clientSecret: { type: string }
        accountId: { type: string }
    steps:
      - stepId: obtainToken
        operationId: authApi.issueToken
        requestBody:
          contentType: application/x-www-form-urlencoded
          payload:
            grant_type: client_credentials
            client_id: $inputs.clientId
            client_secret: $inputs.clientSecret
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          accessToken: $response.body#/access_token

      - stepId: listInvoices
        operationId: billingApi.listInvoices
        dependsOn: [obtainToken]
        parameters:
          - name: Authorization
            in: header
            value: Bearer {$steps.obtainToken.outputs.accessToken}
          - name: accountId
            in: path
            value: $inputs.accountId
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          invoiceCount: $response.body#/meta/total
    outputs:
      invoiceCount: $steps.listInvoices.outputs.invoiceCount
```

3. Execute the workflow with `Arazzo::make()->runner()->run()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;

try {
    $arazzo = Arazzo::make();
    $document = $arazzo->document()->load(__DIR__ . '/oauth2-invoices.arazzo.yaml');

    $result = $arazzo->runner()->run($document, 'fetch-invoices', [
        'clientId' => getenv('OAUTH_CLIENT_ID') ?: 'demo-client',
        'clientSecret' => getenv('OAUTH_CLIENT_SECRET') ?: 'demo-secret',
        'accountId' => 'acct_42',
    ]);

    echo 'Invoices: ' . ($result->outputs['invoiceCount'] ?? 0) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Workflow error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 2: Retry Transient Failures with Conditional `onFailure`

1. Add a `retry` failure action gated by `criteria: [{ condition: $statusCode == 503 }]`.
2. Add a terminal `end` fallback action for non-retryable `4xx` errors:

```yaml
steps:
  - stepId: reserveInventory
    operationId: warehouse.reserve
    successCriteria:
      - condition: $statusCode == 200
    onFailure:
      - name: retryUnavailable
        type: retry
        retryAfter: 1
        retryLimit: 3
        criteria:
          - condition: $statusCode == 503
      - name: stopOnPermanentError
        type: end
```

## Recipe 3: Observe Every Step Attempt with PSR-14 Events

1. Attach a PSR-14 `EventDispatcherInterface` with `Runner::withEventDispatcher()`.
2. Log `StepStartedEvent`, `StepRetriedEvent`, `StepExecutedEvent`, and `StepFailedEvent` to trace latency and retries:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Contracts\Composition\ObservabilityContext;
use Psr\EventDispatcher\EventDispatcherInterface;

$dispatcher = new class implements EventDispatcherInterface {
    public function dispatch(object $event): object
    {
        echo '[EVENT] ' . $event::class . PHP_EOL;
        return $event;
    }
};

try {
    $arazzo = Arazzo::make()->withObservability(
        ObservabilityContext::make()->withEventDispatcher($dispatcher),
    );
    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');
    $result = $arazzo->runner()->run($document, 'checkout');
    echo 'Final status: ' . $result->status->value . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 4: Execute a Workflow with the `arazzo` CLI

1. Paste the Arazzo document into the editor.
2. Choose a command: `validate`, `list-workflows`, `explain`, or `render --format=mermaid`.
3. Run it in the [docs playground](https://php-arazzo.github.io/packages/document/playground) (arazzo CLI mode) — no server or local PHP install needed:

Document:

```yaml
arazzo: 1.0.0
info:
  title: User Lookup
  version: 1.0.0
sourceDescriptions:
  - name: usersApi
    url: https://api.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: get-user
    steps:
      - stepId: fetchUser
        operationId: usersApi.getUser
        successCriteria:
          - condition: $statusCode == 200
```

| Command | What it does |
|---------|--------------|
| `validate` | Statically validates the document |
| `list-workflows` | Lists declared workflows |
| `explain` | Prints a human-readable summary |
| `render --format=mermaid` | Renders the workflow graph as Mermaid |

HTTP-based steps cannot run in the browser sandbox — the playground reports `Network unavailable` for those. Run those in a local PHP 8.4 environment instead.

## Verification

1. Run Recipe 1 with a mock PSR-18 client returning `{"access_token":"tok_1"}` then `{"meta":{"total":5}}` and assert `$result->outputs['invoiceCount'] === 5`.
2. Return HTTP `503` twice followed by `200` in Recipe 2 and assert `StepRetriedEvent` fires twice before `RunCompletedEvent`.
3. Run Recipe 4 with `validate` and assert the output reports the document as valid.

---
Canonical page: https://php-arazzo.github.io/packages/runner/execution-examples
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
