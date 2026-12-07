<!-- Canonical URL: https://php-arazzo.github.io/packages/sources/http-client-setup -->
<!-- Diátaxis mode: how-to -->

# HTTP Client Setup

Wire any PSR-18 HTTP client, run completely offline against local fixtures, or register custom URI scheme fetchers in `php-arazzo/arazzo-sources`.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-sources` installed.
- A PSR-18 `Psr\Http\Client\ClientInterface` and PSR-17 `Psr\Http\Message\RequestFactoryInterface` (Guzzle 7/8 works out of the box).

## 1. Wire Guzzle (or Any PSR-18 Client)

1. Configure your PSR-18 client with timeouts and default headers.
2. Attach the client and PSR-17 request factory via `withHttpClient()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Sources\Policy\FetchPolicy;
use Alama\Arazzo\Sources\Sources;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\HttpFactory;

try {
    $httpClient = new Client([
        'timeout' => 10.0,
        'headers' => [
            'Accept' => 'application/yaml, application/json',
        ],
    ]);

    $sources = Sources::make()
        ->withHttpClient($httpClient, new HttpFactory())
        ->withPolicy(FetchPolicy::default()->withTimeout(10.0));

    $rawSpec = $sources->fetch('https://petstore3.swagger.io/api/v3/openapi.json');
    echo 'Downloaded ' . strlen($rawSpec) . ' bytes.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'HTTP fetch failed: ' . $e->getMessage() . PHP_EOL;
}
```

_Verified live terminal demo: Live execution of fetching an OpenAPI spec through a PSR-18 MockHandler client._
## 2. Run Offline Against Local Fixtures (`file://`)

1. Restrict `FetchPolicy` to `['file']` so outbound network requests fail immediately.
2. Pass `$basePath` to resolve relative paths deterministically in CI and unit tests:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Sources\Policy\FetchPolicy;
use Alama\Arazzo\Sources\Sources;

try {
    $sources = Sources::make()->withPolicy(
        FetchPolicy::default()->withAllowedSchemes(['file'])
    );

    $specContent = $sources->fetch('./openapi.yaml', __DIR__);
    echo 'Loaded local spec (' . strlen($specContent) . ' bytes).' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Failed to read local spec: ' . $e->getMessage() . PHP_EOL;
}
```

## 3. Register a Custom Scheme Fetcher (`s3://`, `git://`)

1. Implement `Alama\Arazzo\Contracts\Interfaces\SourceFetcherInterface`.
2. Register the scheme with `$sources->withFetcher('s3', $myFetcher)`.
3. Allow `'s3'` in `FetchPolicy::default()->withAllowedSchemes(['https', 'file', 's3'])`.

## Verification

1. Attach a PSR-18 mock client returning an OpenAPI YAML string and assert `$sources->fetch()` returns the exact body bytes.
2. Enable `withAllowedSchemes(['file'])`, request an `https://` URL, and assert `SourceFetchException` fires.

---
Canonical page: https://php-arazzo.github.io/packages/sources/http-client-setup
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
