---
title: Installation
description: Install php-arazzo/arazzo-cli for validating, inspecting, rendering, and running Arazzo workflows
---

# Installing `arazzo-cli`

`php-arazzo/arazzo-cli` provides the `vendor/bin/arazzo` console binary for validating, inspecting, rendering, and executing Arazzo 1.0–1.2 workflows from the terminal.

## Requirements

- **PHP `^8.4`**
- Composer

## Install

```bash
composer require php-arazzo/arazzo-cli
```

Verify the binary is available:

```bash
vendor/bin/arazzo --version
vendor/bin/arazzo list
```

## Automatic Protocol Plugin Discovery

`arazzo-cli` boots via `Arazzo::make()`, which automatically discovers every installed `#[AsProtocolPlugin]` package through Composer's `extra.arazzo.plugins` metadata:

- **HTTP / OpenAPI 3.0 & 3.1 + AsyncAPI 2.x & 3.x** — bundled automatically via `php-arazzo/arazzo-protocol-http`.
- **SOAP / WSDL** — add `php-arazzo/arazzo-protocol-soap` to automatically enable WSDL source normalization, `step.wsdl_step` validation, and SOAP execution in `validate` and `run`:

```bash
composer require php-arazzo/arazzo-protocol-soap
```

- **Protobuf RPC (gRPC, gRPC-Web, Twirp, Connect)** — add `php-arazzo/arazzo-protocol-rpc` to automatically enable `.proto` source normalization, `step.rpc_step` validation, and RPC execution in `validate` and `run`:

```bash
composer require php-arazzo/arazzo-protocol-rpc
```

No extra configuration file is required to wire protocol plugins into the CLI.

## Global Options

Every command inherits Symfony Console options plus the global working-directory flag:

| Flag | Description |
|---|---|
| `-d, --working-dir=DIR` | Switch to `DIR` before running the command (useful when resolving relative `file://` source paths). |
| `-v \| -vv \| -vvv` | Increase output verbosity. |
| `-q, --quiet` | Suppress non-error output. |
| `-V, --version` | Print the CLI version (`arazzo 1.0.0-alpha`). |
| `-h, --help` | Display help for any command. |

## Next Steps

- [Quickstart](./quickstart) — validate, explain, render, and run your first workflow.
- [Commands Reference](./commands) — every command, flag, exit code, and validator config option.
