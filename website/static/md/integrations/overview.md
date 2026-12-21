<!-- Canonical URL: https://php-arazzo.github.io/integrations/overview -->
<!-- Diátaxis mode: reference -->

# Framework Bridges Overview

Official framework bridges adapt `PHP-Arazzo/php-arazzo` core ports to native PHP application stacks. The core monorepo stays framework-agnostic while each bridge implements container wiring, persistence, queues, locks, and CLI commands.

## Bridge Status and Milestone Matrix

All four bridges follow lockstep `1.0.0` milestones with `PHP-Arazzo/php-arazzo`.

| Framework | Composer Package | Root Namespace | Platform Target | Current Status |
|---|---|---|---|---|
| [Laravel](./laravel/quickstart) | `php-arazzo/laravel-arazzo` | `PHPArazzo\Laravel\` | PHP `^8.4`, Laravel `11–13` | `1.0.0-alpha.1` (Active) |
| [Drupal](./drupal/quickstart) | `php-arazzo/drupal-arazzo` | `PHPArazzo\Drupal\` + `Drupal\arazzo\` | PHP `^8.4`, Drupal `^11.1`, Drush `^13` | `1.0.0-alpha.1` (Active) |
| [Symfony](./symfony/installation-and-config) | `php-arazzo/symfony-arazzo` | `PHPArazzo\Symfony\` | PHP `^8.4`, Symfony `6.4 / 7 / 8` | `1.0.0-alpha` (Planned skeleton) |
| [Magento 2](./magento2/installation-and-config) | `php-arazzo/magento2-arazzo` | `PHPArazzo\Magento2\` (`PHPArazzo_Arazzo`) | PHP `^8.4`, Magento `2.4.8+` | `1.0.0-alpha` (Planned skeleton) |

## Lockstep Release Milestones

Each bridge implements the same parity contract at every core release milestone:

| Milestone | Core Driver | Shared Bridge Parity Target |
|---|---|---|
| `1.0.0-alpha` | Core M#2–M#5 | Container wiring (`ArazzoFactory`), V1 durable `AsyncRunner` ports, native CLI parity for all 5 core commands, unit and SQLite tests, PHPStan level 8. |
| `1.0.0-beta` | Core M#6 (`#642`–`#700`) | Authenticated webhook resume, ACID transactions with `stateVersion` CAS, compact `ExecuteStepJob`, `AsyncRunner::cancel()`, tenant metadata, immutable versioned `DefinitionStoreInterface`, `ExecutionHistory`, `ExecutionSnapshot`, `MetricsRecorderInterface`, `RateLimiterInterface`, `Sources::withCache()`, `SecretRedactor`, `x-handler` step handlers. |
| `1.0.0` | Core `1.0.0` GA | Stable `^1.0` core dependency pins, framework CI matrices, security hardening audit, and GA documentation snapshot. |

## Framework-Native Port Mapping

| Core Port / Capability | Laravel | Drupal | Symfony | Magento 2 |
|---|---|---|---|---|
| DI container wiring | `LaravelArazzoServiceProvider` | `arazzo.services.yml` + `ArazzoWiring` | `PHPArazzoBundle` (`AbstractBundle`) | `etc/di.xml` |
| Persistence stores | Eloquent + migrations | Config entity + `hook_schema()` tables | Doctrine DBAL + migrations | `etc/db_schema.xml` + `ResourceConnection` seam |
| Hot state (`StateStoreInterface`) | Redis (`laravel:arazzo:state:`) | `arazzo_execution_state` + cron GC | `symfony/cache` (`symfony:arazzo:state:`) | `CacheInterface` / DB (`magento:arazzo:state:`) |
| Locks (`LockManagerInterface`) | `LaravelRedisLockManager` | `arazzo_locks` lease table | `symfony/lock` `LockFactory` | Magento Lock / lease seam |
| Queue (`QueueDriverInterface`) | Laravel Queue | `arazzo_delayed_jobs` + Drupal queue | `symfony/messenger` + `DelayStamp` | Message Queue + `crontab.xml` promoter |
| Native CLI (5 commands) | `php artisan arazzo:*` | `drush arazzo:*` | `bin/console arazzo:*` | `bin/magento arazzo:*` |
| Webhook auth (`1.0.0-beta`) | Route middleware | `arazzo.routing.yml` `_permission` | `security.yaml` firewall | `etc/webapi.xml` + `etc/acl.xml` |

## Standard Configuration Keys

Each bridge stores these logical settings in its native configuration file:

| Key | Env Var | Default | Purpose |
|---|---|---|---|
| `strict_schema_validation` | `ARAZZO_STRICT_SCHEMA_VALIDATION` | `true` | Enforce OpenAPI request and response schema checks. |
| `idempotency.enabled` | `ARAZZO_IDEMPOTENCY_ENABLED` | `false` | Inject SHA-256 idempotency headers globally. |
| `idempotency.header` | `ARAZZO_IDEMPOTENCY_HEADER` | `Idempotency-Key` | Header name for automatic idempotency keys. |
| `retry_ceiling` | `ARAZZO_RETRY_CEILING` | `10` | Hard upper bound on step `retryLimit`. |
| `state_ttl` | `ARAZZO_STATE_TTL` | `86400` | Hot execution state lifetime in seconds. |
| `webhook_prefix` | `ARAZZO_WEBHOOK_PREFIX` | `api/arazzo` | Route prefix for inbound webhook resume endpoints. |
| `definitions_table` | — | `arazzo_definitions` | Definitions storage table or Drupal config entity. |
| `executions_table` | — | `arazzo_executions` | Execution lifecycle registry table. |
| `events_table` | — | `arazzo_events` | Append-only event ledger table. |
| `pending_correlations_table` | — | `arazzo_pending_correlations` | Suspended AsyncAPI and webhook correlation table. |

## Explicit Non-Parity Scope

The visual workflow builder UI (`/arazzo-builder`) and AI generator endpoints (`/generate`) stay Laravel-only. Other bridges focus exclusively on durable runtime execution, CLI commands, and authenticated webhook resume.

---
Canonical page: https://php-arazzo.github.io/integrations/overview
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
