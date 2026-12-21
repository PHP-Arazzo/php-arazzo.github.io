<!-- Canonical URL: https://php-arazzo.github.io/integrations/magento2/installation-and-config -->
<!-- Diátaxis mode: reference -->

# Installation & Configuration Reference

> **NOTE — Status — Skeleton / Planned (`1.0.0-alpha`)**
> `php-arazzo/magento2-arazzo` currently ships a verified Magento 2 module skeleton (`1.0.0-alpha.0`). Follow adapter progress in the [`1.0.0-alpha` milestone](https://github.com/PHP-Arazzo/magento2-arazzo/milestones) on [`PHP-Arazzo/magento2-arazzo`](https://github.com/PHP-Arazzo/magento2-arazzo).
`php-arazzo/magento2-arazzo` provides the `PHPArazzo_Arazzo` Magento 2 module for Magento 2.4.8+ on PHP 8.4+.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/magento2-arazzo` (`type: magento2-module`) |
| Magento module name | `PHPArazzo_Arazzo` |
| GitHub repository | [`PHP-Arazzo/magento2-arazzo`](https://github.com/PHP-Arazzo/magento2-arazzo) |
| Current version | `1.0.0-alpha.0` (skeleton targeting `1.0.0-alpha.1`) |
| PSR-4 namespace | `PHPArazzo\Magento2\` (`src/`) |
| PHP requirement | `^8.4` |
| Supported Magento version | Magento `2.4.8+` |

## Standard Configuration Paths (`etc/config.xml`)

| Config Path | Default | Purpose |
|---|---|---|
| `arazzo/general/strict_schema_validation` | `1` | Enforce OpenAPI request and response schema checks. |
| `arazzo/general/retry_ceiling` | `10` | Hard upper bound on step retries. |
| `arazzo/general/state_ttl` | `86400` | Hot execution state lifetime in seconds (`magento:arazzo:state:`). |
| `arazzo/general/webhook_prefix` | `api/arazzo` | Route prefix for inbound webhook resume endpoints (`1.0.0-beta`). |
| `arazzo/idempotency/enabled` | `0` | Inject SHA-256 idempotency headers globally. |
| `arazzo/idempotency/header` | `Idempotency-Key` | Header name for automatic idempotency keys. |
| `arazzo/storage/definitions_table` | `arazzo_definitions` | Declarative schema table for versioned definitions. |
| `arazzo/storage/executions_table` | `arazzo_executions` | Declarative schema table for execution records. |
| `arazzo/storage/events_table` | `arazzo_events` | Declarative schema table for append-only event rows. |
| `arazzo/storage/pending_correlations_table` | `arazzo_pending_correlations` | Declarative schema table for suspended correlations. |

## Planned Declarative Schema (`etc/db_schema.xml`)

The module defines all tables in `etc/db_schema.xml` rather than legacy `InstallSchema` scripts: `arazzo_definitions`, `arazzo_executions`, `arazzo_events`, `arazzo_pending_correlations`, `arazzo_execution_state`, and `arazzo_delayed_jobs`.

---
Canonical page: https://php-arazzo.github.io/integrations/magento2/installation-and-config
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
