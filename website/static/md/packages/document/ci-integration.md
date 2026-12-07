<!-- Canonical URL: https://php-arazzo.github.io/packages/document/ci-integration -->
<!-- Diátaxis mode: how-to -->

# CI Integration

Automate Arazzo linting in CI so invalid workflows, broken expressions, or spec-conformance regressions fail pull requests before merge.

## Prerequisites

- A repository containing `*.arazzo.yaml` or `*.arazzo.json` files.
- PHP `^8.4` and `php-arazzo/arazzo-cli` in `require-dev` (or a standalone PHP validation script using `php-arazzo/arazzo-document`).

## 1. Install the CLI in Dev Dependencies

```bash
composer require --dev php-arazzo/arazzo-cli:^1.0.0-alpha.1
```

## 2. Add a GitHub Actions Workflow

Create `.github/workflows/validate-arazzo.yml`:

```yaml
name: Validate Arazzo Workflows

on:
  pull_request:
    paths:
      - 'workflows/**'
      - 'composer.lock'
  push:
    branches: [main]

jobs:
  lint-arazzo:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4

      - name: Setup PHP 8.4
        uses: shivammathur/setup-php@v2
        with:
          php-version: '8.4'
          coverage: none

      - name: Install Composer dependencies
        run: composer install --no-interaction --prefer-dist

      - name: Validate Arazzo documents
        run: |
          for file in workflows/*.arazzo.yaml; do
            vendor/bin/arazzo validate --strict --conformance "$file"
          done
```

## 3. Add Source Reachability Validation (Optional)

Pass `--resolve-sources` when your OpenAPI, AsyncAPI, WSDL, or `.proto` files sit alongside the workflow in the repository:

```bash
vendor/bin/arazzo validate --strict --resolve-sources workflows/checkout.arazzo.yaml
```

## Live Execution Output

_Verified live terminal demo: Live execution of `arazzo validate` passing on a valid workflow and failing on an invalid one with exit code._
## Verification

1. Run `vendor/bin/arazzo validate --strict workflows/checkout.arazzo.yaml` locally and assert exit code `0`.
2. Introduce a duplicate `stepId` in a test branch and assert the command exits with a non-zero code and prints `[step.unique_id]`.
3. Open a pull request and inspect the `lint-arazzo` status check in GitHub Actions.

---
Canonical page: https://php-arazzo.github.io/packages/document/ci-integration
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
