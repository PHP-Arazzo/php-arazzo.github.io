---
title: Usage
sidebar_label: Usage
---

## Fetch a spec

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
