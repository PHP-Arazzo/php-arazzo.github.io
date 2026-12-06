---
title: Installation
description: Install php-arazzo/arazzo-document for parsing and validating Arazzo 1.0–1.2 documents
---

# Installing `arazzo-document`

`php-arazzo/arazzo-document` parses YAML and JSON Arazzo documents (`1.0.x`, `1.1.x`, and `1.2.x`) into strongly typed PHP 8.4 value objects and validates them against JSON Schema and semantic rules.

## Requirements

- **PHP `^8.4`**
- Composer
- YAML parsing uses `symfony/yaml` (no `ext-yaml` PECL extension required)

## Install

```bash
composer require php-arazzo/arazzo-document
```

Verify the installation:

```bash
php -r "require 'vendor/autoload.php'; echo class_exists(\Alama\Arazzo\Document\Document::class) ? 'OK' : 'missing';"
```

## Modular Validation Plugin Discovery

Installing `php-arazzo/arazzo-document` standalone enables **55 structural, schema, and referential validation rules**.

Additional rule plugins are auto-discovered via Composer `extra.arazzo.plugins` (`#[AsValidationRulePlugin]`) whenever their packages are installed:

| Optional Package | Extra Rules Auto-Discovered |
|---|---|
| `php-arazzo/arazzo-expression` | 15 expression, JSON Pointer, selector, and `operationPath` rules |
| `php-arazzo/arazzo-protocol-soap` | `step.wsdl_step` WSDL/SOAP step rule |
| `php-arazzo/arazzo-protocol-rpc` | `step.rpc_step` Protobuf/RPC step rule |

In full setups using `php-arazzo/arazzo-core`, `arazzo-document` and `arazzo-expression` are installed together automatically.

## Next Steps

- [Quickstart](./quickstart) — load and validate your first Arazzo document.
- [Usage](./usage) — decode policies, validator policies, and input schema validation.
- [Validation Rules](./validation-rules) — full list of rule codes.
