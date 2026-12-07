<!-- Canonical URL: https://php-arazzo.github.io/packages/cli/installation -->
<!-- Diátaxis mode: reference -->

# Installation

`php-arazzo/arazzo-cli` ships the `vendor/bin/arazzo` console binary for validating, inspecting, rendering, and executing Arazzo 1.0–1.2 workflows from the terminal or CI.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-cli` |
| PSR-4 namespace | `Alama\Arazzo\Cli\` |
| Binary path | `vendor/bin/arazzo` |
| PHP requirement | `^8.4` |
| Commands | `validate`, `run`, `list-workflows`, `explain`, `render` |
| Automatic protocol support | HTTP/OpenAPI and AsyncAPI work by default. SOAP and RPC load automatically when installed. |

## Install via Composer

Install in a project:

```bash
composer require php-arazzo/arazzo-cli:^1.0.0-alpha.1
```

Or install as a dev dependency for CI linting:

```bash
composer require --dev php-arazzo/arazzo-cli:^1.0.0-alpha.1
```

## Optional Protocol Plugins

| Package | Enables in `vendor/bin/arazzo` |
|---|---|
| `php-arazzo/arazzo-protocol-soap` | WSDL source resolution, `step.wsdl_step` linting, and SOAP execution |
| `php-arazzo/arazzo-protocol-rpc` | Protobuf `.proto` resolution, `step.rpc_step` linting, and gRPC/Twirp/Connect execution |

## Smoke Test

```bash
vendor/bin/arazzo --version
vendor/bin/arazzo list
```

## Related Pages

- [Quickstart (Tutorial)](./quickstart)
- [Commands Reference](./commands)

---
Canonical page: https://php-arazzo.github.io/packages/cli/installation
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
