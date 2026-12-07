<!-- Canonical URL: https://php-arazzo.github.io/packages/sources/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Quickstart

In this tutorial, you install `php-arazzo/arazzo-sources`, resolve an OpenAPI 3.1 source description, and print every normalized operation in under 5 minutes.

## Step 1: Install the Package

```bash
composer require php-arazzo/arazzo-sources:^1.0.0-alpha.1
```

## Step 2: Create a Source Resolution Script

Create `resolve.php` next to `petstore-openapi.yaml` and `workflow.arazzo.yaml`:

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

    $source = new SourceDescription(
        name: 'petstore',
        url: __DIR__ . '/petstore-openapi.yaml',
        type: SourceType::Openapi,
    );

    $sourceDocument = $sources->resolve($source);
    echo "Resolved {$sourceDocument->name} ({$sourceDocument->canonicalUri})" . PHP_EOL;

    $arazzoDoc = Document::make()->load(__DIR__ . '/workflow.arazzo.yaml');
    $operations = $sources->normalizeSources($arazzoDoc, __DIR__);

    foreach ($operations as $reference => $operation) {
        echo "{$reference}: {$operation->normalized->method} {$operation->normalized->path}" . PHP_EOL;
    }
} catch (\Throwable $e) {
    echo 'Source resolution failed: ' . $e->getMessage() . PHP_EOL;
    exit(1);
}
```

## Step 3: Run the Script

```bash
php resolve.php
```

## Live Execution Output

_Verified live terminal demo: Live execution of resolving a SourceDescription and normalizing all sourceDescriptions into operation references._
## Next Steps

- [Usage (How-To)](./usage) — configure `FetchPolicy`, index `KnownOperations`, and inspect source health.
- [Supported Formats (Reference)](./supported-formats) — inspect supported specs, normalizer classes, and `FetchPolicy` defaults.
- [HTTP Client Setup (How-To)](./http-client-setup) — wire PSR-18 clients, offline `file://` mode, and custom fetchers.

---
Canonical page: https://php-arazzo.github.io/packages/sources/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
