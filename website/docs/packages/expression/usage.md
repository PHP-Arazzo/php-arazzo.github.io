---
title: Usage
sidebar_label: Usage
---

## Evaluate an expression

```php
<?php

use PhpArazzo\Expression\Evaluator;

$evaluator = new Evaluator();

try {
    $result = $evaluator->evaluate(
        '$response.body#/items/0/name',
        ['response' => $response]
    );
    echo $result;
} catch (\Throwable $e) {
    // expression syntax error, unresolved reference, or type mismatch
    error_log($e->getMessage());
}
```

### Supported syntax

- JSON Pointer: `#/foo/bar`
- JSONPath: `$.store.book[*].title`
- XPath: `/bookstore/book[1]/title`
- Arazzo runtime expressions: `$response.body#/…`, `$request.body#/…`

### Provide context variables

```php
<?php

try {
    $result = $evaluator->evaluate(
        '$request.body#/username',
        [
            'request' => ['body' => ['username' => 'alice']],
            'response' => $response,
        ]
    );
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```
