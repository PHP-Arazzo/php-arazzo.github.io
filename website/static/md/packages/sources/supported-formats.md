<!-- Canonical URL: https://php-arazzo.github.io/packages/sources/supported-formats -->
<!-- Diátaxis mode: reference -->

# Supported Formats

`php-arazzo/arazzo-sources` recognizes six `Alama\Arazzo\Contracts\Spec\Enum\SourceType` values: `openapi`, `arazzo`, `asyncapi`, `wsdl`, `protobuf`, and `graphql`.

## Built-In Normalizers (`php-arazzo/arazzo-sources`)

| Format | `sourceDescriptions[].type` | Supported Versions | Normalizer Class |
|---|---|---|---|
| OpenAPI 3.0 | `openapi` | `3.0.x` | `OpenApi30Normalizer` |
| OpenAPI 3.1 | `openapi` | `3.1.x` | `OpenApi31Normalizer` |
| AsyncAPI 2.x | `asyncapi` | `2.x` | `AsyncApi20Normalizer` |
| AsyncAPI 3.x | `asyncapi` | `3.x` | `AsyncApi30Normalizer` |
| Nested Arazzo | `arazzo` | `1.0.x`, `1.1.x`, `1.2.x` | Native YAML/JSON decoder |

> **WARNING — Swagger 2.0 unsupported**
> `arazzo-sources` rejects OpenAPI and Swagger `2.0` documents with `Alama\Arazzo\Sources\Exceptions\UnsupportedSourceVersionException`. Convert Swagger 2.0 specs to OpenAPI 3.0 or 3.1 before referencing them in Arazzo.
## Live Execution Output

_Verified live terminal demo: Live execution of normalizing OpenAPI, AsyncAPI, WSDL, and Protobuf sources, plus rejecting Swagger 2.0._
## Protocol Plugin Normalizers

Optional protocol packages supply format normalizers that `Arazzo::make()` discovers automatically (or register manually with `Sources::withNormalizer()`):

| Format | `sourceDescriptions[].type` | Package | Normalizer Class |
|---|---|---|---|
| WSDL / SOAP | `wsdl` | `php-arazzo/arazzo-protocol-soap` | `Alama\Arazzo\Protocol\Soap\Normalizer\WsdlSourceNormalizer` |
| Protobuf `.proto` | `protobuf` | `php-arazzo/arazzo-protocol-rpc` | `Alama\Arazzo\Protocol\Rpc\Normalizer\ProtoSourceNormalizer` |

## `Sources::FetchPolicy`

Class: `Alama\Arazzo\Sources\Policy\FetchPolicy`.

| Parameter | Type | Default | Builder Method |
|---|---|---|---|
| `$connectTimeout` | `float` | `2.0` seconds | `withConnectTimeout(float $seconds)` |
| `$timeout` | `float` | `5.0` seconds | `withTimeout(float $seconds)` |
| `$maxBytes` | `int` | `5242880` (5 MiB) | `withMaxBytes(int $maxBytes)` |
| `$allowedSchemes` | `string[]` | `['http', 'https', 'file']` | `withAllowedSchemes(array $schemes)` |
| `$strictReachability` | `bool` | `false` | `withStrictReachability(bool $strict)` |

## Automatic Type Inference Rules

| Top-Level Spec Key | Inferred `SourceType` |
|---|---|
| `openapi` or `swagger` | `openapi` |
| `arazzo` | `arazzo` |
| `asyncapi` | `asyncapi` |
| WSDL / `.proto` | Always declare `type: wsdl` or `type: protobuf` explicitly |

---
Canonical page: https://php-arazzo.github.io/packages/sources/supported-formats
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
