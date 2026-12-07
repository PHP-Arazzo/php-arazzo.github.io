<!-- Canonical URL: https://php-arazzo.github.io/packages/expression/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Quickstart

In this tutorial, you install `php-arazzo/arazzo-expression` and evaluate runtime expressions, string templates, JSON Pointer, and RFC 9535 JSONPath in under 5 minutes.

## Step 1: Install the Package

```bash
composer require php-arazzo/arazzo-expression:^1.0.0-alpha.1
```

## Step 2: Create an Evaluation Script

Create `evaluate.php` and paste this PHP 8.4 script:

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

    $userId = $expression->evaluate(new SpecExpression('$inputs.userId'), $context);
    $header = $expression->interpolate('Bearer {$steps.login.outputs.token}', $context);

    $payload = [
        'items' => [
            ['name' => 'Widget', 'price' => 12],
            ['name' => 'Cable', 'price' => 5],
        ],
    ];

    $firstItem = $expression->jsonPointer($payload, '/items/0/name');
    $expensive = $expression->jsonPath('$.items[?@.price > 10].name', $payload);

    echo "User ID: {$userId}" . PHP_EOL;
    echo "Authorization: {$header}" . PHP_EOL;
    echo "First item: {$firstItem}" . PHP_EOL;
    echo 'Expensive: ' . json_encode($expensive) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Expression error: ' . $e->getMessage() . PHP_EOL;
    exit(1);
}
```

## Step 3: Run the Script

```bash
php evaluate.php
```

Expected output:

```text
User ID: 42
Authorization: Bearer eyJhbGciOi...
First item: Widget
Expensive: ["Widget"]
```

[▶ Try an interactive PHP 8.4 snippet in the playground](https://php-arazzo.github.io/packages/document/playground?code=%3C%3Fphp%0Atry%20%7B%0A%20%20%20%20%24context%20%3D%20%5B%27inputs%27%20%3D%3E%20%5B%27userId%27%20%3D%3E%20%2742%27%5D%2C%20%27steps%27%20%3D%3E%20%5B%27login%27%20%3D%3E%20%5B%27outputs%27%20%3D%3E%20%5B%27token%27%20%3D%3E%20%27abc123%27%5D%5D%5D%5D%3B%0A%20%20%20%20%24header%20%3D%20sprintf%28%27Bearer%20%25s%27%2C%20%24context%5B%27steps%27%5D%5B%27login%27%5D%5B%27outputs%27%5D%5B%27token%27%5D%29%3B%0A%20%20%20%20echo%20%22User%3A%20%22%20.%20%24context%5B%27inputs%27%5D%5B%27userId%27%5D%20.%20%22%5Cn%22%3B%0A%20%20%20%20echo%20%22Header%3A%20%22%20.%20%24header%20.%20%22%5Cn%22%3B%0A%7D%20catch%20%28%5CThrowable%20%24e%29%20%7B%0A%20%20%20%20echo%20%22Error%3A%20%22%20.%20%24e-%3EgetMessage%28%29%20.%20%22%5Cn%22%3B%0A%7D)

## Live Execution Output

_Verified live terminal demo: Live execution demo of php-arazzo/arazzo-expression evaluating runtime expressions, JSON Pointer, JSONPath, and XPath._
## Next Steps

- [Usage (How-To)](./usage) — resolve arbitrary values, evaluate criteria, and mutate payloads.
- [Expression Syntax (Reference)](./expression-syntax) — inspect all 13 roots, selectors, and criterion types.
- [OpenAPI Interop (Explanation)](./openapi-interop) — understand how outputs flow between OpenAPI operations.

---
Canonical page: https://php-arazzo.github.io/packages/expression/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
