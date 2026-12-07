<!-- Canonical URL: https://php-arazzo.github.io/packages/expression/expression-syntax -->
<!-- Diátaxis mode: reference -->

# Expression Syntax

`php-arazzo/arazzo-expression` implements the full Arazzo 1.0–1.2 runtime expression grammar alongside [OpenAPI 3.1 Runtime Expressions](https://spec.openapis.org/oas/v3.1.0#runtime-expressions).

## Runtime Expression Roots

| Root | Scope | Example |
|---|---|---|
| `$inputs` | Current workflow input parameters | `$inputs.username` |
| `$outputs` | Current workflow outputs | `$outputs.userEmail` |
| `$steps` | Outputs or responses of upstream steps | `$steps.login.outputs.token` |
| `$workflows` | Inputs and outputs of dependent or nested workflows | `$workflows.authFlow.outputs.token` |
| `$sourceDescriptions` | Properties from declared `sourceDescriptions` | `$sourceDescriptions.petstore.url` |
| `$components` | Reusable component references | `$components.parameters.pageLimit` |
| `$request` | Current step outbound request (`header`, `query`, `path`, `body`) | `$request.header.X-Trace-Id` |
| `$response` | Current step inbound response (`header`, `body`) | `$response.body#/data/id` |
| `$statusCode` | HTTP status code of the current response | `$statusCode == 200` |
| `$method` | HTTP method of the current request | `$method` |
| `$url` | Full URL of the current request | `$url` |
| `$message` | AsyncAPI received message (valid only in `receive` steps) | `$message.payload#/eventId` |
| `$self` | Document identity URI (Arazzo `1.1.0+`) | `$self` |

## Live Execution Output

_Verified live terminal demo: Live execution of static expression parsing, embedded expression extraction, and Arazzo version rules._
## Embedded Expressions in Strings

Wrap expressions in curly braces inside string templates:

```text
Bearer {$steps.login.outputs.token}
https://api.example.com/users/{$inputs.userId}
```

| Spec Version | `{$...}` | `${...}` |
|---|---|---|
| `1.0.x` | Evaluated as embedded expression | Evaluated as legacy embedded expression |
| `1.1.x`, `1.2.x` | Evaluated as embedded expression | Treated as literal text |

## Selectors (`Spec::ExpressionType`)

Enum: `Alama\Arazzo\Contracts\Spec\Enum\ExpressionType`.

| Selector Type | Enum Case | Supported Versions | Example |
|---|---|---|---|
| JSON Pointer (RFC 6901) | `ExpressionType::JsonPointer` | — | `/items/0/name` or `$response.body#/items/0/name` |
| JSONPath (RFC 9535) | `ExpressionType::JsonPath` | `rfc9535` | `$.items[?@.price > 10].name` |
| XPath | `ExpressionType::XPath` | `xpath-10` (default), `xpath-31` | `//order/item[@active="true"]/title` |

## Criteria (`Spec::CriterionType`)

Enum: `Alama\Arazzo\Contracts\Spec\Enum\CriterionType`.

| Type | Enum Case | Purpose | Example |
|---|---|---|---|
| `simple` | `CriterionType::Simple` | Boolean comparisons on runtime expressions (default) | `$statusCode == 200` |
| `regex` | `CriterionType::Regex` | Regular expression match against `context` | `context: $response.body#/email`, `condition: "^.+@example\\.com$"` |
| `jsonpath` | `CriterionType::JsonPath` | RFC 9535 JSONPath assertion against `context` | `context: $response.body`, `condition: $.items[0].id` |
| `xpath` | `CriterionType::XPath` | XPath 1.0 or 3.1 assertion against XML `context` | `context: $response.body`, `condition: //Status[.="OK"]` |

## `InterpolationPolicy` Reference

`Alama\Arazzo\Contracts\Policy\InterpolationPolicy` governs how template interpolation handles missing or non-scalar values when configuring `Expression`.

## Live Criteria Evaluation

_Verified live terminal demo: Live execution demo evaluating simple, regex, and jsonpath successCriteria._

---
Canonical page: https://php-arazzo.github.io/packages/expression/expression-syntax
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
