<!-- Canonical URL: https://php-arazzo.github.io/packages/core/reference -->
<!-- Diátaxis mode: reference -->

# Core Reference

`php-arazzo/arazzo-core` is the composition root that discovers installed `#[AsProtocolPlugin]` extensions and builds configured facades for every layer.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-core` |
| PSR-4 namespace | `Alama\Arazzo\` |
| PHP requirement | `^8.4` |
| Direct monorepo dependencies | `arazzo-contracts`, `arazzo-document`, `arazzo-engine`, `arazzo-expression`, `arazzo-protocol-http`, `arazzo-runner`, `arazzo-sources` |
| Entry points | `Arazzo::make()`, `Arazzo::getFacadeRoot()`, global `arazzo()` |

## `Arazzo` Static API

Class: `Alama\Arazzo\Arazzo`.

| Method | Return Type | Behavior |
|---|---|---|
| `Arazzo::make()` | `ArazzoFactory` | Creates a fresh `ArazzoFactory` with auto-discovered `#[AsProtocolPlugin]` extensions. |
| `Arazzo::getFacadeRoot()` | `ArazzoFactory` | Returns the process-wide shared `ArazzoFactory` singleton. |
| `Arazzo::swap(ArazzoFactory $factory)` | `void` | Replaces the shared facade root (useful in tests and DI containers). |
| `Arazzo::reset()` | `void` | Clears the cached facade root so the next call rebuilds defaults. |

## `ArazzoFactory` Builders

Class: `Alama\Arazzo\ArazzoFactory`.

Every `with*()` method returns a new `ArazzoFactory` instance without mutating the original.

| Method | Parameter | Purpose |
|---|---|---|
| `withExtension(ProtocolExtensionInterface $extension)` | Custom or explicit protocol plugin | Adds or overrides a protocol extension. |
| `withTransport(TransportContext $transport)` | PSR-18 client + PSR-17 factories + optional correlation registry | Overrides outbound HTTP transport across `sources` and protocol plugins. |
| `withObservability(ObservabilityContext $observability)` | PSR-3 logger, PSR-14 dispatcher, PSR-20 clock, OTel tracer | Wires logging, events, time, and tracing across all subsystems. |
| `withProtocolPolicy(object $policy)` | Typed policy object (for example, `HttpPolicy`) | Registers a protocol-specific policy in `ProtocolPolicies`. |
| `withSources(SourcesInterface $sources)` | Custom `SourcesInterface` instance | Replaces the default source resolver and fetcher. |

## `ArazzoFactory` Accessors

| Method | Return Type | Subsystem |
|---|---|---|
| `document()` | `Alama\Arazzo\Document\Document` | Parser and 72-rule validator |
| `expression()` | `Alama\Arazzo\Expression\Expression` | Runtime expressions, selectors, and criteria |
| `sources()` | `Alama\Arazzo\Contracts\Interfaces\SourcesInterface` | Spec fetcher and normalizers |
| `runner()` | `Alama\Arazzo\Runner\Runner` | Synchronous workflow runner |
| `asyncRunner()` | `Alama\Arazzo\Runner\AsyncRunner` | Durable queue-driven workflow runner |

## Live Execution Output

_Verified live terminal demo: Live execution inspecting ArazzoFactory immutable builders and auto-discovered protocol extensions._

---
Canonical page: https://php-arazzo.github.io/packages/core/reference
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
