<!-- Canonical URL: https://php-arazzo.github.io/packages/expression/examples -->
<!-- Diátaxis mode: how-to -->

# Examples

Use these Cookbook recipes to filter arrays with RFC 9535 JSONPath, query namespaced XML with XPath, and combine multiple `successCriteria`.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-expression` installed.

## Recipe 1: Filter Nested JSON Arrays with RFC 9535 JSONPath

1. Instantiate `Expression::make()`.
2. Run a filter selector (`[?@.status == "active"]`) against a decoded API response array:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();
    $response = [
        'orders' => [
            ['id' => 'ord_1', 'status' => 'active', 'total' => 120],
            ['id' => 'ord_2', 'status' => 'cancelled', 'total' => 45],
            ['id' => 'ord_3', 'status' => 'active', 'total' => 310],
        ],
    ];

    $activeIds = $expression->jsonPath('$.orders[?@.status == "active"].id', $response);
    $firstTotal = $expression->jsonPointer($response, '/orders/0/total');

    echo 'Active IDs: ' . json_encode($activeIds) . PHP_EOL;
    echo "First total: {$firstTotal}" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Selector error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 2: Extract Values from Namespaced XML Payloads

1. Pass an XML document and an XPath 1.0 or 3.1 query into `xpath()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();
    $xml = '<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:inv="urn:inventory"><soap:Body><inv:StockResult><inv:Available>42</inv:Available></inv:StockResult></soap:Body></soap:Envelope>';

    $available = $expression->xpath('//*[local-name()="Available"]/text()', $xml, 'xpath-10');
    echo "Available units: {$available}" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'XPath error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

_Verified live terminal demo: Live execution demo running RFC 9535 JSONPath filters, JSON Pointer, and namespaced XPath._
## Verification

1. Run Recipe 1 and assert `$activeIds` equals `['ord_1', 'ord_3']`.
2. Run Recipe 2 and assert `$available` equals `'42'`.

---
Canonical page: https://php-arazzo.github.io/packages/expression/examples
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
