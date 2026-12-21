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

## Recipe 3: Evaluate a Runtime Expression Against a Context

1. Build an `EvaluationContext` from a `WorkflowContext` with inputs.
2. Evaluate a `$inputs.*` expression:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\Spec\Expression as SpecExpression;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Expression\Expression;

try {
    $context = new EvaluationContext(
        new WorkflowContext('test', ['customer' => ['name' => 'Ada']], [], [], 'wf', 'exec'),
    );
    $value = Expression::make()->evaluate(
        new SpecExpression('$inputs.customer.name'),
        $context,
    );
    echo "Eval: {$value}" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 4: Interpolate `{$...}` Inside a String

1. Build a context and call `interpolate()` to replace embedded expressions:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Expression\Expression;

try {
    $context = new EvaluationContext(
        new WorkflowContext('test', ['id' => 42], [], [], 'wf', 'exec'),
    );
    echo Expression::make()->interpolate(
        'https://api.example.test/users/{$inputs.id}',
        $context,
    ) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 5: Run a Selector (JSONPath / JSON Pointer / XPath)

1. Build a `Selector` with a type from `ExpressionType`.
2. Evaluate it against the current step's response body:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\Spec\Enum\ExpressionType;
use Alama\Arazzo\Contracts\Spec\Selector;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Expression\Expression;

try {
    $context = new EvaluationContext(
        new WorkflowContext(
            'test',
            [],
            ['fetch' => ['response' => ['body' => ['items' => [['id' => 1], ['id' => 2]]]]]],
            [],
            'wf',
            'exec',
        ),
        'fetch',
    );
    $selector = new Selector(
        context: 'fetch',
        selector: '$steps.fetch.response.body.items[?(@.id == 1)]',
        type: ExpressionType::JsonPath,
    );
    echo json_encode(Expression::make()->evaluateSelector($selector, $context)) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Selector error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 6: Parse an Expression and Project Its References

1. Call `parseExpression()` to validate syntax (returns `null` when valid).
2. Call `expressionReferences()` to list the `$inputs.` / `$steps.` refs it touches:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Spec\Expression as SpecExpression;
use Alama\Arazzo\Expression\Expression;

try {
    $syntax = Expression::make()->parseExpression('$steps.fetch.outputs.name');
    echo $syntax === null ? 'Valid expression' : 'Invalid: ' . $syntax->getMessage() . PHP_EOL;

    $references = Expression::make()->expressionReferences('$inputs.customer.name');
    echo json_encode($references) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 7: Evaluate Success Criteria

1. Load a document, take its first step, and build a context around it.
2. Call `evaluateSuccessCriteria()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\Spec\ArazzoDocument;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Expression\Expression;

try {
    $yaml = <<<'YAML'
arazzo: 1.0.0
info:
  title: Demo
  version: 1.0.0
workflows:
  - workflowId: wf
    steps:
      - stepId: s1
        operationId: api.getUser
        successCriteria:
          - condition: $statusCode == 200
YAML;

    $document = Document::make()->loadFromYaml($yaml);
    $step = $document->workflows->findWorkflow('wf')->steps->first();
    $context = new EvaluationContext(new WorkflowContext('test', [], [], [], 'wf', 'exec'), $step, $document);

    $passed = Expression::make()->evaluateSuccessCriteria($step, $context, $document);
    echo 'Criteria passed: ' . ($passed ? 'yes' : 'no') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 8: Apply Request-Body Replacements

1. Load a document, take its first step, and build a context.
2. Call `replacePayload()` with a resolver that evaluates each `{$...}` replacement:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\Spec\Expression as SpecExpression;
use Alama\Arazzo\Contracts\Spec\PayloadReplacement;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Expression\Expression;

try {
    $yaml = <<<'YAML'
arazzo: 1.0.0
info:
  title: Demo
  version: 1.0.0
workflows:
  - workflowId: wf
    steps:
      - stepId: s1
        operationId: api.createUser
YAML;

    $document = Document::make()->loadFromYaml($yaml);
    $step = $document->workflows->findWorkflow('wf')->steps->first();

    $context = new EvaluationContext(
        new WorkflowContext('test', ['price' => 99], [], [], 'wf', 'exec'),
        $step,
    );

    $body = ['item' => ['price' => null]];
    $replaced = Expression::make()->replacePayload(
        $step,
        $body,
        static fn (PayloadReplacement $replacement): mixed =>
            Expression::make()->evaluate(new SpecExpression($replacement->value), $context),
        $context,
    );
    echo json_encode($replaced) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

_Verified live terminal demo: Live execution demo running RFC 9535 JSONPath filters, JSON Pointer, and namespaced XPath._
## Verification

1. Run Recipe 1 and assert `$activeIds` equals `['ord_1', 'ord_3']`.
2. Run Recipe 2 and assert `$available` equals `'42'`.
3. Run Recipe 3 and assert it prints `Eval: Ada`.
4. Run Recipe 4 and assert it prints `https://api.example.test/users/42`.
5. Run Recipe 5 and assert it prints an array containing `1`.
6. Run Recipe 6 and assert it prints `Valid expression` plus a references array.
7. Run Recipe 7 and assert it prints `Criteria passed: yes`.
8. Run Recipe 8 and assert it prints `{"item":{"price":99}}`.

---
Canonical page: https://php-arazzo.github.io/packages/expression/examples
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
