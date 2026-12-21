<!-- Canonical URL: https://php-arazzo.github.io/integrations/symfony/architecture-and-cli -->
<!-- Diátaxis mode: explanation -->

# Symfony Bridge Architecture & CLI

> **NOTE — Status — Skeleton / Planned (`1.0.0-alpha`)**
> Review the full architectural specification in [`SPEC.md`](https://github.com/PHP-Arazzo/symfony-arazzo/blob/main/SPEC.md) and active issues in [`PHP-Arazzo/symfony-arazzo/issues`](https://github.com/PHP-Arazzo/symfony-arazzo/issues).
`php-arazzo/symfony-arazzo` follows the Symfony `AbstractBundle` pattern so applications register one bundle and override individual core port services cleanly.

## Planned Bundle Topology

`PHPArazzoBundle` registers `Alama\Arazzo\ArazzoFactory` alongside explicit aliases for every core port interface. It wires Doctrine DBAL stores, Symfony Cache hot state, Symfony Lock, and Messenger queues.

- **Single composition root:** `ArazzoFactory` discovers protocol plugins (`protocol-http`, `protocol-soap`, `protocol-rpc`) automatically.
- **No app-namespace coupling:** All bundle code lives under `PHPArazzo\Symfony\`, never under `App\`.
- **Isolated testing:** Unit and SQLite Doctrine DBAL integration tests run in CI without external Redis or RabbitMQ services.

## Planned `bin/console` CLI Parity

Five thin Symfony Console commands tagged `console.command` delegate via `ArrayInput` to `Alama\Arazzo\Cli\Console\Command\*`:

- `bin/console arazzo:run`
- `bin/console arazzo:validate`
- `bin/console arazzo:list-workflows`
- `bin/console arazzo:explain`
- `bin/console arazzo:render`

## Related Pages

- [Framework Bridges Overview](../overview)
- [Installation & Configuration Reference](./installation-and-config)
- [Symfony Quickstart](./quickstart)
- [Durable Queues & Webhooks](./durable-queues-and-webhooks)

---
Canonical page: https://php-arazzo.github.io/integrations/symfony/architecture-and-cli
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
