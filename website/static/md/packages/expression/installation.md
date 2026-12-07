<!-- Canonical URL: https://php-arazzo.github.io/packages/expression/installation -->
<!-- Diátaxis mode: reference -->

# Installation

`php-arazzo/arazzo-expression` parses and evaluates Arazzo runtime expressions, template strings, JSON Pointer, RFC 9535 JSONPath, XPath, and step `successCriteria`.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-expression` |
| PSR-4 namespace | `Alama\Arazzo\Expression\` |
| PHP requirement | `^8.4` |
| Direct monorepo dependency | `php-arazzo/arazzo-contracts` |
| Facade entry point | `Alama\Arazzo\Expression\Expression::make()` |
| Auto-registered validation rules | 15 (`expr.*`, `selector.*`, `step.operationpath_*`, `action.output_target_ambiguous`) |

## Install via Composer

```bash
composer require php-arazzo/arazzo-expression:^1.0.0-alpha.1
```

## Auto-Registered Plugins

Installing `php-arazzo/arazzo-expression` alongside `php-arazzo/arazzo-document` registers 15 semantic validation rules automatically via `#[AsValidationRulePlugin]`. No manual registration call is necessary.

## Related Pages

- [Quickstart (Tutorial)](./quickstart)
- [Usage (How-To)](./usage)
- [Expression Syntax (Reference)](./expression-syntax)

---
Canonical page: https://php-arazzo.github.io/packages/expression/installation
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
