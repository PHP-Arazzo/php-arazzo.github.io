<!-- Canonical URL: https://php-arazzo.github.io/versioning -->
<!-- Diátaxis mode: reference -->

# Versioning

All 11 packages in the [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) monorepo share a lockstep version and require **PHP `^8.4`**.

## Release Matrix

| Property | Monorepo (`php-arazzo`) | Laravel Bridge (`laravel-arazzo`) |
|---|---|---|
| Current version | `1.0.0-alpha.1` | `2.0.0-alpha.1` |
| Composer package prefix | `php-arazzo/arazzo-*` | `alama/laravel-arazzo` |
| PHP requirement | `^8.4` | `^8.4` |
| Supported Arazzo specs | `1.0.x`, `1.1.x`, `1.2.x` | `1.0.x`, `1.1.x`, `1.2.x` |
| Stability | Pre-release (`alpha`) | Pre-release (`alpha`) |
| License | MIT | MIT |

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
| `alama/laravel-arazzo` | Laravel service providers, Eloquent, Redis, and queue bridge |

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
| `1.0.0-alpha.x` / `beta.x` / `rc.x` | Pre-release milestones while stabilizing the 1.0 public API |
| Patch (`1.0.x`) | Bug fixes and non-breaking validation rules |
| Minor (`1.x.0`) | New features, protocol extensions, or Arazzo spec additions |
| Major (`x.0.0`) | Breaking changes to public interfaces in `Alama\Arazzo\Contracts\` or facades |

## Documentation Versions

Use the version dropdown in the top navigation bar to switch between the released snapshot (`1.0.0-alpha.1`) and unreleased docs (`Next`).

---
Canonical page: https://php-arazzo.github.io/versioning
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
