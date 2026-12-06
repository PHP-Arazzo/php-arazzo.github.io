---
title: Installation
description: Install php-arazzo/arazzo-core or php-arazzo/arazzo-runner with protocol plugins for executing Arazzo workflows
---

# Installing `arazzo-runner`

There are two ways to install the execution stack depending on whether you want zero-config protocol discovery or minimal standalone wiring.

## Requirements

- **PHP `^8.4`**
- Composer

## Option 1: Umbrella Package (`php-arazzo/arazzo-core`) — Recommended

`php-arazzo/arazzo-core` bundles `arazzo-document`, `arazzo-expression`, `arazzo-sources`, `arazzo-engine`, `arazzo-runner`, and `arazzo-protocol-http`, and provides `Arazzo::make()` (and the `arazzo()` helper) with automatic `#[AsProtocolPlugin]` discovery:

```bash
composer require php-arazzo/arazzo-core
```

Add optional protocol plugins as needed — `Arazzo::make()` discovers them automatically:

```bash
composer require php-arazzo/arazzo-protocol-soap   # SOAP / WSDL
composer require php-arazzo/arazzo-protocol-rpc    # gRPC, gRPC-Web, Twirp, Connect
```

## Option 2: Standalone Runner + Explicit Protocols

If you want to assemble `Alama\Arazzo\Runner\Runner` manually without `arazzo-core`:

```bash
composer require php-arazzo/arazzo-runner php-arazzo/arazzo-protocol-http
```

Verify the installation:

```bash
php -r "require 'vendor/autoload.php'; echo class_exists(\Alama\Arazzo\Runner\Runner::class) ? 'OK' : 'missing';"
```

## Next Steps

- [Quickstart](./quickstart) — execute your first workflow in PHP 8.4.
- [Usage](./usage) — `ExecutionPolicy`, `SourcePolicy`, `Credential`, `AsyncRunner`, and PSR-14 events.
- [Protocol Setup](./protocol-setup) — wiring HTTP/OpenAPI, AsyncAPI, SOAP, and RPC protocols.
