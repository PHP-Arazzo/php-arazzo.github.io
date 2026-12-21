<!-- Canonical URL: https://php-arazzo.github.io/integrations/drupal/architecture-and-cli -->
<!-- Diátaxis mode: explanation -->

# Drupal Bridge Architecture & CLI

> **INFO — Status — Active Alpha (`1.0.0-alpha.1`)**
> Repository: [`PHP-Arazzo/drupal-arazzo`](https://github.com/PHP-Arazzo/drupal-arazzo) · Milestones: [`1.0.0-alpha` / `1.0.0-beta`](https://github.com/PHP-Arazzo/drupal-arazzo/milestones)
`php-arazzo/drupal-arazzo` keeps adapter logic testable without a full Drupal bootstrap by splitting the repository into a library half and a thin module half.

## Two-Half Package Architecture

- **Library (`src/`, namespace `PHPArazzo\Drupal\`)**: Contains every core port adapter, lock manager, delayed-job promoter, garbage collector, and thin seam interface (`ArazzoDatabase`, `ArazzoQueue`, `DefinitionStorage`, `DrupalClock`).
- **Module (`module/`, namespace `Drupal\arazzo\`)**: Contains `arazzo.info.yml`, `arazzo.services.yml`, `arazzo.module` (`hook_schema()`, `hook_cron()`), the `ArazzoDefinition` config entity, `ArazzoWiring`, `ArazzoQueueWorker`, and Drush 13 commands.

```mermaid
flowchart LR
    MOD["Drupal Module<br/>arazzo.services.yml + ArazzoWiring"] --> FAC["Alama\\Arazzo\\ArazzoFactory<br/>Guzzle PSR-18 + Plugins"]
    MOD --> RUN["AsyncRunner"]
    RUN --> DEF["DrupalDefinitionStore<br/>arazzo_definition config entity"]
    RUN --> EXE["DrupalExecutionStore<br/>arazzo_executions + state + correlations"]
    RUN --> QUE["DrupalQueueDriver<br/>arazzo_async + arazzo_delayed_jobs"]
    RUN --> LCK["DrupalLockManager<br/>arazzo_locks lease table"]
    MOD --> CLI["Drush 13 Commands<br/>drush arazzo:*"]
    CLI --> FAC
```

## Explicit `ArazzoFactory` Wiring

`ArazzoWiring` constructs an explicit `Alama\Arazzo\ArazzoFactory` service (`arazzo.factory`) using Drupal's Guzzle PSR-18 client and `GuzzleHttp\Psr7\HttpFactory`. Sites can decorate or override any individual contract alias (`StateStoreInterface`, `QueueDriverInterface`, `LockManagerInterface`) in a custom module without replacing the whole graph.

## Drush 13 CLI Delegation Pattern

All five Drush commands in `module/src/Commands/` use Drush 13 `#[AsCommand]` and `AutowireTrait`. Each command declares matching Symfony Console arguments and options, builds an `ArrayInput`, and delegates straight to `Alama\Arazzo\Cli\Console\Command\*` with the container's `ArazzoFactory`.

This pattern guarantees identical flags, exit codes, rate-limit options, and rendering formats across `vendor/bin/arazzo` and `drush arazzo:*`.

## Related Pages

- [Framework Bridges Overview](../overview)
- [Installation & Configuration Reference](./installation-and-config)
- [Drupal Quickstart (Tutorial)](./quickstart)
- [Durable Queues & Webhooks (How-To)](./durable-queues-and-webhooks)
- [Architecture & Execution Models](https://php-arazzo.github.io/architecture-and-execution)

---
Canonical page: https://php-arazzo.github.io/integrations/drupal/architecture-and-cli
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
