---
title: Supported Formats
description: API specification formats and versions normalized by php-arazzo/arazzo-sources and protocol plugins
---

# Supported Formats

`php-arazzo/arazzo-sources` recognizes six `Alama\Arazzo\Contracts\Spec\Enum\SourceType` values: `openapi`, `arazzo`, `asyncapi`, `wsdl`, `protobuf`, and `graphql`.

## Built-in Normalizers (`php-arazzo/arazzo-sources`)

| Format | `sourceDescriptions[].type` | Supported Versions | Normalizer Class |
|---|---|---|---|
| OpenAPI 3.0 | `openapi` | `3.0.x` | `OpenApi30Normalizer` |
| OpenAPI 3.1 | `openapi` | `3.1.x` | `OpenApi31Normalizer` |
| AsyncAPI 2.x | `asyncapi` | `2.x` | `AsyncApi20Normalizer` |
| AsyncAPI 3.x | `asyncapi` | `3.x` | `AsyncApi30Normalizer` |
| Nested Arazzo | `arazzo` | `1.0.x`, `1.1.x`, `1.2.x` | Decoded natively as YAML/JSON |

:::warning Swagger 2.0 unsupported
`arazzo-sources` detects and rejects OpenAPI / Swagger `2.0` documents with `Alama\Arazzo\Sources\Exceptions\UnsupportedSourceVersionException`. Convert Swagger 2.0 specs to OpenAPI 3.0+ before referencing them in an Arazzo document.
:::

## Live Execution Output

![Live execution of normalizing OpenAPI, AsyncAPI, WSDL, and Protobuf sources, plus rejecting Swagger 2.0](/img/demos/sources-formats-normalize.gif)

## Protocol Plugin Normalizers

Optional protocol packages supply additional format normalizers. `Arazzo::make()` registers them automatically, or you can register them explicitly via `Sources::withNormalizer()`:

| Format | `sourceDescriptions[].type` | Package | Normalizer Class |
|---|---|---|---|
| WSDL / SOAP | `wsdl` | `php-arazzo/arazzo-protocol-soap` | `Alama\Arazzo\Protocol\Soap\Normalizer\WsdlSourceNormalizer` |
| Protobuf `.proto` | `protobuf` | `php-arazzo/arazzo-protocol-rpc` | `Alama\Arazzo\Protocol\Rpc\Normalizer\ProtoSourceNormalizer` |

## Automatic Type Inference

If a `sourceDescriptions` entry omits `type`, `SourceDescription::inferFromContent()` inspects top-level keys (`openapi`/`swagger` → `openapi`, `arazzo` → `arazzo`, `asyncapi` → `asyncapi`). For WSDL and Protobuf sources, always declare `type: wsdl` or `type: protobuf` explicitly.
