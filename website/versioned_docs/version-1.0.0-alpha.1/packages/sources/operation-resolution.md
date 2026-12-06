---
title: Operation Resolution
description: Inspecting ResolvedOperationCollection, ResolvedOperation, and NormalizedOpenApiOperation
---

# Operation Resolution

Calling `$sources->normalizeSources($document, $basePath)` fetches every declared source in `$document->sourceDescriptions` and returns an `Alama\Arazzo\Contracts\Data\ResolvedOperationCollection` indexed by operation reference.

## Live Execution Output

![Live execution of resolving a `ResolvedOperationCollection` and inspecting operation bindings, endpoints, and parameters](/img/demos/sources-operation-resolution.gif)

## Inspecting Resolved Operations

Each item in `ResolvedOperationCollection` is an `Alama\Arazzo\Contracts\Spec\ResolvedOperation` wrapping:

- `$operation->source` (`SourceDescription`) — source name, URL, and `SourceType`
- `$operation->normalized` (`NormalizedOpenApiOperation`) — HTTP `$method`, `$path`, `$resolvedServerUrl`, `$pathParameters`, `$queryParameters`, `$headerParameters`, `$cookieParameters`, `$requestBodies`, `$responses`
- `$operation->binding()` — protocol binding string (`http`, `asyncapi`, `soap`, `grpc`, `grpc-web`, `twirp`, `connect`, `graphql`, `arazzo`)
- Protocol helpers: `isHttp()`, `isRpc()`, `isSoap()`, `isGraphql()`, `isInteraction()`

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Sources\Sources;

try {
    $document = Document::make()->load(__DIR__ . '/workflow.arazzo.yaml');
    $collection = Sources::make()->normalizeSources($document, __DIR__);

    // Filter operations belonging to a specific sourceDescription
    $petstoreOps = $collection->forSource('petstore');

    foreach ($petstoreOps as $ref => $operation) {
        $norm = $operation->normalized;
        echo "[{$operation->binding()}] {$ref} => {$norm->method} {$norm->path}" . PHP_EOL;

        foreach (array_keys($norm->pathParameters) as $paramName) {
            echo "  path param: {$paramName}" . PHP_EOL;
        }
        foreach (array_keys($norm->queryParameters) as $paramName) {
            echo "  query param: {$paramName}" . PHP_EOL;
        }
    }

    // Look up a specific operation reference
    if ($collection->has('petstore.getPetById')) {
        $op = $collection->get('petstore.getPetById');
        echo 'Server URL: ' . ($op?->normalized->resolvedServerUrl ?? '(none)') . PHP_EOL;
    }

    // Convert directly into KnownOperations for Document::validate()
    $known = $collection->toKnownOperations();
    echo 'Covers petstore: ' . ($known->covers('petstore') ? 'yes' : 'no') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Resolution error: ' . $e->getMessage() . PHP_EOL;
}
```

## Multi-Source Scoping

When an Arazzo document declares multiple entries in `sourceDescriptions`, steps must scope `operationId` using `<sourceName>.<operationId>` (for example, `petstore.getPetById`). The `step.operationid_source_scoped` validation rule enforces this automatically.
