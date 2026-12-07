<!-- Canonical URL: https://php-arazzo.github.io/packages/protocols/rpc-reference -->
<!-- Diátaxis mode: reference -->

# Protobuf RPC Reference

`php-arazzo/arazzo-protocol-rpc` parses `.proto` source descriptions, encodes and decodes wire payloads, and executes unary RPC calls across four HTTP wire profiles.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-protocol-rpc` |
| PSR-4 namespace | `Alama\Arazzo\Protocol\Rpc\` |
| Protocol plugin class | `Alama\Arazzo\Protocol\Rpc\Plugins\Protocol\RpcProtocolExtension` |
| Auto-discovered validation rule | `step.rpc_step` (`RpcStepRule`) |
| Supported source type | `SourceType::Protobuf` (`type: protobuf`) |

## Wire Profiles (`Rpc::RpcWireProfile`)

Enum: `Alama\Arazzo\Protocol\Rpc\Protocol\RpcWireProfile`.

| Enum Case | Backing Value | Framed Messages | Protocol Family |
|---|---|---|---|
| `RpcWireProfile::Grpc` | `'grpc'` | Yes (5-byte length prefix) | Standard gRPC over HTTP/2 |
| `RpcWireProfile::GrpcWeb` | `'grpc-web'` | Yes (5-byte length prefix) | Browser-compatible gRPC-Web |
| `RpcWireProfile::Twirp` | `'twirp'` | No | Twirp JSON/Protobuf over HTTP |
| `RpcWireProfile::Connect` | `'connect'` | No (unary) | Connect RPC over HTTP |

Each enum case exposes `requestContentType(): string`, `framesMessages(): bool`, `statusIsInteger(): bool`, and `statusHeaders(): array`.

## Core Components

| Class | Responsibility |
|---|---|
| `RpcProtocolExtension` | Registers `RpcOperationExecutor` and `ProtoSourceNormalizer` with `ProtocolBindings`. |
| `ProtoSourceNormalizer` | Parses `.proto` files via `ProtoTokenizer` and `ProtoParser` into normalized RPC operations. |
| `ProtobufOperationResolver` | Resolves service and method descriptors from normalized Protobuf sources. |
| `RpcMessageCodec` | Encodes and decodes Protobuf binary and JSON frames using `RpcFieldBag`. |
| `RpcRequestBuilder` | Builds PSR-7 HTTP requests matching the active `RpcWireProfile`. |
| `RpcOperationExecutor` | Executes RPC steps over PSR-18 transport and extracts response fields. |
| `RpcFailureMapper` | Translates gRPC/Twirp/Connect status headers and error bodies into `RpcExecutionException`. |

## Exceptions

| Exception | Parent | Trigger |
|---|---|---|
| `ProtoSyntaxException` | `InvalidArgumentException` | Invalid `.proto` syntax during tokenization or parsing. |
| `ProtobufResolutionException` | `EngineException` | Target RPC service or method missing from source description. |
| `RpcCodecException` | `EngineException` | Message serialization, framing, or decoding failure. |
| `RpcExecutionException` | `ExecutionException` | Non-OK RPC status code or transport error. |

## Live Execution Output

_Verified live terminal demo: Live execution inspecting all 4 RpcWireProfile cases, headers, and RpcProtocolExtension registration._

---
Canonical page: https://php-arazzo.github.io/packages/protocols/rpc-reference
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
