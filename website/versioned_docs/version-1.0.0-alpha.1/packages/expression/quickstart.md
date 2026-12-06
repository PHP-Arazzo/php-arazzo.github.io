---
title: Quickstart
sidebar_label: Quickstart
---

Evaluate a runtime expression against a response:

```php
<?php

require __DIR__ . '/vendor/autoload.php';

use PhpArazzo\Expression\Evaluator;

$response = ['body' => ['id' => 123, 'name' => 'alice']];

try {
    $evaluator = new Evaluator();
    $value = $evaluator->evaluate('$response.body#/id', ['response' => $response]);
    echo $value; // 123
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```

Always wrap evaluation in `try/catch` — invalid expressions or missing paths throw.
