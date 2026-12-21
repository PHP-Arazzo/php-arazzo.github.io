<!-- Canonical URL: https://php-arazzo.github.io/integrations/symfony/installation-and-config -->
<!-- Diátaxis mode: reference -->

# Installation & Configuration Reference

> **NOTE — Status — Skeleton / Planned (`1.0.0-alpha`)**
> `php-arazzo/symfony-arazzo` currently ships a verified Symfony Bundle skeleton (`1.0.0-alpha.0`). Follow adapter progress in the [`1.0.0-alpha` milestone](https://github.com/PHP-Arazzo/symfony-arazzo/milestones) on [`PHP-Arazzo/symfony-arazzo`](https://github.com/PHP-Arazzo/symfony-arazzo).
`php-arazzo/symfony-arazzo` wires `php-arazzo` into Symfony applications via a standalone `AbstractBundle`, Doctrine DBAL, Symfony Cache, Symfony Lock, Symfony Messenger, and Symfony Console.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/symfony-arazzo` (`type: symfony-bundle`) |
| GitHub repository | [`PHP-Arazzo/symfony-arazzo`](https://github.com/PHP-Arazzo/symfony-arazzo) |
| Current version | `1.0.0-alpha.0` (skeleton targeting `1.0.0-alpha.1`) |
| PSR-4 namespace | `PHPArazzo\Symfony\` |
| Bundle class | `PHPArazzo\Symfony\PHPArazzoBundle` (extension alias `php_arazzo`) |
| PHP requirement | `^8.4` |
| Supported Symfony versions | `^6.4 \|\| ^7.0 \|\| ^8.0` |

## Planned Configuration Reference (`config/packages/php_arazzo.yaml`)

| Key | Environment Variable | Default | Purpose |
|---|---|---|---|
| `strict_schema_validation` | `ARAZZO_STRICT_SCHEMA_VALIDATION` | `true` | Enforce OpenAPI request and response schema checks. |
| `idempotency.enabled` | `ARAZZO_IDEMPOTENCY_ENABLED` | `false` | Inject SHA-256 idempotency headers globally. |
| `idempotency.header` | `ARAZZO_IDEMPOTENCY_HEADER` | `Idempotency-Key` | Header name for automatic idempotency keys. |
| `retry_ceiling` | `ARAZZO_RETRY_CEILING` | `10` | Global upper bound on step retries. |
| `state_ttl` | `ARAZZO_STATE_TTL` | `86400` | Hot execution state TTL in seconds (`symfony:arazzo:state:`). |
| `webhook_prefix` | `ARAZZO_WEBHOOK_PREFIX` | `api/arazzo` | Route prefix for inbound webhook resume endpoints (`1.0.0-beta`). |
| `definitions_table` | — | `arazzo_definitions` | Doctrine DBAL table for versioned definitions. |
| `executions_table` | — | `arazzo_executions` | Doctrine DBAL table for execution lifecycle records. |
| `events_table` | — | `arazzo_events` | Doctrine DBAL table for append-only event rows. |
| `pending_correlations_table` | — | `arazzo_pending_correlations` | Doctrine DBAL table for suspended correlations. |

## Planned Symfony Component Backends

| Component | Role |
|---|---|
| `doctrine/dbal` (`^3.8 \|\| ^4.0`) | Persistence stores and migrations (`arazzo_*` tables). |
| `symfony/cache` | Hot state snapshots with prefix `symfony:arazzo:state:`. |
| `symfony/lock` | Distributed execution locks via `LockFactory`. |
| `symfony/messenger` | Durable step execution and delayed retries via `DelayStamp`. |
| `symfony/console` | Five `bin/console arazzo:*` CLI commands. |
| `symfony/security-bundle` | Firewall and `access_control` protection for webhook endpoints (`1.0.0-beta`). |

---
Canonical page: https://php-arazzo.github.io/integrations/symfony/installation-and-config
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
