<!-- Canonical URL: https://php-arazzo.github.io/integrations/magento2/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Magento 2 Quickstart

> **NOTE — Status — Skeleton / Planned (`1.0.0-alpha`)**
> Adapter implementations for `php-arazzo/magento2-arazzo` live in the [`1.0.0-alpha` milestone](https://github.com/PHP-Arazzo/magento2-arazzo/milestones). This page outlines the target setup workflow once `1.0.0-alpha.1` ships.
## Step 1: Install the Magento 2 Module

```bash
composer require php-arazzo/magento2-arazzo:^1.0@dev
```

## Step 2: Enable `PHPArazzo_Arazzo` and Apply Declarative Schema

```bash
php bin/magento module:enable PHPArazzo_Arazzo
php bin/magento setup:upgrade
php bin/magento setup:di:compile
```

## Step 3: Validate and Run Workflows via `bin/magento`

```bash
php bin/magento arazzo:validate app/etc/arazzo/checkout.arazzo.yaml
php bin/magento arazzo:list-workflows app/etc/arazzo/checkout.arazzo.yaml
php bin/magento arazzo:run app/etc/arazzo/checkout.arazzo.yaml --workflow=checkoutFlow
```

## Step 4: Start the Message Queue Consumer

```bash
php bin/magento queue:consumers:start arazzo.async.consumer
```

## Next Steps

- Track progress in [`PHP-Arazzo/magento2-arazzo/milestones`](https://github.com/PHP-Arazzo/magento2-arazzo/milestones).
- Review the [Framework Bridges Overview](../overview) to compare all four bridges.
- Read [Durable Queues & Webhooks](./durable-queues-and-webhooks) and [Architecture & CLI](./architecture-and-cli).

---
Canonical page: https://php-arazzo.github.io/integrations/magento2/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
