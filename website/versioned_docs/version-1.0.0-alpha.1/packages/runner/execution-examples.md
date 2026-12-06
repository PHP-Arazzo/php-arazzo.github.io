---
title: Execution Examples
description: Verified PHP 8.4 execution examples for php-arazzo/arazzo-core and php-arazzo/arazzo-runner
---

# Execution Examples

## Example 1: Complete Workflow Execution with `Arazzo::make()`

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Runner\Exceptions\PreflightFailureException;
use Alama\Arazzo\Runner\Exceptions\RunnerException;

try {
    $arazzo = Arazzo::make();
    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');

    $result = $arazzo->runner()->run($document, 'loginFlow', [
        'username' => 'alice',
        'password' => 'secret',
    ]);

    echo 'Workflow: ' . $result->workflowId . PHP_EOL;
    echo 'Status: ' . $result->status->value . PHP_EOL;
    echo 'Executed steps: ' . implode(', ', $result->executedStepIds()) . PHP_EOL;

    if ($result->hasOutput('userEmail')) {
        echo 'Email: ' . $result->output('userEmail') . PHP_EOL;
    }
} catch (PreflightFailureException $e) {
    echo 'Preflight validation failed: ' . $e->getMessage() . PHP_EOL;
} catch (RunnerException $e) {
    echo 'Workflow execution failed: ' . $e->getMessage() . PHP_EOL;
}
```

## Example 2: Custom Transport, Credentials & Error Recovery

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Contracts\Composition\TransportContext;
use Alama\Arazzo\Contracts\Policy\Credential;
use Alama\Arazzo\Contracts\Policy\SourcePolicy;
use Alama\Arazzo\Runner\Exceptions\StepBudgetExceededException;
use Alama\Arazzo\Runner\Exceptions\UnknownWorkflowException;
use Alama\Arazzo\Runner\Policy\ExecutionPolicy;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\HttpFactory;

try {
    $transport = TransportContext::fromPsrClient(
        new Client(['timeout' => 10.0]),
        new HttpFactory(),
    );

    $policy = ExecutionPolicy::default()
        ->withMaxSteps(50)
        ->withSourcePolicy(
            'petstore',
            SourcePolicy::default()
                ->withCredential('apiKey', Credential::apiKey('secret-key'))
                ->withHeader('Accept', 'application/json'),
        );

    $arazzo = Arazzo::make()->withTransport($transport);
    $document = $arazzo->document()->load(__DIR__ . '/petstore-workflow.arazzo.yaml');

    $result = $arazzo->runner()
        ->withPolicy($policy)
        ->run($document, 'place-order', ['petId' => 10]);

    if ($result->isFailed()) {
        $failed = $result->failedStep();
        echo 'Failed at step ' . ($failed?->stepId ?? 'unknown') . ': ' . ($failed?->errorMessage() ?? '') . PHP_EOL;
    }
} catch (UnknownWorkflowException|StepBudgetExceededException $e) {
    echo 'Runner error: ' . $e->getMessage() . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Unexpected error: ' . $e->getMessage() . PHP_EOL;
}
```

## Example 3: Mocking HTTP in Tests with `HttpProtocol::make()`

Pass a Guzzle `MockHandler` (or any PSR-18 stub) to test workflows deterministically without network access:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Protocol\Http\HttpProtocol;
use Alama\Arazzo\Runner\Runner;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Psr7\HttpFactory;
use GuzzleHttp\Psr7\Response;

try {
    $mock = new MockHandler([
        new Response(200, ['Content-Type' => 'application/json'], json_encode(['id' => 42, 'email' => 'ada@example.com'])),
    ]);

    $httpClient = new Client(['handler' => HandlerStack::create($mock)]);
    $http = HttpProtocol::make(
        httpClient: $httpClient,
        requestFactory: new HttpFactory(),
    );

    $document = Document::make()->load(__DIR__ . '/workflow.arazzo.yaml');
    $result = Runner::make()
        ->withExecutor($http->executor())
        ->run($document, 'get-user', ['userId' => '42']);

    echo 'Mocked run status: ' . $result->status->value . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Test error: ' . $e->getMessage() . PHP_EOL;
}
```
