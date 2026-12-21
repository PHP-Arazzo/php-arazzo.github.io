<!-- Canonical URL: https://php-arazzo.github.io/overview -->
<!-- Diátaxis mode: explanation -->

# Overview

`php-arazzo` is an independent PHP 8.4+ implementation of the [Arazzo Specification](https://spec.openapis.org/arazzo/latest.html) for versions **1.0.x**, **1.1.x**, and **1.2.x**. It parses, validates, resolves, and executes multi-step API workflows across OpenAPI, AsyncAPI, SOAP/WSDL, and Protobuf RPC services.

All 11 core packages live in [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) under the `Alama\Arazzo\` namespace. Official framework bridges live in standalone repositories under `PHPArazzo\{Framework}\`.

## C4 Container Architecture

Every package owns one bounded responsibility and depends downward on shared contracts in `arazzo-contracts`. Protocol packages register themselves automatically through PHP 8 attributes (`#[AsProtocolPlugin]`, `#[AsValidationRulePlugin]`).

```mermaid
flowchart LR
    subgraph Contracts ["Shared Contracts"]
        contracts["arazzo-contracts<br/>DTOs, Ports, Policies, Attributes"]
    end

    subgraph Foundation ["Parsing & Expressions"]
        doc["arazzo-document<br/>Parser & 72-Rule Validator"]
        expr["arazzo-expression<br/>Runtime Expressions & Criteria"]
    end

    subgraph Resolution ["Source Resolution"]
        src["arazzo-sources<br/>Fetch & Normalize Specs"]
    end

    subgraph Execution ["Execution Runtime"]
        eng["arazzo-engine<br/>State Machine, Stores, Locks, OTel"]
        run["arazzo-runner<br/>Sync Runner & Durable AsyncRunner"]
    end

    subgraph Protocols ["Protocol Plugins (#[AsProtocolPlugin])"]
        http["arazzo-protocol-http<br/>HTTP/OpenAPI & AsyncAPI"]
        soap["arazzo-protocol-soap<br/>SOAP / WSDL"]
        rpc["arazzo-protocol-rpc<br/>gRPC, gRPC-Web, Twirp, Connect"]
    end

    subgraph Entry ["Entry Points"]
        core["arazzo-core<br/>Arazzo::make() & arazzo()"]
        cli["arazzo-cli<br/>vendor/bin/arazzo"]
    end

    subgraph Integrations ["Framework Bridges"]
        laravel["laravel-arazzo<br/>Laravel 11–13 (Alpha)"]
        drupal["drupal-arazzo<br/>Drupal 11 + Drush 13 (Alpha)"]
        symfony["symfony-arazzo<br/>Symfony 6.4–8 (Planned)"]
        magento2["magento2-arazzo<br/>Magento 2.4.8+ (Planned)"]
    end

    doc --> contracts
    expr --> contracts
    src --> doc
    src --> expr
    eng --> expr
    run --> doc
    run --> eng
    http --> src
    http --> eng
    soap --> eng
    rpc --> eng
    core --> run
    core --> http
    cli --> core
    laravel --> core
    drupal --> core
    symfony --> core
    magento2 --> core
```

## Ecosystem Package Map

Every monorepo package requires **PHP `^8.4`** and uses Composer vendor `php-arazzo/`.

| Package | Namespace | Role |
|---|---|---|
| [php-arazzo/arazzo-core](https://php-arazzo.github.io/packages/core/quickstart) | `Alama\Arazzo\` | Composition root (`Arazzo::make()`, `ArazzoFactory`, `arazzo()`) with automatic plugin discovery |
| [php-arazzo/arazzo-document](https://php-arazzo.github.io/packages/document/installation) | `Alama\Arazzo\Document\` | Parse and validate Arazzo 1.0–1.2 YAML/JSON documents (55 core rules + plugin rules) |
| [php-arazzo/arazzo-expression](https://php-arazzo.github.io/packages/expression/installation) | `Alama\Arazzo\Expression\` | Evaluate runtime expressions, JSON Pointer, JSONPath (RFC 9535), XPath, templates, and criteria |
| [php-arazzo/arazzo-sources](https://php-arazzo.github.io/packages/sources/installation) | `Alama\Arazzo\Sources\` | Fetch, cache, and normalize OpenAPI 3.x, AsyncAPI 2.x/3.x, Arazzo, WSDL, and Protobuf specs |
| [php-arazzo/arazzo-engine](https://php-arazzo.github.io/packages/engine/architecture) | `Alama\Arazzo\Engine\` / `Runtime\` | Step state machine, request compiler, backoff policies, state stores, locks, and OpenTelemetry |
| [php-arazzo/arazzo-runner](https://php-arazzo.github.io/packages/runner/installation) | `Alama\Arazzo\Runner\` | Execute workflows synchronously (`Runner`) or durably (`AsyncRunner`) with preflight and PSR-14 events |
| [php-arazzo/arazzo-protocol-http](https://php-arazzo.github.io/packages/protocols/http-how-to) | `Alama\Arazzo\Protocol\Http\` | HTTP/OpenAPI and AsyncAPI executors, schema validation, rate limiting, outbound safety, and idempotency |
| [php-arazzo/arazzo-protocol-soap](https://php-arazzo.github.io/packages/protocols/soap-how-to) | `Alama\Arazzo\Protocol\Soap\` | WSDL normalizer, SOAP envelope executor, XSD response validation, and `step.wsdl_step` rule |
| [php-arazzo/arazzo-protocol-rpc](https://php-arazzo.github.io/packages/protocols/rpc-how-to) | `Alama\Arazzo\Protocol\Rpc\` | Protobuf normalizer, gRPC/gRPC-Web/Twirp/Connect executor, and `step.rpc_step` rule |
| [php-arazzo/arazzo-contracts](https://php-arazzo.github.io/packages/contracts/dto-and-ports-reference) | `Alama\Arazzo\Contracts\` | Shared DTOs (`ArazzoDocument`, `Workflow`, `Step`), port interfaces, policies, and plugin attributes |
| [php-arazzo/arazzo-cli](https://php-arazzo.github.io/packages/cli/installation) | `Alama\Arazzo\Cli\` | Console binary (`vendor/bin/arazzo`) with `validate`, `run`, `list-workflows`, `explain`, and `render` |

## Official Framework Bridges

Compare milestones, ports, and configuration in the [Framework Bridges Overview](https://php-arazzo.github.io/integrations/overview):

| Bridge | Namespace | Status |
|---|---|---|
| [php-arazzo/laravel-arazzo](https://php-arazzo.github.io/integrations/laravel/quickstart) | `PHPArazzo\Laravel\` | `1.0.0-alpha.1` (Active) |
| [php-arazzo/drupal-arazzo](https://php-arazzo.github.io/integrations/drupal/quickstart) | `PHPArazzo\Drupal\` + `Drupal\arazzo\` | `1.0.0-alpha.1` (Active) |
| [php-arazzo/symfony-arazzo](https://php-arazzo.github.io/integrations/symfony/installation-and-config) | `PHPArazzo\Symfony\` | `1.0.0-alpha` (Planned skeleton) |
| [php-arazzo/magento2-arazzo](https://php-arazzo.github.io/integrations/magento2/installation-and-config) | `PHPArazzo\Magento2\` | `1.0.0-alpha` (Planned skeleton) |

## Why Decouple Parsing from Execution?

Separating `document`, `expression`, `sources`, `engine`, and `runner` lets teams adopt only the layer they need:

- **CI linters and schema gates** install only `arazzo-document` (or `arazzo-cli`) without pulling HTTP clients or queue infrastructure.
- **Custom orchestrators** compose `arazzo-document`, `arazzo-expression`, and `arazzo-sources` to inspect workflows or generate code.
- **Full workflow runtimes** install `arazzo-core` so `Arazzo::make()` discovers every installed protocol plugin automatically.

## Live Execution Output

_Verified live terminal demo: Live execution of Arazzo::make() auto-discovering protocol plugins, loading petstore-workflow.arazzo.yaml, and running preflight validation._
## Where to Go Next

- Follow the 5-minute [Getting Started tutorial](./getting-started) to execute a multi-step workflow with `arazzo-core`.
- Read [Architecture & Execution Models](./architecture-and-execution) to compare synchronous `Runner` and durable `AsyncRunner`.
- Inspect [Framework Bridges Overview](https://php-arazzo.github.io/integrations/overview) for Laravel, Drupal, Symfony, and Magento 2 parity.
- Inspect [Versioning](./versioning) for PHP 8.4+ constraints and lockstep milestones.

---
Canonical page: https://php-arazzo.github.io/overview
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
