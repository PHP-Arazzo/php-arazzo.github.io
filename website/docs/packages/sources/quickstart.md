---
title: Quickstart
sidebar_label: Quickstart
---

Fetch and normalize an OpenAPI spec:

```php
<?php

require __DIR__ . '/vendor/autoload.php';

use PhpArazzo\Sources\OpenApiSource;

try {
    $source = new OpenApiSource(new \GuzzleHttp\Client());
    $document = $source->fetch('https://example.com/openapi.json');
    echo "Operations: " . count($document->getPaths()) . "\n";
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```

Wrap fetch calls in `try/catch` — network errors, invalid specs, and missing extensions all throw.
