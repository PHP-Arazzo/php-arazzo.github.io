---
title: Usage
description: Full API guide for Alama\Arazzo\Expression\Expression — evaluation, selectors, criteria, parsing, and plugins
---

# Usage

`Alama\Arazzo\Expression\Expression` (`Alama\Arazzo\Contracts\Interfaces\ExpressionInterface`) is the single entry point for expression parsing, evaluation, interpolation, selectors, and criteria.

## Resolving Arbitrary Values (`resolveValue`)

`resolveValue()` handles `SpecExpression`, `Selector`, embedded templates (`{$...}`), bare runtime expression strings (`$inputs.id`), and literal passthrough values automatically:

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

## Parsing & Static Inspection

Check expression syntax, extract embedded expressions, or inspect referenced roots without running a workflow:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Spec\Enum\SpecVersion;
use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();

    // Check validity
    $isValid = $expression->test('$steps.login.outputs.token'); // true
    $syntaxError = $expression->parseExpression('$invalidRoot.foo'); // ?ExpressionSyntaxException

    // Extract expressions embedded in a template
    $embedded = $expression->extract('Hello {$inputs.name}, token={$steps.login.outputs.token}');

    // Parse embedded segments with Arazzo version rules (1.0 vs 1.1+ legacy ${...} handling)
    $segments = $expression->parseEmbedded('Bearer {$steps.login.outputs.token}', SpecVersion::V1_1);

    // Inspect parsed root/path references
    $ref = $expression->expressionReferences('$steps.login.outputs.token');

    echo 'Valid: ' . ($isValid ? 'yes' : 'no') . PHP_EOL;
    echo 'Syntax error: ' . ($syntaxError?->getMessage() ?? 'none') . PHP_EOL;
    echo 'Extracted: ' . json_encode($embedded) . PHP_EOL;
    echo 'Segments: ' . count($segments) . ', Reference: ' . ($ref !== null ? 'parsed' : 'null') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

![Live execution of static parsing, embedded expression extraction, and Arazzo 1.0 vs 1.1 segment handling](/img/demos/expression-parse-inspect.gif)

## Selectors (`jsonPointer`, `jsonPath`, `xpath`, `evaluateSelector`)

Evaluate raw selectors or `Alama\Arazzo\Contracts\Spec\Selector` objects:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Spec\Enum\ExpressionType;
use Alama\Arazzo\Expression\Expression;

try {
    $expression = Expression::make();

    // JSON Pointer (RFC 6901)
    $city = $expression->jsonPointer(['user' => ['city' => 'Cairo']], '/user/city');

    // JSONPath (RFC 9535)
    $names = $expression->jsonPath('$.users[*].name', [
        'users' => [['name' => 'Ada'], ['name' => 'Grace']],
    ]);

    // XPath (xpath-10 or xpath-31)
    $xml = '<order><item id="1">Book</item></order>';
    $title = $expression->xpath('//item[@id="1"]/text()', $xml, 'xpath-10');

    // Supported versions per selector type
    $xpathVersions = $expression->supportedSelectorVersions(ExpressionType::XPath);

    echo "{$city} | " . json_encode($names) . " | {$title} | " . implode(',', $xpathVersions) . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

![Live execution of RFC 9535 JSONPath, JSON Pointer, and namespaced XPath selectors](/img/demos/expression-selectors.gif)

## Evaluating Success Criteria

Use `evaluateCriteria()` or `evaluateSuccessCriteria()` against a parsed `Step` and `WorkflowContext`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\State\WorkflowContext;
use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Expression\Expression;

try {
    $document = Document::make()->loadFromYaml(<<<'YAML'
arazzo: 1.0.0
info:
  title: Criteria Demo
  version: 1.0.0
sourceDescriptions:
  - name: api
    url: https://api.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: check
    steps:
      - stepId: ping
        operationId: api.ping
        successCriteria:
          - condition: $statusCode == 200
YAML);

    $step = $document->workflows->firstWorkflow()->steps->firstStep();
    $context = new WorkflowContext(
        definitionId: 'criteria-demo',
        steps: [
            'ping' => [
                'statusCode' => 200,
                'response' => ['statusCode' => 200, 'body' => ['ok' => true]],
            ],
        ],
    );

    $expression = Expression::make();
    $results = $expression->evaluateCriteria($step->io->successCriteria, $step, $context, $document);

    echo 'Criteria met: ' . ($results->criteriaMet() ? 'yes' : 'no') . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

![Live execution of simple, regex, and JSONPath success criteria evaluation](/img/demos/expression-criteria.gif)

## Extending with Custom Plugins

Register custom selector, expression, or criterion plugins immutably:

- `$expression->withSelectorPlugin($plugin, ExpressionType::JsonPath)`
- `$expression->withExpressionPlugin($plugin)`
- `$expression->withCriterionPlugin($plugin)`

## Live Execution Output

![Live execution of `replacePayload()` mutating a request body with step output and input references](/img/demos/expression-replace-payload.gif)
