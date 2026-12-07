---
title: HTTP Client Setup
description: Configuring PSR-18 HTTP clients, PSR-17 factories, custom fetchers, and local file fixtures for arazzo-sources
---

# HTTP Client Setup

`php-arazzo/arazzo-sources` accepts any **PSR-18** `Psr\Http\Client\ClientInterface` and **PSR-17** `Psr\Http\Message\RequestFactoryInterface` via `Sources::withHttpClient()`.

## Live Execution Output

![Live execution of fetching an OpenAPI spec through a PSR-18 MockHandler client](/img/demos/sources-http-client.gif)

## Using Guzzle (Included with `arazzo-sources`)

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

## Using Any PSR-18 Client (Symfony HTTP Client, Buzz, etc.)

Pass any PSR-18 client and PSR-17 request factory into `withHttpClient()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Sources\Sources;
use Psr\Http\Client\ClientInterface;
use Psr\Http\Message\RequestFactoryInterface;

function buildSources(ClientInterface $client, RequestFactoryInterface $requestFactory): Sources
{
    return Sources::make()->withHttpClient($client, $requestFactory);
}
```

## Offline & Local File Fixtures (`file://`)

`Sources` resolves local paths and `file://` URIs without making network requests. Pass `$basePath` to resolve relative paths consistently in tests and CI:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Sources\Policy\FetchPolicy;
use Alama\Arazzo\Sources\Sources;

try {
    // Restrict fetching to local files only (disables outbound HTTP/HTTPS)
    $sources = Sources::make()->withPolicy(
        FetchPolicy::default()->withAllowedSchemes(['file'])
    );

    $specContent = $sources->fetch('./openapi.yaml', __DIR__);
    echo 'Loaded local spec (' . strlen($specContent) . ' bytes).' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Failed to read local spec: ' . $e->getMessage() . PHP_EOL;
}
```

## Custom Scheme Fetchers (`withFetcher`)

To fetch specs from custom schemes (for example, `s3://`, `git://`, or an internal artifact registry), implement `Alama\Arazzo\Contracts\Interfaces\SourceFetcherInterface` and register it with `$sources->withFetcher('s3', $myFetcher)` (and include `'s3'` in `FetchPolicy::withAllowedSchemes()`).
