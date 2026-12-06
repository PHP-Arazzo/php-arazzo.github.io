---
title: HTTP client setup
sidebar_label: HTTP client setup
---

## With Guzzle (default)

```php
<?php

use GuzzleHttp\Client;
use PhpArazzo\Sources\OpenApiSource;

$source = new OpenApiSource(new Client([
    'timeout' => 10.0,
    'verify'  => false, // only for testing
]));
```

## With any PSR-18 client

```php
<?php

use PhpArazzo\Sources\OpenApiSource;

$source = new OpenApiSource($myPsr18Client);
```

## With a mock client (tests)

```php
<?php

try {
    $source = new OpenApiSource($mockClient);
    $spec = $source->fetch('file:///tmp/spec.json');
} catch (\Throwable $e) {
    // handle mock failure
}
```
