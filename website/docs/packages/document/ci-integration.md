---
title: CI Integration
description: Validate Arazzo workflow files automatically in GitHub Actions with PHP 8.4
---

# CI Integration

Validate every `.arazzo.yaml` file on pull requests using either the [`arazzo-cli`](/packages/cli/installation) binary (recommended) or a small PHP script.

## Option 1: Using `vendor/bin/arazzo validate` (Recommended)

```yaml
name: Validate Arazzo Workflows

on: [push, pull_request]

jobs:
  validate-arazzo:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.4'

      - run: composer install --no-interaction --prefer-dist

      - name: Validate Arazzo documents
        run: |
          for file in workflows/*.arazzo.yaml; do
            vendor/bin/arazzo validate --strict --conformance --resolve-sources "$file"
          done
```

`vendor/bin/arazzo validate` exits with status `0` when valid and `1` on any parse or validation error.

## Live Execution Output

![Live execution of `arazzo validate` passing on a valid workflow and failing on an invalid one with exit code](/img/demos/document-ci-lint.gif)

## Option 2: Standalone PHP Script (`arazzo-document`)

If you only install `php-arazzo/arazzo-document` without `arazzo-cli`, run a PHP validation step wrapped in `try/catch`:

```yaml
      - name: Validate Arazzo document via PHP
        run: |
          php -r '
            require "vendor/autoload.php";
            try {
                $facade = \Alama\Arazzo\Document\Document::make();
                $document = $facade->load("workflow.arazzo.yaml");
                $result = $facade->validate($document);
                if (!$result->isValid()) {
                    foreach ($result->errors as $error) {
                        fwrite(STDERR, "[{$error->code}] {$error->path}: {$error->message}\n");
                    }
                    exit(1);
                }
                echo "Arazzo document is valid.\n";
            } catch (\Throwable $e) {
                fwrite(STDERR, "Fatal: " . $e->getMessage() . "\n");
                exit(1);
            }
          '
```
