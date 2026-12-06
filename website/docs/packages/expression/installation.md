---
title: Installation
description: Install php-arazzo/arazzo-expression for Arazzo runtime expressions, JSONPath, JSON Pointer, XPath, and criteria evaluation
---

# Installing `arazzo-expression`

`php-arazzo/arazzo-expression` implements Arazzo runtime expression parsing, evaluation, string interpolation, payload replacement, selectors (JSON Pointer, RFC 9535 JSONPath, XPath 1.0 / 3.1), and success-criteria evaluation.

## Requirements

- **PHP `^8.4`**
- Composer

## Install

```bash
composer require php-arazzo/arazzo-expression
```

Verify the installation:

```bash
php -r "require 'vendor/autoload.php'; echo class_exists(\Alama\Arazzo\Expression\Expression::class) ? 'OK' : 'missing';"
```

## Auto-Discovered Plugins

When installed alongside `php-arazzo/arazzo-document`, `arazzo-expression` automatically registers 15 expression, selector, and `operationPath` validation rules via Composer `extra.arazzo.plugins`. It also ships built-in plugins for selectors, expression evaluators, and criterion evaluators.

## Next Steps

- [Quickstart](./quickstart) — evaluate runtime expressions, templates, and selectors in PHP 8.4.
- [Usage](./usage) — full `Expression` facade API including criteria evaluation and custom plugins.
- [Expression Syntax](./expression-syntax) — supported Arazzo roots and selector syntax.
