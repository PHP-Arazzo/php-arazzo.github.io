<!-- Canonical URL: https://php-arazzo.github.io/integrations/magento2/durable-queues-and-webhooks -->
<!-- Diátaxis mode: how-to -->

# Durable Queues & Webhooks

> **NOTE — Status — Skeleton / Planned (`1.0.0-alpha` / `1.0.0-beta`)**
> Follow persistence, Message Queue, Cron, and WebAPI adapter progress in [`PHP-Arazzo/magento2-arazzo/milestones`](https://github.com/PHP-Arazzo/magento2-arazzo/milestones).
This guide outlines the planned durable runtime topology for Magento 2.4.8+.

## 1. Planned Runtime Port Bindings (`1.0.0-alpha`)

| Core Contract | Planned Magento 2 Adapter | Backing API |
|---|---|---|
| `DefinitionStoreInterface` | `MagentoDefinitionStore` | `ResourceConnection` (`arazzo_definitions`) |
| `ExecutionStoreInterface` | `MagentoExecutionStore` | `ResourceConnection` (`arazzo_executions`, `arazzo_pending_correlations`) |
| `StateStoreInterface` | `MagentoStateStore` | `CacheInterface` / `arazzo_execution_state` (`magento:arazzo:state:`) |
| `LockManagerInterface` / `LockStrategyInterface` | `MagentoLockManager` | Magento `LockManagerInterface` / lease seam |
| `QueueDriverInterface` | `MagentoQueueDriver` | `PublisherInterface` (`etc/queue_*.xml`) + `etc/crontab.xml` |
| `EventDispatcherInterface` | `MagentoEventDispatcher` | PSR-14 bridge over `Event\ManagerInterface` |

## 2. Delayed Retries with `etc/crontab.xml`

Immediate steps publish directly to Magento Message Queue topics declared in `etc/queue_topology.xml`, `etc/queue_publisher.xml`, and `etc/queue_consumer.xml`. Delayed retry steps (`delaySeconds > 0`) write into `arazzo_delayed_jobs`, and a scheduled `etc/crontab.xml` job promotes due rows onto the message queue.

## 3. Planned Webhook Auth Guard (`1.0.0-beta`)

In `1.0.0-beta` (tracking `PHP-Arazzo/php-arazzo#654`), inbound webhook resume endpoints register in `etc/webapi.xml` and enforce Magento ACL resources declared in `etc/acl.xml`.

---
Canonical page: https://php-arazzo.github.io/integrations/magento2/durable-queues-and-webhooks
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
