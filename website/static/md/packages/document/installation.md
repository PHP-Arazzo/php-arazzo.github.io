<!-- Canonical URL: https://php-arazzo.github.io/packages/document/installation -->
<!-- Diátaxis mode: reference -->

# Installation

`php-arazzo/arazzo-document` parses and validates Arazzo 1.0, 1.1, and 1.2 YAML and JSON documents into typed PHP 8.4 DTOs.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-document` |
| PSR-4 namespace | `Alama\Arazzo\Document\` |
| PHP requirement | `^8.4` |
| Direct monorepo dependency | `php-arazzo/arazzo-contracts` |
| Facade entry point | `Alama\Arazzo\Document\Document::make()` |
| Built-in validation rules | 55 (1 schema rule + 54 semantic rules) |

## Install via Composer

```bash
composer require php-arazzo/arazzo-document:^1.0.0-alpha.1
```

When working against a local monorepo checkout, add a Composer path repository:

```json
{
  "repositories": [
    { "type": "path", "url": "../php-arazzo/packages/*" }
  ],
  "require": {
    "php": "^8.4",
    "php-arazzo/arazzo-document": "@dev"
  },
  "minimum-stability": "dev",
  "prefer-stable": true
}
```

## Optional Companion Packages

| Companion package | What it adds automatically |
|---|---|
| `php-arazzo/arazzo-expression` | Auto-registers 15 expression and selector validation rules |
| `php-arazzo/arazzo-protocol-soap` | Auto-registers `step.wsdl_step` |
| `php-arazzo/arazzo-protocol-rpc` | Auto-registers `step.rpc_step` |
| `php-arazzo/arazzo-cli` | Adds `vendor/bin/arazzo validate` for terminal and CI linting |

## Related Pages

- [Quickstart (Tutorial)](./quickstart)
- [Usage (How-To)](./usage)
- [Validation Rules (Reference)](./validation-rules)

---
Canonical page: https://php-arazzo.github.io/packages/document/installation
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
