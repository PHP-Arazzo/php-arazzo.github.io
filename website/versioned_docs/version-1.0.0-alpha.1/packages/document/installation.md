---
title: Installation
sidebar_label: Installation
---

Install the Arazzo parser and linter:

```bash
composer require php-arazzo/arazzo-document
```

The package requires PHP 8.1+ and the `ext-yaml` extension.

## Verify the install

```bash
php -r "echo class_exists(\PhpArazzo\Document\Parser::class) ? 'OK' : 'missing';"
```
