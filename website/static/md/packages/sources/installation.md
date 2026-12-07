<!-- Canonical URL: https://php-arazzo.github.io/packages/sources/installation -->
<!-- Diátaxis mode: reference -->

# Installation

`php-arazzo/arazzo-sources` fetches, caches, and normalizes OpenAPI 3.0/3.1, AsyncAPI 2.x/3.x, Arazzo, WSDL, and Protobuf source descriptions.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-sources` |
| PSR-4 namespace | `Alama\Arazzo\Sources\` |
| PHP requirement | `^8.4` |
| Direct monorepo dependencies | `php-arazzo/arazzo-contracts`, `php-arazzo/arazzo-document`, `php-arazzo/arazzo-expression` |
| Facade entry point | `Alama\Arazzo\Sources\Sources::make()` |
| Supported HTTP client standard | PSR-18 (`ClientInterface`) + PSR-17 (`RequestFactoryInterface`) |

## Install via Composer

```bash
composer require php-arazzo/arazzo-sources:^1.0.0-alpha.1
```

## Optional Protocol Normalizers

| Package | Adds Normalizer For |
|---|---|
| `php-arazzo/arazzo-protocol-soap` | WSDL 1.1/2.0 (`WsdlSourceNormalizer`) |
| `php-arazzo/arazzo-protocol-rpc` | Protobuf `.proto` (`ProtoSourceNormalizer`) |

## Related Pages

- [Quickstart (Tutorial)](./quickstart)
- [Usage (How-To)](./usage)
- [Supported Formats (Reference)](./supported-formats)

---
Canonical page: https://php-arazzo.github.io/packages/sources/installation
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
