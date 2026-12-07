---
title: Overview
description: Architecture and packages of the php-arazzo ecosystem for PHP 8.4+
---

# Overview

`php-arazzo` is an independent PHP 8.4+ implementation of the [Arazzo Specification](https://spec.openapis.org/arazzo/latest.html) (versions **1.0.x**, **1.1.x**, and **1.2.x**). It describes multi-step API workflows across OpenAPI, AsyncAPI, SOAP/WSDL, and Protobuf RPC services.

All packages live in the [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) monorepo under the `Alama\Arazzo\` PSR-4 namespace. For Laravel integration, see [`PHP-Arazzo/laravel-arazzo`](https://github.com/PHP-Arazzo/laravel-arazzo).

## Architecture

```mermaid
flowchart LR
    subgraph Contracts ["Shared Contracts"]
        contracts["arazzo-contracts<br/>DTOs, Interfaces, Policies"]
    end

    subgraph Foundation ["Parsing & Expressions"]
        doc["arazzo-document<br/>Parser & Validator"]
        expr["arazzo-expression<br/>Expressions, Selectors & Criteria"]
    end

    subgraph Resolution ["Source Resolution"]
        src["arazzo-sources<br/>Fetch & Normalize Specs"]
    end

    subgraph Execution ["Workflow Execution"]
        eng["arazzo-engine<br/>State Machine, Retries & Telemetry"]
        run["arazzo-runner<br/>Runner & AsyncRunner"]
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
```

## Packages

Every package requires **PHP `^8.4`** and uses Composer vendor `php-arazzo/`:

| Composer package | Namespace | Purpose | Docs |
|---|---|---|---|
| `php-arazzo/arazzo-document` | `Alama\Arazzo\Document\` | Parse and validate Arazzo 1.0–1.2 YAML/JSON documents (55 built-in rules + auto-discovered plugin rules) | [document docs](/packages/document/installation) |
| `php-arazzo/arazzo-expression` | `Alama\Arazzo\Expression\` | Evaluate Arazzo runtime expressions, JSON Pointer, JSONPath (RFC 9535), XPath, templates, and criteria | [expression docs](/packages/expression/installation) |
| `php-arazzo/arazzo-sources` | `Alama\Arazzo\Sources\` | Fetch, cache, and normalize OpenAPI 3.0/3.1, AsyncAPI 2.x/3.x, Arazzo, WSDL, and Protobuf sources | [sources docs](/packages/sources/installation) |
| `php-arazzo/arazzo-runner` | `Alama\Arazzo\Runner\` | Execute workflows synchronously (`Runner`) or durably (`AsyncRunner`) with preflight, retries, and PSR-14 events | [runner docs](/packages/runner/installation) |
| `php-arazzo/arazzo-cli` | `Alama\Arazzo\Cli\` | Console binary (`vendor/bin/arazzo`) with `validate`, `run`, `list-workflows`, `explain`, and `render` | [cli docs](/packages/cli/installation) |
| `php-arazzo/arazzo-core` | `Alama\Arazzo\` | Umbrella composition root (`Arazzo::make()`, `ArazzoFactory`, `arazzo()`) with automatic `#[AsProtocolPlugin]` discovery | [runner quickstart](/packages/runner/quickstart) |
| `php-arazzo/arazzo-protocol-http` | `Alama\Arazzo\Protocol\Http\` | HTTP/OpenAPI and AsyncAPI step executors, schema validation, rate limiting, and idempotency | [protocol setup](/packages/runner/protocol-setup) |
| `php-arazzo/arazzo-protocol-soap` | `Alama\Arazzo\Protocol\Soap\` | SOAP/WSDL normalizer, executor, XSD response validator, and `step.wsdl_step` validation rule | [protocol setup](/packages/runner/protocol-setup) |
| `php-arazzo/arazzo-protocol-rpc` | `Alama\Arazzo\Protocol\Rpc\` | Protobuf normalizer, gRPC/gRPC-Web/Twirp/Connect executor, and `step.rpc_step` validation rule | [protocol setup](/packages/runner/protocol-setup) |
| `php-arazzo/arazzo-contracts` | `Alama\Arazzo\Contracts\` | Shared DTOs (`ArazzoDocument`, `Workflow`, `Step`), port interfaces, policies, and plugin discovery attributes | — |
| `php-arazzo/arazzo-engine` | `Alama\Arazzo\Engine\` / `Runtime\` | Step state machine, request compiler, retry/backoff policy, state stores, locks, and OpenTelemetry tracer | — |

## Zero-config Entry Point (`arazzo-core`)

If you want to parse, validate, resolve sources, and execute workflows without manually wiring executors, install `php-arazzo/arazzo-core` and use `Arazzo::make()` (or the `arazzo()` helper):

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;

try {
    $arazzo = Arazzo::make();

    $document = $arazzo->document()->load('workflow.arazzo.yaml');
    $result = $arazzo->runner()->run($document, 'loginFlow', [
        'username' => 'alice',
        'password' => 'secret',
    ]);

    echo $result->status->value . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

`Arazzo::make()` automatically discovers every installed `#[AsProtocolPlugin]` package. It includes HTTP/OpenAPI and AsyncAPI by default, and activates SOAP and RPC automatically when you install `arazzo-protocol-soap` or `arazzo-protocol-rpc`.

## Live Execution Output

![Live execution of `Arazzo::make()` auto-discovering protocol plugins, loading petstore-workflow.arazzo.yaml, and running preflight validation](/img/demos/overview-arazzo-core.gif)

## Versioning

All 11 packages currently share the `1.0.0-alpha.1` pre-release version. See [Versioning](./versioning) for details on stability and monorepo installation.
