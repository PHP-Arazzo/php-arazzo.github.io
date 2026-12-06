---
title: Usage
sidebar_label: Usage
---

## Fetch a spec

```mermaid
flowchart TD
    A[URL / file path] --> B[OpenApiSource::fetch()]
    B --> C[HTTP GET via PSR-18 client]
    C --> D{Raw spec}
    D --> E[Parse JSON / YAML]
    E --> F[Normalize to internal model]
    F --> G[Operations + parameters + schemas]
    style F fill:#9f6,stroke:#333
    style G fill:#9f6,stroke:#333
```

```php
<?php

use PhpArazzo\Sources\OpenApiSource;
use GuzzleHttp\Client;

$source = new OpenApiSource(new Client());

try {
    $spec = $source->fetch('https://api.example.com/openapi.json');
    foreach ($spec->getOperations() as $operation) {
        echo $operation->getMethod() . ' ' . $operation->getPath() . "\n";
    }
} catch (\Throwable $e) {
    error_log('Fetch failed: ' . $e->getMessage());
}
```

## Resolve operationId / operationPath

```php
<?php

try {
    $operation = $source->resolveOperation('getUser');
    echo $operation->getPath() . "\n";
} catch (\Throwable $e) {
    echo "Operation not found: " . $e->getMessage() . "\n";
}
```

## Use a custom PSR-18 client

```php
<?php

use Psr\Http\Client\ClientInterface;

$source = new OpenApiSource($myPsr18Client);
```
