<!-- Canonical URL: https://php-arazzo.github.io/integrations/symfony/durable-queues-and-webhooks -->
<!-- Diátaxis mode: how-to -->

# Durable Queues & Webhooks

> **NOTE — Status — Skeleton / Planned (`1.0.0-alpha` / `1.0.0-beta`)**
> Follow Messenger, Lock, Cache, and webhook adapter progress in [`PHP-Arazzo/symfony-arazzo/milestones`](https://github.com/PHP-Arazzo/symfony-arazzo/milestones).
This guide outlines the target runtime wiring for durable Arazzo workflows in Symfony.

## 1. Planned Runtime Port Bindings (`1.0.0-alpha`)

| Core Contract | Planned Symfony Adapter | Backing Component |
|---|---|---|
| `DefinitionStoreInterface` | `DbalDefinitionStore` | Doctrine DBAL (`arazzo_definitions`) |
| `ExecutionStoreInterface` | `DbalExecutionStore` | Doctrine DBAL (`arazzo_executions`, `arazzo_pending_correlations`) |
| `StateStoreInterface` | `CacheHotStateStore` | `symfony/cache` (prefix `symfony:arazzo:state:`) |
| `LockManagerInterface` / `LockStrategyInterface` | `SymfonyLockManager` | `symfony/lock` `LockFactory` |
| `QueueDriverInterface` | `MessengerQueueDriver` | `symfony/messenger` (`MessageBusInterface` + `DelayStamp`) |
| `EventDispatcherInterface` | `event_dispatcher` | `symfony/event-dispatcher` (PSR-14) |

## 2. Planned Messenger Routing (`1.0.0-alpha`)

Route Arazzo step and correlation messages to a dedicated async transport in `config/packages/messenger.yaml`:

```yaml
framework:
    messenger:
        transports:
            arazzo_async: '%env(MESSENGER_TRANSPORT_DSN)%'
        routing:
            'PHPArazzo\Symfony\Message\ExecuteStepMessage': arazzo_async
            'PHPArazzo\Symfony\Message\ResumeCorrelationMessage': arazzo_async
```

Delayed step retries attach a `Symfony\Component\Messenger\Stamp\DelayStamp` to preserve `retryAfter` timing without blocking workers.

## 3. Planned Webhook Auth Guard (`1.0.0-beta`)

In `1.0.0-beta` (tracking `PHP-Arazzo/php-arazzo#654`), the webhook resume controller mounts under `php_arazzo.webhook_prefix` and relies on Symfony firewalls and `access_control` in `config/packages/security.yaml`.

```yaml
security:
    access_control:
        - { path: ^/api/arazzo/webhooks/, roles: ROLE_ARAZZO_WEBHOOK }
```

---
Canonical page: https://php-arazzo.github.io/integrations/symfony/durable-queues-and-webhooks
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
