<!-- Canonical URL: https://php-arazzo.github.io/packages/expression/usage -->
<!-- Diátaxis mode: how-to -->

# Usage

Use these recipes to evaluate runtime expressions, inspect syntax statically, run selectors, assert `successCriteria`, and mutate request payloads.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-expression` installed.
- A populated `WorkflowContext` and `EvaluationContext`.

## 1. Resolve Mixed Values with `resolveValue()`

`resolveValue()` evaluates `SpecExpression`, `Selector`, embedded templates (`{$...}`), bare runtime expression strings, and literal values through one method.

1. Construct an `EvaluationContext` wrapping a `WorkflowContext`.
2. Pass each value to `$expression->resolveValue()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();
    $context = new EvaluationContext(
        new WorkflowContext(
            definitionId: 'order-flow',
            inputs: ['orderId' => 'ord_99', 'currency' => 'USD'],
        ),
    );

    $id = $expression->resolveValue('$inputs.orderId', $context);
    $url = $expression->resolveValue('https://api.example.com/orders/{$inputs.orderId}', $context);
    $literal = $expression->resolveValue('static-value', $context);

    echo "{$id} | {$url} | {$literal}" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## 2. Parse and Inspect Expressions Statically

Inspect expression validity and extract embedded segments without executing any HTTP steps.

1. Call `test()` and `parseExpression()` for syntax analysis.
2. Call `extract()`, `parseEmbedded()`, and `expressionReferences()` to inspect template dependencies:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Spec\Enum\SpecVersion;
use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();

    $isValid = $expression->test('$steps.login.outputs.token');
    $syntaxError = $expression->parseExpression('$invalidRoot.foo');
    $embedded = $expression->extract('Hello {$inputs.name}, token={$steps.login.outputs.token}');
    $segments = $expression->parseEmbedded('Bearer {$steps.login.outputs.token}', SpecVersion::V1_1);
    $ref = $expression->expressionReferences('$steps.login.outputs.token');

    echo 'Valid: ' . ($isValid ? 'yes' : 'no') . PHP_EOL;
    echo 'Syntax error: ' . ($syntaxError?->getMessage() ?? 'none') . PHP_EOL;
    echo 'Extracted: ' . json_encode($embedded) . PHP_EOL;
    echo 'Segments: ' . count($segments) . ', Reference: ' . ($ref !== null ? 'parsed' : 'null') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

_Verified live terminal demo: Live execution of static parsing, embedded expression extraction, and Arazzo 1.0 vs 1.1 segment handling._
## 3. Run JSON Pointer, JSONPath, and XPath Selectors

1. Call `jsonPointer()`, `jsonPath()`, or `xpath()` directly on structured payloads or XML strings.
2. Inspect supported versions with `supportedSelectorVersions()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Spec\Enum\ExpressionType;
use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();

    $city = $expression->jsonPointer(['user' => ['city' => 'Cairo']], '/user/city');
    $names = $expression->jsonPath('$.users[*].name', [
        'users' => [['name' => 'Ada'], ['name' => 'Grace']],
    ]);

    $xml = '<order><item id="1">Book</item></order>';
    $title = $expression->xpath('//item[@id="1"]/text()', $xml, 'xpath-10');
    $xpathVersions = $expression->supportedSelectorVersions(ExpressionType::XPath);

    echo "{$city} | " . json_encode($names) . " | {$title} | " . implode(',', $xpathVersions) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Selector error: ' . $e->getMessage() . PHP_EOL;
}
```

_Verified live terminal demo: Live execution of RFC 9535 JSONPath, JSON Pointer, and namespaced XPath selectors._
## 4. Evaluate Step `successCriteria` and Patch Payloads

1. Pass a step's `$step->io->successCriteria` list and an `EvaluationContext` to `evaluateCriteria()`.
2. Apply `requestBody.replacements` to a base payload with `replacePayload()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Data\EvaluationContext;
use Alama\Arazzo\Contracts\Spec\Criterion;
use Alama\Arazzo\Contracts\Spec\Enum\CriterionType;
use Alama\Arazzo\Contracts\Spec\Expression as SpecExpression;
use Alama\Arazzo\Contracts\Spec\PayloadReplacement;
use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();
    $workflowContext = new WorkflowContext(
        definitionId: 'checkout',
        inputs: ['coupon' => 'SAVE20'],
        steps: [
            'auth' => ['outputs' => ['userId' => 'u_7']],
            'createOrder' => [
                'statusCode' => 200,
                'response' => ['body' => ['status' => 'ok', 'items' => [['id' => 10]]]],
            ],
        ],
    );
    $context = new EvaluationContext($workflowContext, 'createOrder');

    $results = $expression->evaluateCriteria([
        new Criterion('$statusCode == 200', CriterionType::Simple),
        new Criterion('$.items[0].id', CriterionType::JsonPath, '$response.body'),
    ], $context);

    echo 'All criteria passed: ' . ($results->allPassed() ? 'yes' : 'no') . PHP_EOL;

    $patched = $expression->replacePayload(
        ['user' => ['id' => 'placeholder'], 'coupon' => null],
        [
            new PayloadReplacement('/user/id', new SpecExpression('$steps.auth.outputs.userId')),
            new PayloadReplacement('/coupon', new SpecExpression('$inputs.coupon')),
        ],
        $context,
    );

    echo json_encode($patched) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

_Verified live terminal demo: Live execution of simple, regex, and JSONPath success criteria evaluation._
_Verified live terminal demo: Live execution of `replacePayload()` mutating a request body with step output and input references._
## Verification

1. Run your evaluation script and assert `$results->allPassed() === true`.
2. Change `$statusCode` to `500` in `EvaluationContext` and assert `$results->allPassed() === false`.
3. Inspect `$patched['user']['id']` and assert it equals `'u_7'`.

---
Canonical page: https://php-arazzo.github.io/packages/expression/usage
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
