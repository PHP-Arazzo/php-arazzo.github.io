<!-- Canonical URL: https://php-arazzo.github.io/packages/sources/operation-resolution -->
<!-- Diátaxis mode: explanation -->

# Operation Resolution

`php-arazzo/arazzo-sources` decouples the execution engine from specification formats by normalizing OpenAPI, AsyncAPI, WSDL, and Protobuf documents into a single immutable `Alama\Arazzo\Contracts\Data\ResolvedOperationCollection`.

## Normalization Pipeline

```mermaid
flowchart TD
    Desc["SourceDescription<br/>name, url, type"] --> Policy["FetchPolicy<br/>allowedSchemes, timeouts, maxBytes"]
    Policy --> Fetch["Fetcher<br/>http/https (PSR-18) or file://"]
    Fetch --> Parse["SourceDocument<br/>canonicalUri, content, selfUri"]
    Parse --> Norm["SourceNormalizer<br/>OpenAPI, AsyncAPI, WSDL, Protobuf"]
    Norm --> Ops["ResolvedOperationCollection<br/>& KnownOperations"]
    Fetch -.->|network / size error| FetchErr["SourceFetchException"]
    Parse -.->|invalid spec| ParseErr["SourceParseException"]
```

## Live Execution Output

_Verified live terminal demo: Live execution of resolving a `ResolvedOperationCollection` and inspecting operation bindings, endpoints, and parameters._
## Anatomy of a `ResolvedOperation`

Each entry in `ResolvedOperationCollection` wraps two typed DTOs plus protocol-inspection helpers:

- `$operation->source` (`SourceDescription`): source name, URI, and `SourceType`.
- `$operation->normalized` (`NormalizedOpenApiOperation`): HTTP `$method`, `$path`, `$resolvedServerUrl`, `$pathParameters`, `$queryParameters`, `$headerParameters`, `$cookieParameters`, `$requestBodies`, and `$responses`.
- `$operation->binding()`: protocol binding string (`http`, `asyncapi`, `soap`, `grpc`, `grpc-web`, `twirp`, `connect`, `graphql`, `arazzo`).
- Protocol predicates: `isHttp()`, `isRpc()`, `isSoap()`, `isGraphql()`, and `isInteraction()`.

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Sources\Sources;

try {
    $document = Document::make()->load(__DIR__ . '/workflow.arazzo.yaml');
    $collection = Sources::make()->normalizeSources($document, __DIR__);

    $petstoreOps = $collection->forSource('petstore');
    foreach ($petstoreOps as $ref => $operation) {
        $norm = $operation->normalized;
        echo "[{$operation->binding()}] {$ref} => {$norm->method} {$norm->path}" . PHP_EOL;
    }

    if ($collection->has('petstore.getPetById')) {
        $op = $collection->get('petstore.getPetById');
        echo 'Server URL: ' . ($op?->normalized->resolvedServerUrl ?? '(none)') . PHP_EOL;
    }

    $known = $collection->toKnownOperations();
    echo 'Covers petstore: ' . ($known->covers('petstore') ? 'yes' : 'no') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Resolution error: ' . $e->getMessage() . PHP_EOL;
}
```

## Detect an OpenAPI / Swagger Version

Before normalizing, detect the source's version so the engine picks the right normalizer (3.0 vs 3.1 vs Swagger 2.0):

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Sources\Normalizer\OpenApiVersionDetector;

try {
    $document = ['openapi' => '3.1.0', 'info' => ['title' => 'Demo', 'version' => '1.0.0']];
    $version = (new OpenApiVersionDetector())->detect($document);
    echo "Detected: {$version}" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Detection error: ' . $e->getMessage() . PHP_EOL;
}
```

## Why Multi-Source Scoping Exists

When a workflow declares multiple `sourceDescriptions`, two APIs can define identical `operationId` names (such as `getUser`). Scoping operations as `<sourceName>.<operationId>` removes ambiguity, and the `step.operationid_source_scoped` validation rule enforces this boundary before execution starts.

---
Canonical page: https://php-arazzo.github.io/packages/sources/operation-resolution
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
