---
title: CI integration
sidebar_label: CI integration
---

Run the linter in CI to fail builds on invalid Arazzo documents.

### GitHub Actions

```yaml
name: Validate Arazzo documents
on: [push, pull_request]
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.2'
      - run: composer install
      - run: |
          php -r '
            require "vendor/autoload.php";
            use PhpArazzo\Document\Validator;
            $v = new Validator();
            $report = $v->validate(file_get_contents("workflow.arazzo.yaml"));
            foreach ($report->getViolations() as $violation) {
              echo "::error::" . $violation->getMessage() . "\n";
            }
            if (count($report->getViolations()) > 0) exit(1);
          '
```

Wrap the validation call in `try/catch` so a malformed document produces a clean error rather than an uncaught exception.
