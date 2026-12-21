<!-- Canonical URL: https://php-arazzo.github.io/versioning -->
<!-- Diátaxis mode: reference -->

# Versioning

All 11 core packages in [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) and the four official framework bridges follow lockstep `1.0.0` milestones on **PHP `^8.4`**.

## Release Matrix

| Property | Core Monorepo | Laravel Bridge | Drupal Bridge | Symfony Bridge | Magento 2 Bridge |
|---|---|---|---|---|---|
| Composer package | `php-arazzo/arazzo-*` | `php-arazzo/laravel-arazzo` | `php-arazzo/drupal-arazzo` | `php-arazzo/symfony-arazzo` | `php-arazzo/magento2-arazzo` |
| Current version | `1.0.0-alpha.1` | `1.0.0-alpha.1` | `1.0.0-alpha.1` | `1.0.0-alpha.0` (skeleton) | `1.0.0-alpha.0` (skeleton) |
| PHP requirement | `^8.4` | `^8.4` | `^8.4` | `^8.4` | `^8.4` |
| Framework target | Framework-agnostic | Laravel `11–13` | Drupal `^11.1` / Drush `^13` | Symfony `6.4 / 7 / 8` | Magento `2.4.8+` |
| Supported Arazzo specs | `1.0.x`, `1.1.x`, `1.2.x` | `1.0.x`, `1.1.x`, `1.2.x` | `1.0.x`, `1.1.x`, `1.2.x` | `1.0.x`, `1.1.x`, `1.2.x` | `1.0.x`, `1.1.x`, `1.2.x` |
| License | MIT | MIT | MIT | MIT | MIT |

## Composer Package Names

| Package | Purpose |
|---|---|
| `php-arazzo/arazzo-core` | Umbrella composition root (`Arazzo::make()`) |
| `php-arazzo/arazzo-document` | Arazzo 1.0–1.2 YAML/JSON parser and validator |
| `php-arazzo/arazzo-expression` | Runtime expression parser, evaluator, and criteria |
| `php-arazzo/arazzo-sources` | Spec fetcher, cache, and normalizers |
| `php-arazzo/arazzo-engine` | Step state machine, state stores, locks, retries, OpenTelemetry |
| `php-arazzo/arazzo-runner` | Synchronous `Runner` and durable `AsyncRunner` |
| `php-arazzo/arazzo-protocol-http` | HTTP/OpenAPI and AsyncAPI protocol plugin |
| `php-arazzo/arazzo-protocol-soap` | SOAP/WSDL protocol plugin |
| `php-arazzo/arazzo-protocol-rpc` | Protobuf RPC protocol plugin |
| `php-arazzo/arazzo-contracts` | Shared DTOs, interfaces, policies, and plugin attributes |
| `php-arazzo/arazzo-cli` | Console binary (`vendor/bin/arazzo`) |
| `php-arazzo/laravel-arazzo` | Laravel service providers, Eloquent, Redis, and queue bridge |
| `php-arazzo/drupal-arazzo` | Drupal 11 module, config entities, custom tables, cron worker, and Drush CLI |
| `php-arazzo/symfony-arazzo` | Symfony bundle, Doctrine DBAL, Cache, Lock, Messenger, and Console CLI (planned) |
| `php-arazzo/magento2-arazzo` | Magento 2 module, declarative schema, MessageQueue, Cron, and CLI (planned) |

## Installation Constraints

Install the composition root from Packagist when published:

```bash
composer require php-arazzo/arazzo-core:^1.0.0-alpha.1
```

Or link a local monorepo clone via Composer path repositories:

```json
{
  "repositories": [
    { "type": "path", "url": "../php-arazzo/packages/*" }
  ],
  "require": {
    "php": "^8.4",
    "php-arazzo/arazzo-core": "@dev"
  },
  "minimum-stability": "dev",
  "prefer-stable": true
}
```

## Semantic Versioning Policy

`php-arazzo` follows [Semantic Versioning](https://semver.org/):

| Bump | Scope |
|---|---|
| `1.0.0-alpha.x` / `beta.x` / `rc.x` | Pre-release milestones while stabilizing the 1.0 public API and bridge parity |
| Patch (`1.0.x`) | Bug fixes and non-breaking validation rules |
| Minor (`1.x.0`) | New features, protocol extensions, or Arazzo spec additions |
| Major (`x.0.0`) | Breaking changes to public interfaces in `Alama\Arazzo\Contracts\` or facades |

## Documentation Versions

Use the version dropdown in the top navigation bar to switch between released snapshots (`1.0.0-alpha.2`, `1.0.0-alpha.1`) and unreleased docs (`Next`).

---
Canonical page: https://php-arazzo.github.io/versioning
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
