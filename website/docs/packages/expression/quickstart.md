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

[▶ Try in playground](/next/packages/document/playground?code=%3C%3Fphp%0Arequire%20__DIR__%20.%20%22%5C%2Fvendor%5C%2Fautoload.php%22%3B%0A%0Ause%20PhpArazzo%5CExpression%5CEvaluator%3B%0A%0A%24response%20%3D%20%5B%22body%22%20%3D%3E%20%5B%22id%22%20%3D%3E%20123%2C%20%22name%22%20%3D%3E%20%22alice%22%5D%5D%3B%0A%0Atry%20%7B%0A%20%20%20%20%24evaluator%20%3D%20new%20Evaluator%28%29%3B%0A%20%20%20%20%24value%20%3D%20%24evaluator-%3Eevaluate%28%22%24response.body%23%5C%2Fid%22%2C%20%5B%22response%22%20%3D%3E%20%24response%5D%29%3B%0A%20%20%20%20echo%20%24value%3B%20%2F%2F%20123%0A%7D%20catch%20%28%5CThrowable%20%24e%29%20%7B%0A%20%20%20%20echo%20%22Error%3A%20%22%20.%20%24e-%3EgetMessage%28%29%20.%20%22%5Cn%22%3B%0A%7D)
