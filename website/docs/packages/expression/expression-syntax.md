---
title: Expression syntax
sidebar_label: Expression syntax
---

php-arazzo `expression` supports the same expression syntax as [OpenAPI Links and Callbacks](https://spec.openapis.org/oas/v3.1.0#fixed-fields-22).

| Syntax | Example | Matches |
|---|---|---|
| JSON Pointer | `#/components/schemas/User` | Single JSON value |
| JSONPath | `$.users[?(@.active)]` | Array filtering |
| XPath | `/bookstore/book[price<30]` | XML documents |
| Runtime expression | `$response.body#/id` | Arazzo/OpenAPI context |

### Runtime expression prefix

| Prefix | Source |
|---|---|
| `$response` | Last HTTP response |
| `$request` | Last HTTP request |
| `$components` | OpenAPI components |
| `$url` | Request URL |
