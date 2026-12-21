<!-- Canonical URL: https://php-arazzo.github.io/integrations/drupal/installation-and-config -->
<!-- Diátaxis mode: reference -->

# Installation & Configuration Reference

> **INFO — Status — Active Alpha (`1.0.0-alpha.1`)**
> Repository: [`PHP-Arazzo/drupal-arazzo`](https://github.com/PHP-Arazzo/drupal-arazzo) · Milestones: [`1.0.0-alpha` / `1.0.0-beta`](https://github.com/PHP-Arazzo/drupal-arazzo/milestones)
`php-arazzo/drupal-arazzo` bridges `php-arazzo` into Drupal 11 sites with zero contrib module dependencies. The repository ships a framework-light library (`PHPArazzo\Drupal\`) and a thin Drupal module (`Drupal\arazzo\`).

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/drupal-arazzo` |
| GitHub repository | [`PHP-Arazzo/drupal-arazzo`](https://github.com/PHP-Arazzo/drupal-arazzo) |
| Current pre-release version | `1.0.0-alpha.1` |
| PSR-4 namespaces | `PHPArazzo\Drupal\` (`src/`) and `Drupal\arazzo\` (`module/src/`) |
| PHP requirement | `^8.4` |
| Supported Drupal and Drush versions | Drupal `^11.1`, Drush `^13` |
| Contrib module dependencies | None |

## Configuration Reference (`arazzo.settings.yml`)

Edit configuration with Drush (`drush cset arazzo.settings state_ttl 86400`) or export through Drupal config sync.

| Key | Default | Purpose |
|---|---|---|
| `strict_schema_validation` | `true` | Enforce OpenAPI request and response schema checks. |
| `idempotency.enabled` | `false` | Inject SHA-256 idempotency headers globally. |
| `idempotency.header` | `'Idempotency-Key'` | Header name for automatic idempotency keys. |
| `retry_ceiling` | `10` | Hard upper bound on step retry attempts. |
| `state_ttl` | `86400` | Hot execution state lifetime in seconds. |

## Database Schema and Config Entities

Enabling the `arazzo` module installs six custom `arazzo_*` tables via `hook_schema()` plus one config entity type:

| Storage | Role |
|---|---|
| `arazzo_definition` (config entity) | Stores versioned, exportable Arazzo workflow definitions (`DrupalDefinitionStore`). |
| `arazzo_execution_state` | Stores hot `ExecutionState` JSON snapshots with `expires_at` TTL (`DrupalStateStore`). |
| `arazzo_executions` | Tracks execution lifecycle statuses and timestamps (`DrupalExecutionStore`). |
| `arazzo_events` | Appends execution audit events (`DrupalEventLedger`). |
| `arazzo_pending_correlations` | Stores suspended AsyncAPI and webhook correlations (`DrupalPendingCorrelationRegistry`). |
| `arazzo_delayed_jobs` | Buffers delayed retry jobs until `hook_cron` promotes due rows (`DrupalQueueDriver`). |
| `arazzo_locks` | Holds lease locks with `owner_token` and `expires_at` (`DrupalLockManager`). |

## Drush 13 CLI Commands

The module registers five Drush 13 commands that delegate to `php-arazzo/arazzo-cli`:

| Command | Purpose |
|---|---|
| `drush arazzo:run <file> --workflow=<id>` | Execute a workflow synchronously using `RunExecutor`. |
| `drush arazzo:validate <file>` | Lint an Arazzo 1.0–1.2 document. |
| `drush arazzo:list-workflows <file>` | List workflows inside an Arazzo document. |
| `drush arazzo:explain <file> --workflow=<id>` | Explain workflow steps and dependencies. |
| `drush arazzo:render <file> --workflow=<id> --format=mermaid` | Render a workflow as Markdown or Mermaid. |

---
Canonical page: https://php-arazzo.github.io/integrations/drupal/installation-and-config
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
