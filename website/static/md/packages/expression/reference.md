<!-- Canonical URL: https://php-arazzo.github.io/packages/expression/reference -->
<!-- Diátaxis mode: reference -->

# Expression Reference

`php-arazzo/arazzo-expression` evaluates Arazzo 1.0–1.2 runtime expressions, string templates, JSON Pointer, JSONPath (RFC 9535), XPath, and step `successCriteria`.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-expression` |
| PSR-4 namespace | `Alama\Arazzo\Expression\` |
| PHP requirement | `^8.4` |
| Entry point | `Expression::make()` |

## `Expression` Facade

Class: `Alama\Arazzo\Expression\Expression`.

`Expression::make()` returns an immutable facade. Every method returns a new value without mutating the instance.

| Method | Parameter | Return Type | Behavior |
|---|---|---|---|
| `make()` | — | `Expression` | Creates a new expression evaluator with default plugins. |
| `evaluate(SpecExpression $expression, EvaluationContext $context)` | Arazzo spec expression + evaluation context | `mixed` | Evaluates a runtime expression against inputs, outputs, steps, and sources. |
| `resolveValue(mixed $value, EvaluationContext $context)` | Literal, embedded template, or runtime expression string | `mixed` | Resolves a mixed value (literal, `{$...}` template, or bare expression) through one method. |
| `interpolate(string $template, EvaluationContext $context)` | String with `{$...}` embedded expressions | `string` | Replaces every `{$expression}` segment with its evaluated value. |
| `jsonPointer(mixed $payload, string $pointer)` | Structured payload + RFC 6901 JSON Pointer | `mixed` | Resolves a JSON Pointer against a payload. |
| `jsonPath(string $expression, mixed $payload)` | RFC 9535 JSONPath + payload | `mixed` | Evaluates a JSONPath expression against a payload. |
| `xpath(string $expression, string $xml, string $version)` | XPath expression + XML document + version | `mixed` | Evaluates XPath 1.0 or 3.1 against an XML document. |
| `test(string $expression)` | Runtime expression string | `bool` | Returns `true` if the expression is syntactically valid. |
| `parseExpression(string $expression)` | Runtime expression string | `?\Throwable` | Returns a syntax error if invalid, `null` otherwise. |
| `extract(string $template)` | String with embedded expressions | `array` | Extracts every `{$...}` expression segment from a template. |
| `parseEmbedded(string $template, SpecVersion $version)` | Template + spec version | `array` | Parses embedded segments per Arazzo version rules. |
| `expressionReferences(string $expression)` | Runtime expression string | `?ExpressionReference` | Returns the parsed expression reference (root + selector), or `null`. |
| `evaluateCriteria(array $criteria, EvaluationContext $context)` | `Criterion[]` + context | `CriteriaResult` | Evaluates a step's `successCriteria` and returns pass/fail results. |
| `replacePayload(array $payload, array $replacements, EvaluationContext $context)` | Base payload + `PayloadReplacement[]` | `array` | Applies request-body replacements (pointers or selectors) to a payload. |
| `supportedSelectorVersions(ExpressionType $type)` | Selector type enum | `array` | Returns supported selector versions (for example `xpath-10`, `xpath-31`, `rfc9535`). |

## Contracts & Interfaces

| Interface | Namespace | Purpose |
|---|---|---|
| `ExpressionInterface` | `Alama\Arazzo\Contracts\Interfaces` | Public contract every expression evaluator implements. |
| `ExpressionEvaluatorPluginInterface` | `Alama\Arazzo\Contracts\Interfaces` | Plugin interface for custom expression evaluators. |
| `SelectorPluginInterface` | `Alama\Arazzo\Contracts\Interfaces` | Plugin interface for custom selectors. |
| `Expression` (spec) | `Alama\Arazzo\Contracts\Spec` | Arazzo spec expression object (`SpecExpression`). |
| `Selector` | `Alama\Arazzo\Contracts\Spec` | Arazzo spec selector object. |
| `Criterion` | `Alama\Arazzo\Contracts\Spec` | Step `successCriterion` object. |
| `PayloadReplacement` | `Alama\Arazzo\Contracts\Spec` | Request-body replacement (pointer or selector target). |
| `EvaluationContext` | `Alama\Arazzo\Contracts\Data` | Evaluation context wrapping `WorkflowContext`. |
| `ExpressionReference` | `Alama\Arazzo\Contracts\Data` | Parsed expression reference (root + selector tail). |

## Enums

| Enum | Namespace | Cases |
|---|---|---|
| `ExpressionType` | `Alama\Arazzo\Contracts\Spec\Enum` | `JsonPointer`, `JsonPath`, `XPath` |
| `CriterionType` | `Alama\Arazzo\Contracts\Spec\Enum` | `Simple`, `Regex`, `JsonPath`, `XPath` |

## Exceptions

| Exception | Namespace | When thrown |
|---|---|---|
| `ExpressionSyntaxException` | `Alama\Arazzo\Contracts\Exceptions` | Invalid runtime expression syntax. |
| `SelectorEvaluationException` | `Alama\Arazzo\Contracts\Exceptions` | Selector (JSONPath/XPath/JSON Pointer) evaluation failure. |

## Live Execution Output

_Verified live terminal demo: Live execution of static expression parsing, embedded expression extraction, and criteria evaluation._

---
Canonical page: https://php-arazzo.github.io/packages/expression/reference
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
