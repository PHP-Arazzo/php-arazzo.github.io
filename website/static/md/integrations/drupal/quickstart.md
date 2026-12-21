<!-- Canonical URL: https://php-arazzo.github.io/integrations/drupal/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Drupal Quickstart

> **INFO — Status — Active Alpha (`1.0.0-alpha.1`)**
> Repository: [`PHP-Arazzo/drupal-arazzo`](https://github.com/PHP-Arazzo/drupal-arazzo) · Milestones: [`1.0.0-alpha` / `1.0.0-beta`](https://github.com/PHP-Arazzo/drupal-arazzo/milestones)
In this tutorial, you install `php-arazzo/drupal-arazzo` in Drupal 11.1+, enable the `arazzo` module, and run a workflow from Drush and PHP.

## Step 1: Install the Package

While `php-arazzo/drupal-arazzo` stays in `1.0.0-alpha.1`, link local path repositories in `composer.json`:

```json
{
  "repositories": [
    { "type": "path", "url": "../drupal-arazzo" },
    { "type": "path", "url": "../php-arazzo/packages/*" }
  ],
  "require": {
    "php": "^8.4",
    "php-arazzo/drupal-arazzo": "@dev"
  },
  "minimum-stability": "dev",
  "prefer-stable": true
}
```

```bash
composer update php-arazzo/drupal-arazzo
```

## Step 2: Enable the `arazzo` Module

Symlink or place `vendor/php-arazzo/drupal-arazzo/module` at `web/modules/custom/arazzo` and enable it with Drush:

```bash
drush en arazzo -y
drush cr
```

Drupal creates the six `arazzo_*` tables via `hook_schema()` and registers the `arazzo_definition` config entity type.

## Step 3: Validate and Run via Drush 13

```bash
drush arazzo:validate path/to/checkout.arazzo.yaml
drush arazzo:list-workflows path/to/checkout.arazzo.yaml
drush arazzo:run path/to/checkout.arazzo.yaml --workflow=checkoutFlow --input='{"orderId":"ord_42"}'
```

## Step 4: Inject `AsyncRunner` in a Drupal Service

Inject `arazzo.runner` (`Alama\Arazzo\Runner\AsyncRunnerInterface`) or `arazzo.factory` (`Alama\Arazzo\ArazzoFactory`) into any Drupal controller or service:

```php
<?php

declare(strict_types=1);

namespace Drupal\my_checkout\Service;

use Alama\Arazzo\ArazzoFactory;
use Alama\Arazzo\Runner\AsyncRunnerInterface;

final class CheckoutOrchestrator
{
    public function __construct(
        private readonly ArazzoFactory $factory,
        private readonly AsyncRunnerInterface $runner,
    ) {
    }

    public function dispatch(string $documentPath, string $orderId): string
    {
        $document = $this->factory->document()->load($documentPath);

        return $this->runner->start($document, 'checkoutFlow', [
            'orderId' => $orderId,
        ]);
    }
}
```

## Step 5: Process Queued Steps via Cron

```bash
drush cron
```

`hook_cron` promotes due delayed jobs, runs the `arazzo_async` queue worker, and cleans expired state rows and stale locks.

## Next Steps

- [Durable Queues & Webhooks (How-To)](./durable-queues-and-webhooks) — configure cron promotion, lease locks, and upcoming webhook routes.
- [Architecture & CLI (Explanation)](./architecture-and-cli) — inspect `ArazzoWiring`, injectable database seams, and Drush delegation.
- [Installation & Config Reference](./installation-and-config) — review every table and config key.

---
Canonical page: https://php-arazzo.github.io/integrations/drupal/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
