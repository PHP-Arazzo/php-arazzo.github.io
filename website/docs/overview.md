---
title: Overview
description: C4 architecture and package map of the php-arazzo ecosystem for PHP 8.4+
diataxis: explanation
---

# Overview

`php-arazzo` is an independent PHP 8.4+ implementation of the [Arazzo Specification](https://spec.openapis.org/arazzo/latest.html) for versions **1.0.x**, **1.1.x**, and **1.2.x**. It parses, validates, resolves, and executes multi-step API workflows across OpenAPI, AsyncAPI, SOAP/WSDL, and Protobuf RPC services.

All 11 core packages live in the [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) monorepo under the `Alama\Arazzo\` PSR-4 namespace. The Laravel bridge lives in [`PHP-Arazzo/laravel-arazzo`](https://github.com/PHP-Arazzo/laravel-arazzo) under `Alama\Arazzo\Laravel\`.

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

    subgraph Entry ["Entry Points & Integrations"]
        core["arazzo-core<br/>Arazzo::make() & arazzo()"]
        cli["arazzo-cli<br/>vendor/bin/arazzo"]
        laravel["laravel-arazzo<br/>Queues, Redis Locks, Eloquent, Webhooks"]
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
```

## Ecosystem Package Map

Every monorepo package requires **PHP `^8.4`** and uses Composer vendor `php-arazzo/`.

| Package | Namespace | Role | Documentation |
|---|---|---|---|
| [php-arazzo/arazzo-core](/packages/core/quickstart) | `Alama\Arazzo\` | Composition root (`Arazzo::make()`, `ArazzoFactory`, `arazzo()`) with automatic plugin discovery | [core docs](/packages/core/quickstart) |
| [php-arazzo/arazzo-document](/packages/document/installation) | `Alama\Arazzo\Document\` | Parse and validate Arazzo 1.0–1.2 YAML/JSON documents (55 core rules + plugin rules) | [document docs](/packages/document/installation) |
| [php-arazzo/arazzo-expression](/packages/expression/installation) | `Alama\Arazzo\Expression\` | Evaluate runtime expressions, JSON Pointer, JSONPath (RFC 9535), XPath, templates, and criteria | [expression docs](/packages/expression/installation) |
| [php-arazzo/arazzo-sources](/packages/sources/installation) | `Alama\Arazzo\Sources\` | Fetch, cache, and normalize OpenAPI 3.x, AsyncAPI 2.x/3.x, Arazzo, WSDL, and Protobuf specs | [sources docs](/packages/sources/installation) |
| [php-arazzo/arazzo-engine](/packages/engine/architecture) | `Alama\Arazzo\Engine\` / `Runtime\` | Step state machine, request compiler, backoff policies, state stores, locks, and OpenTelemetry | [engine docs](/packages/engine/architecture) |
| [php-arazzo/arazzo-runner](/packages/runner/installation) | `Alama\Arazzo\Runner\` | Execute workflows synchronously (`Runner`) or durably (`AsyncRunner`) with preflight and PSR-14 events | [runner docs](/packages/runner/installation) |
| [php-arazzo/arazzo-protocol-http](/packages/protocols/http-how-to) | `Alama\Arazzo\Protocol\Http\` | HTTP/OpenAPI and AsyncAPI executors, schema validation, rate limiting, outbound safety, and idempotency | [protocol-http docs](/packages/protocols/http-how-to) |
| [php-arazzo/arazzo-protocol-soap](/packages/protocols/soap-how-to) | `Alama\Arazzo\Protocol\Soap\` | WSDL normalizer, SOAP envelope executor, XSD response validator, and `step.wsdl_step` rule | [protocol-soap docs](/packages/protocols/soap-how-to) |
| [php-arazzo/arazzo-protocol-rpc](/packages/protocols/rpc-how-to) | `Alama\Arazzo\Protocol\Rpc\` | Protobuf normalizer, gRPC/gRPC-Web/Twirp/Connect executor, and `step.rpc_step` rule | [protocol-rpc docs](/packages/protocols/rpc-how-to) |
| [php-arazzo/arazzo-contracts](/packages/contracts/dto-and-ports-reference) | `Alama\Arazzo\Contracts\` | Shared DTOs (`ArazzoDocument`, `Workflow`, `Step`), port interfaces, policies, and plugin attributes | [contracts docs](/packages/contracts/dto-and-ports-reference) |
| [php-arazzo/arazzo-cli](/packages/cli/installation) | `Alama\Arazzo\Cli\` | Console binary (`vendor/bin/arazzo`) with `validate`, `run`, `list-workflows`, `explain`, and `render` | [cli docs](/packages/cli/installation) |
| [alama/laravel-arazzo](/packages/laravel/quickstart) | `Alama\Arazzo\Laravel\` | Laravel service providers, Eloquent stores, Redis hot state and locks, queue driver, and webhook resume | [laravel-arazzo docs](/packages/laravel/quickstart) |

## Why Decouple Parsing from Execution?

Separating `document`, `expression`, `sources`, `engine`, and `runner` lets teams adopt only the layer they need:

- **CI linters and schema gates** install only `arazzo-document` (or `arazzo-cli`) without pulling HTTP clients or queue infrastructure.
- **Custom orchestrators** compose `arazzo-document`, `arazzo-expression`, and `arazzo-sources` to inspect workflows or generate code.
- **Full workflow runtimes** install `arazzo-core` so `Arazzo::make()` discovers every installed protocol plugin automatically.

## Live Execution Output

![Live execution of `Arazzo::make()` auto-discovering protocol plugins, loading petstore-workflow.arazzo.yaml, and running preflight validation](/img/demos/overview-arazzo-core.gif)

## Where to Go Next

- Follow the 5-minute [Getting Started tutorial](./getting-started) to execute a multi-step workflow with `arazzo-core`.
- Read [Architecture & Execution Models](./architecture-and-execution) to compare synchronous `Runner` and durable `AsyncRunner`.
- Inspect [Versioning](./versioning) for PHP 8.4+ constraints and monorepo installation.
