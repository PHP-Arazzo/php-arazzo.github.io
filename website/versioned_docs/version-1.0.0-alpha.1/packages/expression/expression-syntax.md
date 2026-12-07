---
title: Expression Syntax
description: Supported Arazzo runtime expression roots, selector types, and criterion types in php-arazzo
---

# Expression Syntax

`php-arazzo/arazzo-expression` implements the full Arazzo runtime expression grammar alongside [OpenAPI 3.1 Runtime Expressions](https://spec.openapis.org/oas/v3.1.0#runtime-expressions).

## Supported Runtime Expression Roots

| Root | Scope | Example |
|---|---|---|
| `$inputs` | Current workflow input parameters | `$inputs.username` |
| `$outputs` | Current workflow outputs | `$outputs.userEmail` |
| `$steps` | Outputs or responses of previously executed steps | `$steps.login.outputs.token` |
| `$workflows` | Inputs and outputs of dependent/nested workflows | `$workflows.authFlow.outputs.token` |
| `$sourceDescriptions` | Values from declared `sourceDescriptions` | `$sourceDescriptions.petstore.url` |
| `$components` | Reusable component references | `$components.parameters.pageLimit` |
| `$request` | Current step's outbound request (`header`, `query`, `path`, `body`) | `$request.header.X-Trace-Id` |
| `$response` | Current step's inbound response (`header`, `body`) | `$response.body#/data/id` |
| `$statusCode` | HTTP status code of the current response | `$statusCode == 200` |
| `$method` | HTTP method of the current request | `$method` |
| `$url` | Full URL of the current request | `$url` |
| `$message` | AsyncAPI received message (valid in `receive` steps) | `$message.payload#/eventId` |
| `$self` | Document identity URI (Arazzo `1.1.0+`) | `$self` |

## Live Execution Output

![Live execution of static expression parsing, embedded expression extraction, and Arazzo version rules](/img/demos/expression-parse-inspect.gif)

## Embedded Expressions in Strings

Embed runtime expressions inside string templates using curly braces:

```text
Bearer {$steps.login.outputs.token}
https://api.example.com/users/{$inputs.userId}
```

:::note Version difference (`1.0.x` vs `1.1.x+`)
In Arazzo `1.0.x`, `parseEmbedded()` accepts both `{$...}` and legacy `${...}`. Starting in Arazzo `1.1.0` and `1.2.0`, `parseEmbedded()` treats `${...}` as literal text. Always prefer `{$...}`.
:::

## Selectors (`ExpressionType`)

| Selector Type | Enum Case | Supported Versions | Example |
|---|---|---|---|
| JSON Pointer (RFC 6901) | `ExpressionType::JsonPointer` | — | `/items/0/name` or `$response.body#/items/0/name` |
| JSONPath (RFC 9535) | `ExpressionType::JsonPath` | `rfc9535` | `$.items[?@.price > 10].name` |
| XPath | `ExpressionType::XPath` | `xpath-10` (default), `xpath-31` | `//order/item[@active="true"]/title` |

## Criterion Types (`CriterionType`)

`successCriteria` and action `criteria` support four criterion types:

| Type | Purpose | Example |
|---|---|---|
| `simple` | Boolean comparisons on runtime expressions (default) | `$statusCode == 200` |
| `regex` | Regular expression match against `context` | `context: $response.body#/email`, `condition: "^.+@example\\.com$"` |
| `jsonpath` | RFC 9535 JSONPath assertion against `context` | `context: $response.body`, `condition: $.items[0].id` |
| `xpath` | XPath 1.0 / 3.1 assertion against XML `context` | `context: $response.body`, `condition: //Status[.="OK"]` |

## Live Criteria Evaluation

![Live execution demo evaluating simple, regex, and jsonpath successCriteria](/img/demos/expression-criteria.gif)
