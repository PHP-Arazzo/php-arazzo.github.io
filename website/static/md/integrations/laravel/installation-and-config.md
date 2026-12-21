<!-- Canonical URL: https://php-arazzo.github.io/integrations/laravel/installation-and-config -->
<!-- Diátaxis mode: reference -->

# Installation & Configuration Reference

> **INFO — Status — Active Alpha (`1.0.0-alpha.1`)**
> Repository: [`PHP-Arazzo/laravel-arazzo`](https://github.com/PHP-Arazzo/laravel-arazzo) · Milestones: [`1.0.0-alpha` / `1.0.0-beta`](https://github.com/PHP-Arazzo/laravel-arazzo/milestones)
`php-arazzo/laravel-arazzo` bridges `php-arazzo` into Laravel 11, 12, and 13 with Eloquent persistence, Redis hot state and locks, queue jobs, and webhook resume routes.

## Package Metadata

| Property | Value |
|---|---|
| Composer package (`composer.json`) | `php-arazzo/laravel-arazzo` |
| GitHub repository | [`PHP-Arazzo/laravel-arazzo`](https://github.com/PHP-Arazzo/laravel-arazzo) |
| Current pre-release version | `1.0.0-alpha.1` |
| PSR-4 namespace | `PHPArazzo\Laravel\` |
| PHP requirement | `^8.4` |
| Supported Laravel versions | `^11.0 \|\| ^12.0 \|\| ^13.0` |

## Auto-Discovered Service Providers

| Service Provider | Responsibility |
|---|---|
| `PHPArazzo\Laravel\LaravelArazzoServiceProvider` | Publishes `config/arazzo.php`, runs 5 migrations, registers container bindings, and mounts API and builder routes. |
| `PHPArazzo\Laravel\ProtocolHttpServiceProvider` | Registers HTTP/OpenAPI and AsyncAPI protocol executors into the Laravel container. |
| `PHPArazzo\Laravel\SoapServiceProvider` | Registers SOAP/WSDL protocol executor bindings. |
| `PHPArazzo\Laravel\RpcServiceProvider` | Registers Protobuf RPC protocol executor bindings. |

## Configuration Reference (`config/arazzo.php`)

Publish the configuration file with `php artisan vendor:publish --tag=laravel-arazzo-config`.

| Config Key | Environment Variable | Default | Purpose |
|---|---|---|---|
| `plugins.tags` | — | `['arazzo.plugins.*']` | Container tag patterns for protocol plugins. |
| `plugins.operation_executor` | — | `'arazzo.plugins.operation-executor'` | Container tag for HTTP/OpenAPI executors. |
| `plugins.soap_operation_executor` | — | `'arazzo.plugins.soap-operation-executor'` | Container tag for SOAP executors. |
| `plugins.rpc_operation_executor` | — | `'arazzo.plugins.rpc-operation-executor'` | Container tag for RPC executors. |
| `strict_schema_validation` | `ARAZZO_STRICT_SCHEMA_VALIDATION` | `true` | Enables strict request and response schema checks. |
| `idempotency.enabled` | `ARAZZO_IDEMPOTENCY_ENABLED` | `false` | Turns on automatic SHA-256 idempotency headers globally. |
| `idempotency.header` | `ARAZZO_IDEMPOTENCY_HEADER` | `'Idempotency-Key'` | Header name for idempotency keys. |
| `openai.api_key` | `OPENAI_API_KEY` | `''` | API key for optional workflow generator endpoints. |
| `openai.model` | `OPENAI_MODEL` | `'gpt-4o'` | Model name for optional workflow generation. |
| `definitions_table` | — | `'arazzo_definitions'` | Table storing versioned Arazzo definitions (`ArazzoDefinition`). |
| `executions_table` | — | `'arazzo_executions'` | Table storing durable execution records (`ArazzoExecution`). |
| `events_table` | — | `'arazzo_events'` | Append-only event ledger table (`ArazzoEvent`). |
| `pending_correlations_table` | — | `'arazzo_pending_correlations'` | Table storing suspended webhook and AsyncAPI correlations (`ArazzoPendingCorrelation`). |
| `retry_ceiling` | `ARAZZO_RETRY_CEILING` | `10` | Global upper bound on step retry attempts. |
| `state_ttl` | `ARAZZO_STATE_TTL` | `86400` | Redis hot-state TTL in seconds (24 hours). |
| `webhook_prefix` | `ARAZZO_WEBHOOK_PREFIX` | `'api/arazzo'` | Route prefix for API and webhook resume endpoints. |

## Database Migrations

| Migration File | Table |
|---|---|
| `create_arazzo_definitions_table.php` | `arazzo_definitions` |
| `create_arazzo_executions_table.php` | `arazzo_executions` |
| `create_arazzo_events_table.php` | `arazzo_events` |
| `update_arazzo_executions_table_add_status.php` | `arazzo_executions` (adds `status` column) |
| `create_arazzo_pending_correlations_table.php` | `arazzo_pending_correlations` |

## Built-In HTTP Routes

| Method | Path | Middleware | Controller Action |
|---|---|---|---|
| `GET` | `/arazzo-builder` | `web` | Visual builder view (`arazzo::arazzo`) |
| `GET` | `/{webhook_prefix}/endpoints` | `api` | `ArazzoApiController::endpoints` |
| `POST` | `/{webhook_prefix}/generate` | `api` | `ArazzoApiController::generate` |
| `POST` | `/{webhook_prefix}/webhooks/{correlationId}` | `api` | `WebhookResumeController::resume` (`202` queued or `404` missing) |

## Live Execution Output

_Verified live terminal demo: Live execution inspecting php-arazzo/laravel-arazzo config keys, providers, and migrations._

---
Canonical page: https://php-arazzo.github.io/integrations/laravel/installation-and-config
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
