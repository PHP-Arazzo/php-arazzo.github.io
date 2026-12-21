<!-- Canonical URL: https://php-arazzo.github.io/integrations/drupal/durable-queues-and-webhooks -->
<!-- Diátaxis mode: how-to -->

# Durable Queues & Webhooks

> **INFO — Status — Active Alpha (`1.0.0-alpha.1`)**
> Repository: [`PHP-Arazzo/drupal-arazzo`](https://github.com/PHP-Arazzo/drupal-arazzo) · Milestones: [`1.0.0-alpha` / `1.0.0-beta`](https://github.com/PHP-Arazzo/drupal-arazzo/milestones)
Run crash-safe Arazzo workflows in Drupal 11 using only Drupal core APIs and custom tables, with zero contrib queue modules.

## Prerequisites

- Drupal `^11.1` on PHP `^8.4` with `php-arazzo/drupal-arazzo` installed and the `arazzo` module enabled.
- Periodic Drupal cron execution (`drush cron` or system crontab).

## 1. Inspect Auto-Wired Durable Services

`module/arazzo.services.yml` binds every `AsyncRunner` port to a Drupal adapter:

| Core Contract | Drupal Adapter | Storage Backend |
|---|---|---|
| `DefinitionStoreInterface` | `DrupalDefinitionStore` | Config entity `arazzo_definition` |
| `ExecutionStoreInterface` | `DrupalExecutionStore` | `arazzo_executions`, `arazzo_pending_correlations`, `DrupalStateStore` |
| `StateStoreInterface` | `DrupalStateStore` | `arazzo_execution_state` with `expires_at` TTL |
| `QueueDriverInterface` | `DrupalQueueDriver` | Drupal `arazzo_async` queue + `arazzo_delayed_jobs` |
| `LockManagerInterface` / `LockStrategyInterface` | `DrupalLockManager` | `arazzo_locks` lease table |
| `EventDispatcherInterface` | Drupal `event_dispatcher` | Symfony PSR-14 dispatcher |

## 2. Configure Delayed Retries and Cron Processing

`DrupalQueueDriver` routes immediate jobs (`delaySeconds === 0`) straight to Drupal's `arazzo_async` queue. Jobs with `delaySeconds > 0` write to `arazzo_delayed_jobs`.

On every cron run, `arazzo_cron()` runs three stages in order:

1. `DelayedJobPromoter` pushes due `arazzo_delayed_jobs` rows onto `arazzo_async` and deletes promoted rows (at-least-once delivery).
2. `ArazzoQueueWorker` claims `arazzo_async` items and invokes `AsyncRunner::handleStep()` or `AsyncRunner::resumeCorrelation()`.
3. `GarbageCollector` deletes expired rows from `arazzo_execution_state`, stale leases from `arazzo_locks`, and expired correlations.

Run queue processing on demand with Drush:

```bash
drush queue:run arazzo_async
drush cron
```

## 3. Subscribe to Arazzo Events

Because `arazzo.services.yml` aliases PSR-14 `EventDispatcherInterface` directly to Drupal's `event_dispatcher`, register a standard Drupal event subscriber for any `Alama\Arazzo\Runner\Events\*` class.

## 4. Webhook Resume Endpoints (`1.0.0-beta`)

`DrupalPendingCorrelationRegistry` already persists pending correlations in `arazzo_pending_correlations`. Inbound HTTP webhook routes (`arazzo.routing.yml` protected by `_permission` in `arazzo.permissions.yml`) ship in the [`1.0.0-beta` milestone](https://github.com/PHP-Arazzo/drupal-arazzo/milestones) alongside `PHP-Arazzo/php-arazzo#654`.

## Verification

1. Run `vendor/bin/phpunit` in `drupal-arazzo` to run all unit and SQLite integration tests.
2. Run `drush queue:list` on your Drupal site and confirm `arazzo_async` appears.
3. Run `drush cron` and confirm due rows in `arazzo_delayed_jobs` promote and execute cleanly.

---
Canonical page: https://php-arazzo.github.io/integrations/drupal/durable-queues-and-webhooks
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
