<!-- Canonical URL: https://php-arazzo.github.io/packages/sources/usage -->
<!-- Diátaxis mode: how-to -->

# Usage

Use these Cookbook recipes to validate OpenAPI 3.1 source descriptions against workflow steps, inspect source reachability, and harden outbound fetches.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-sources` installed.
- An Arazzo document referencing one or more local or remote `sourceDescriptions`.

## 1. Validate Workflow Operations Against Source Descriptions

Index `KnownOperations` from your OpenAPI 3.0 or 3.1 specs so `Document::validate()` catches missing or mistyped `operationId` targets.

1. Instantiate `Document::make()` and `Sources::make()`.
2. Call `$sources->knownOperations($document, __DIR__)`.
3. Pass `$knownOperations` into `$documentFacade->validate()`:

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

    echo 'All operation references passed validation.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

_Verified live terminal demo: Live execution of resolving a source and normalizing operation references from an Arazzo document._
## 2. Inspect Source Reachability and Types (`inspectSources`)

`inspectSources()` tests reachability, parseability, and declared `type` compatibility across every entry in `sourceDescriptions` without stopping on the first failure.

1. Call `Sources::make()->inspectSources($document, __DIR__)`.
2. Pass both `$inspection->knownOperations` and `$inspection->resolutions` into `Document::validate()`:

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

_Verified live terminal demo: Live execution of `FetchPolicy` blocking remote fetches and `inspectSources()` reporting source coverage._
## 3. Harden Fetches with `FetchPolicy`

Restrict allowed URI schemes, cap payload size, and tighten timeouts when loading third-party specs:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Sources\Policy\FetchPolicy;
use Alama\Arazzo\Sources\Sources;

try {
    $policy = FetchPolicy::default()
        ->withConnectTimeout(2.0)
        ->withTimeout(10.0)
        ->withMaxBytes(2_097_152)
        ->withAllowedSchemes(['https', 'file'])
        ->withStrictReachability(true);

    $sources = Sources::make()->withPolicy($policy);
    $raw = $sources->fetch(__DIR__ . '/petstore-openapi.yaml');
    echo 'Fetched ' . strlen($raw) . ' bytes.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Fetch blocked: ' . $e->getMessage() . PHP_EOL;
}
```

## Verification

1. Run Recipe 1 against your workflow and assert `step.operationid_resolves` reports zero errors.
2. Restrict `FetchPolicy::default()->withAllowedSchemes(['file'])` and assert fetching an `https://` source throws `SourceFetchException`.

---
Canonical page: https://php-arazzo.github.io/packages/sources/usage
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
