<!-- Canonical URL: https://php-arazzo.github.io/packages/runner/installation -->
<!-- Diátaxis mode: reference -->

# Installation

`php-arazzo/arazzo-runner` provides synchronous workflow execution (`Runner`) and durable, queue-driven execution (`AsyncRunner`).

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-runner` |
| PSR-4 namespace | `Alama\Arazzo\Runner\` |
| PHP requirement | `^8.4` |
| Direct monorepo dependencies | `php-arazzo/arazzo-contracts`, `php-arazzo/arazzo-document`, `php-arazzo/arazzo-engine`, `php-arazzo/arazzo-expression` |
| Synchronous entry point | `Alama\Arazzo\Runner\Runner::make()` |
| Durable entry point | `Alama\Arazzo\Runner\AsyncRunner::make()` |

## Install via Composer

Install `arazzo-core` for zero-config automatic protocol discovery:

```bash
composer require php-arazzo/arazzo-core:^1.0.0-alpha.1
```

Or install `arazzo-runner` directly alongside the protocol plugins you need:

```bash
composer require php-arazzo/arazzo-runner:^1.0.0-alpha.1 php-arazzo/arazzo-protocol-http:^1.0.0-alpha.1
```

## `ExecutionPolicy` Defaults Reference

| Option | Default | Builder Method |
|---|---|---|
| `maxSteps` | `1000` | `withMaxSteps(int $maxSteps)` |
| `maxWorkflowDepth` | `32` | `withMaxWorkflowDepth(int $maxWorkflowDepth)` |
| `executionTimeout` | `300.0` seconds | `withExecutionTimeout(?float $seconds)` |
| `preflight` | `true` | `withPreflight(bool $enabled = true)` |
| `stateTtlSeconds` | `86400` (24 hours) | `withStateTtlSeconds(int $seconds)` |
| `noDeps` | `false` | `withNoDeps(bool $noDeps = true)` |

## Related Pages

- [Quickstart (Tutorial)](./quickstart)
- [Usage (How-To)](./usage)
- [Durable Workflows (How-To)](./durable-workflows)
- [Events & Exceptions (Reference)](./events-and-exceptions)

---
Canonical page: https://php-arazzo.github.io/packages/runner/installation
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
