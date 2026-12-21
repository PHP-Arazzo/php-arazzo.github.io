<!-- Canonical URL: https://php-arazzo.github.io/integrations/magento2/architecture-and-cli -->
<!-- Diátaxis mode: explanation -->

# Magento 2 Bridge Architecture & CLI

> **NOTE — Status — Skeleton / Planned (`1.0.0-alpha`)**
> Review the full architectural specification in [`SPEC.md`](https://github.com/PHP-Arazzo/magento2-arazzo/blob/main/SPEC.md) and active issues in [`PHP-Arazzo/magento2-arazzo/issues`](https://github.com/PHP-Arazzo/magento2-arazzo/issues).
`php-arazzo/magento2-arazzo` follows the same unit-testable seam strategy proven in `php-arazzo/drupal-arazzo`.

## Testable Seam Architecture

Official Magento Composer packages require private `repo.magento.com` credentials. The package keeps `magento/framework` in `suggest` and isolates Magento calls behind thin seam interfaces under `PHPArazzo\Magento2\Support\*`. Open-source CI runs PHPStan level 8 and PHPUnit with zero Adobe credentials.

- **Guarded `registration.php`**: Calls `ComponentRegistrar::register()` only when `ComponentRegistrar` exists at runtime.
- **Declarative DI and schema**: Uses `etc/di.xml`, `etc/db_schema.xml`, and `etc/config.xml` rather than legacy setup scripts.
- **Versioned definitions**: Persists immutable versioned documents per `PHP-Arazzo/php-arazzo#656`.

## Planned `bin/magento` CLI Parity

Five thin Symfony Console commands register under `Magento\Framework\Console\CommandListInterface` in `etc/di.xml` and delegate via `ArrayInput` to `Alama\Arazzo\Cli\Console\Command\*`:

- `bin/magento arazzo:run`
- `bin/magento arazzo:validate`
- `bin/magento arazzo:list-workflows`
- `bin/magento arazzo:explain`
- `bin/magento arazzo:render`

## Related Pages

- [Framework Bridges Overview](../overview)
- [Installation & Configuration Reference](./installation-and-config)
- [Magento 2 Quickstart](./quickstart)
- [Durable Queues & Webhooks](./durable-queues-and-webhooks)

---
Canonical page: https://php-arazzo.github.io/integrations/magento2/architecture-and-cli
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
