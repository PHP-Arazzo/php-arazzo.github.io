<!-- Canonical URL: https://php-arazzo.github.io/integrations/symfony/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Symfony Quickstart

> **NOTE — Status — Skeleton / Planned (`1.0.0-alpha`)**
> Adapter implementations for `php-arazzo/symfony-arazzo` live in the [`1.0.0-alpha` milestone](https://github.com/PHP-Arazzo/symfony-arazzo/milestones). This page shows the target developer workflow once `1.0.0-alpha.1` ships.
## Step 1: Install the Bundle

```bash
composer require php-arazzo/symfony-arazzo:^1.0@dev
```

## Step 2: Register `PHPArazzoBundle`

Enable the bundle in `config/bundles.php`:

```php
<?php

return [
    PHPArazzo\Symfony\PHPArazzoBundle::class => ['all' => true],
];
```

## Step 3: Configure `config/packages/php_arazzo.yaml`

```yaml
php_arazzo:
    strict_schema_validation: true
    retry_ceiling: 10
    state_ttl: 86400
    webhook_prefix: api/arazzo
```

## Step 4: Run Workflows via Console or Dependency Injection

Once `1.0.0-alpha.1` completes, run workflows from `bin/console` or autowire `Alama\Arazzo\Runner\AsyncRunnerInterface`:

```bash
php bin/console arazzo:validate config/arazzo/checkout.arazzo.yaml
php bin/console arazzo:run config/arazzo/checkout.arazzo.yaml --workflow=checkoutFlow
php bin/console messenger:consume arazzo_async
```

## Next Steps

- Track progress in [`PHP-Arazzo/symfony-arazzo/milestones`](https://github.com/PHP-Arazzo/symfony-arazzo/milestones).
- Review the [Framework Bridges Overview](../overview) to compare all four bridges.
- Read [Durable Queues & Webhooks](./durable-queues-and-webhooks) and [Architecture & CLI](./architecture-and-cli).

---
Canonical page: https://php-arazzo.github.io/integrations/symfony/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
