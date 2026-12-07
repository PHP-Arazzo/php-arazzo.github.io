---
title: Usage
description: Resolving sources, configuring FetchPolicy, indexing KnownOperations, and registering custom normalizers
---

# Usage

## Fetch & Normalize Pipeline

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

![Live execution of resolving a source and normalizing operation references from an Arazzo document](/img/demos/sources-resolve.gif)

## Indexing `KnownOperations` for Semantic Validation

Pass `$sources->knownOperations($document)` into `Document::validate()` to verify that every `operationId` referenced by your workflow steps exists in the declared source descriptions:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Sources\Sources;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\HttpFactory;

try {
    $documentFacade = Document::make();
    $sources = Sources::make()->withHttpClient(new Client(), new HttpFactory());

    $document = $documentFacade->load(__DIR__ . '/workflow.arazzo.yaml');
    $knownOperations = $sources->knownOperations($document, __DIR__);

    $validation = $documentFacade->validate($document, $knownOperations);

    if (!$validation->isValid()) {
        foreach ($validation->errors as $error) {
            echo "[{$error->code}] {$error->path}: {$error->message}" . PHP_EOL;
        }
        exit(1);
    }

    echo 'All operation references verified.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Inspecting Source Health (`inspectSources`)

`inspectSources()` inspects reachability, parseability, and declared `type` compatibility across all `sourceDescriptions` without throwing on the first failure:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Sources\Sources;

try {
    $document = Document::make()->load(__DIR__ . '/workflow.arazzo.yaml');
    $inspection = Sources::make()->inspectSources($document, __DIR__);

    $validation = Document::make()->validate(
        $document,
        $inspection->knownOperations,
        $inspection->resolutions,
    );

    echo 'Valid with source inspection: ' . ($validation->isValid() ? 'yes' : 'no') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

![Live execution of `FetchPolicy` blocking remote fetches and `inspectSources()` reporting source coverage](/img/demos/sources-inspect-policy.gif)

## Hardening Fetches with `FetchPolicy`

`Alama\Arazzo\Sources\Policy\FetchPolicy` controls timeouts, payload limits, allowed URI schemes, and strict reachability:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Sources\Policy\FetchPolicy;
use Alama\Arazzo\Sources\Sources;

try {
    $policy = FetchPolicy::default()
        ->withConnectTimeout(2.0)           // default: 2.0s
        ->withTimeout(10.0)                 // default: 5.0s
        ->withMaxBytes(2_097_152)           // 2 MiB (default: 5 MiB)
        ->withAllowedSchemes(['https', 'file']) // default: ['http', 'https', 'file']
        ->withStrictReachability(true);

    $sources = Sources::make()->withPolicy($policy);
    $raw = $sources->fetch(__DIR__ . '/petstore-openapi.yaml');

    echo 'Fetched ' . strlen($raw) . ' bytes.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Fetch blocked or failed: ' . $e->getMessage() . PHP_EOL;
}
```

## Pre-registering In-Memory Documents & Custom Normalizers

For unit tests or custom registries, pass pre-parsed `SourceDocument` objects or extra `SourceNormalizerInterface` implementations directly:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Spec\Enum\SourceType;
use Alama\Arazzo\Contracts\Spec\SourceDocument;
use Alama\Arazzo\Sources\Sources;

try {
    $inlineSpec = new SourceDocument(
        name: 'usersApi',
        type: SourceType::Openapi,
        canonicalUri: 'https://api.example.com/openapi.json',
        content: [
            'openapi' => '3.1.0',
            'info' => ['title' => 'Users API', 'version' => '1.0.0'],
            'paths' => [
                '/users/{id}' => [
                    'get' => ['operationId' => 'getUser'],
                ],
            ],
        ],
    );

    $sources = Sources::make()->withDocument($inlineSpec);
    echo 'Registered in-memory source: ' . $inlineSpec->name . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```
