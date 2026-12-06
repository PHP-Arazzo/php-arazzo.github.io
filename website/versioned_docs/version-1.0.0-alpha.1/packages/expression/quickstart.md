---
title: Quickstart
description: Evaluate Arazzo runtime expressions, templates, JSON Pointer, and JSONPath in PHP 8.4
---

# Quickstart

Create an expression engine with `Alama\Arazzo\Expression\Expression::make()` and evaluate expressions against a `WorkflowContext` and `EvaluationContext`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\Spec\Expression as SpecExpression;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();

    $workflowContext = new WorkflowContext(
        definitionId: 'user-flow',
        inputs: ['userId' => '42', 'role' => 'admin'],
        steps: [
            'login' => [
                'outputs' => ['token' => 'eyJhbGciOi...'],
            ],
        ],
    );

    $context = new EvaluationContext($workflowContext);

    // 1. Evaluate a runtime expression
    $userId = $expression->evaluate(new SpecExpression('$inputs.userId'), $context);
    echo "User ID: {$userId}" . PHP_EOL;

    // 2. Interpolate embedded expressions inside a template string
    $header = $expression->interpolate('Bearer {$steps.login.outputs.token}', $context);
    echo "Authorization: {$header}" . PHP_EOL;

    // 3. Evaluate JSON Pointer and RFC 9535 JSONPath selectors directly
    $payload = [
        'items' => [
            ['name' => 'Widget', 'price' => 12],
            ['name' => 'Cable', 'price' => 5],
        ],
    ];

    $firstItem = $expression->jsonPointer($payload, '/items/0/name');
    $expensive = $expression->jsonPath('$.items[?@.price > 10].name', $payload);

    echo "First item: {$firstItem}" . PHP_EOL;
    echo 'Expensive: ' . json_encode($expensive) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Expression error: ' . $e->getMessage() . PHP_EOL;
}
```

[▶ Try an interactive PHP 8.4 snippet in the playground](/packages/document/playground?code=%3C%3Fphp%0Atry%20%7B%0A%20%20%20%20%24context%20%3D%20%5B%27inputs%27%20%3D%3E%20%5B%27userId%27%20%3D%3E%20%2742%27%5D%2C%20%27steps%27%20%3D%3E%20%5B%27login%27%20%3D%3E%20%5B%27outputs%27%20%3D%3E%20%5B%27token%27%20%3D%3E%20%27abc123%27%5D%5D%5D%5D%3B%0A%20%20%20%20%24header%20%3D%20sprintf%28%27Bearer%20%25s%27%2C%20%24context%5B%27steps%27%5D%5B%27login%27%5D%5B%27outputs%27%5D%5B%27token%27%5D%29%3B%0A%20%20%20%20echo%20%22User%3A%20%22%20.%20%24context%5B%27inputs%27%5D%5B%27userId%27%5D%20.%20%22%5Cn%22%3B%0A%20%20%20%20echo%20%22Header%3A%20%22%20.%20%24header%20.%20%22%5Cn%22%3B%0A%7D%20catch%20%28%5CThrowable%20%24e%29%20%7B%0A%20%20%20%20echo%20%22Error%3A%20%22%20.%20%24e-%3EgetMessage%28%29%20.%20%22%5Cn%22%3B%0A%7D)

## Live Execution Output

![Live execution demo of php-arazzo/arazzo-expression evaluating runtime expressions, JSON Pointer, JSONPath, and XPath](/img/demos/expression-evaluate.gif)

## Next Steps

- [Usage](./usage) — `resolveValue()`, `evaluateCriteria()`, `replacePayload()`, parsing helpers, and custom plugins.
- [Expression Syntax](./expression-syntax) — every supported Arazzo root and selector type.
- [OpenAPI Interop](./openapi-interop) — wiring step outputs into subsequent API requests.
