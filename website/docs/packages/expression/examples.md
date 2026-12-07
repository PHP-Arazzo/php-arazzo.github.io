---
title: Examples
description: Verified PHP 8.4 code examples for php-arazzo/arazzo-expression
---

# Examples

## Example 1: JSON Pointer & JSONPath Extraction

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();

    $catalog = [
        'store' => [
            'items' => [
                ['sku' => 'A-1', 'name' => 'Loom Thread', 'price' => 15],
                ['sku' => 'B-2', 'name' => 'Shuttle', 'price' => 8],
                ['sku' => 'C-3', 'name' => 'Frame', 'price' => 45],
            ],
        ],
    ];

    // RFC 6901 JSON Pointer
    $firstSku = $expression->jsonPointer($catalog, '/store/items/0/sku');
    echo "First SKU: {$firstSku}" . PHP_EOL;

    // RFC 9535 JSONPath filter
    $premiumNames = $expression->jsonPath('$.store.items[?@.price > 10].name', $catalog);
    echo 'Premium items: ' . implode(', ', $premiumNames) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Example 2: XPath Evaluation on XML / SOAP Payloads

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();

    $xml = <<<'XML'
<Envelope xmlns:ns="https://example.com/orders">
  <Body>
    <ns:OrderResponse>
      <ns:OrderId>ORD-778</ns:OrderId>
      <ns:Status>CONFIRMED</ns:Status>
    </ns:OrderResponse>
  </Body>
</Envelope>
XML;

    $orderId = $expression->xpath(
        '//ns:OrderResponse/ns:OrderId/text()',
        $xml,
        'xpath-10',
        ['ns' => 'https://example.com/orders'],
    );

    echo "Order ID: {$orderId}" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'XPath error: ' . $e->getMessage() . PHP_EOL;
}
```

![Live execution demo running RFC 9535 JSONPath filters, JSON Pointer, and namespaced XPath](/img/demos/expression-selectors.gif)

## Example 3: Evaluating Workflow Expressions & Catching Syntax Errors

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\Exceptions\ExpressionSyntaxException;
use Alama\Arazzo\Contracts\Spec\Expression as SpecExpression;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();
    $context = new EvaluationContext(
        new WorkflowContext(
            definitionId: 'profile-flow',
            inputs: ['tenant' => 'acme'],
            steps: [
                'auth' => [
                    'outputs' => ['token' => 'tok_live_123'],
                ],
            ],
        ),
    );

    $token = $expression->evaluate(new SpecExpression('$steps.auth.outputs.token'), $context);
    $endpoint = $expression->interpolate('https://{$inputs.tenant}.example.com/me', $context);

    echo "Endpoint: {$endpoint} (token: {$token})" . PHP_EOL;
} catch (ExpressionSyntaxException $e) {
    echo 'Invalid expression syntax: ' . $e->getMessage() . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Evaluation failed: ' . $e->getMessage() . PHP_EOL;
}
```
