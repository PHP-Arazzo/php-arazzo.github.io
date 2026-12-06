---
title: Quickstart
description: Fetch, resolve, and normalize source descriptions with Alama\Arazzo\Sources\Sources
---

# Quickstart

Create a source resolver with `Alama\Arazzo\Sources\Sources::make()`, attach a PSR-18 HTTP client + PSR-17 request factory, and resolve or normalize your Arazzo document's `sourceDescriptions`:

## Live Execution Output

![Live execution of resolving a SourceDescription and normalizing all sourceDescriptions into operation references](/img/demos/sources-resolve.gif)

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Spec\Enum\SourceType;
use Alama\Arazzo\Contracts\Spec\SourceDescription;
use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Sources\Sources;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\HttpFactory;

try {
    $sources = Sources::make()->withHttpClient(
        new Client(),
        new HttpFactory(),
    );

    // 1. Resolve a single SourceDescription into a SourceDocument
    $source = new SourceDescription(
        name: 'petstore',
        url: __DIR__ . '/petstore-openapi.yaml',
        type: SourceType::Openapi,
    );

    $sourceDocument = $sources->resolve($source);
    echo "Resolved {$sourceDocument->name} ({$sourceDocument->canonicalUri})" . PHP_EOL;

    // 2. Normalize all sourceDescriptions declared in an Arazzo document
    $arazzoDoc = Document::make()->load(__DIR__ . '/workflow.arazzo.yaml');
    $operations = $sources->normalizeSources($arazzoDoc);

    foreach ($operations as $reference => $operation) {
        echo "{$reference}: {$operation->normalized->method} {$operation->normalized->path}" . PHP_EOL;
    }
} catch (\Throwable $e) {
    echo 'Source resolution failed: ' . $e->getMessage() . PHP_EOL;
}
```

## Next Steps

- [Usage](./usage) — `FetchPolicy`, `knownOperations()`, `inspectSources()`, and custom fetchers/normalizers.
- [Operation Resolution](./operation-resolution) — inspecting `ResolvedOperationCollection` and `ResolvedOperation`.
- [HTTP Client Setup](./http-client-setup) — configuring Guzzle, custom PSR-18 clients, and local `file://` fixtures.
