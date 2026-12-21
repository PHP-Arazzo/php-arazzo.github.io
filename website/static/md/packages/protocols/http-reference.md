<!-- Canonical URL: https://php-arazzo.github.io/packages/protocols/http-reference -->
<!-- Diátaxis mode: reference -->

# HTTP & AsyncAPI Reference

`php-arazzo/arazzo-protocol-http` registers `HttpProtocolExtension` via `#[AsProtocolPlugin]` and executes both OpenAPI HTTP steps (`HttpStepExecutor`) and AsyncAPI steps (`AsyncApiStepExecutor`).

## `Http::HttpPolicy`

Class: `Alama\Arazzo\Protocol\Http\Policy\HttpPolicy`.

| Parameter | Type | Default | Builder Method |
|---|---|---|---|
| `$strictValidation` | `bool` | `true` | `withStrictValidation(bool $strictValidation = true)` |
| `$idempotency` | `IdempotencyPolicy` | `new IdempotencyPolicy()` | `withIdempotency(IdempotencyPolicy $idempotency)` |
| `$rateLimit` | `RateLimitPolicy` | `new RateLimitPolicy()` | `withRateLimit(RateLimitPolicy $rateLimit)` |
| `$safety` | `OutboundSafetyPolicy` | `new OutboundSafetyPolicy()` | `withSafety(OutboundSafetyPolicy $safety)` |
| `$sourceOverrides` | `array<string, self>` | `[]` | `withSourceOverride(string $sourceName, self $override)` |

## `IdempotencyPolicy`

| Parameter | Type | Default | Builder Method |
|---|---|---|---|
| `$enabled` | `bool` | `false` | `withEnabled(bool $enabled = true)` / `IdempotencyPolicy::enabled()` |
| `$headerName` | `string` | `'Idempotency-Key'` | `withHeaderName(string $headerName)` |

## `RateLimitPolicy`

| Parameter | Type | Default | Builder Method |
|---|---|---|---|
| `$requestsPerSecond` | `?float` | `null` (unlimited) | `withRateLimit(?float $rps, int $burst = 1)` |
| `$burst` | `int` | `1` | `withRateLimit(?float $rps, int $burst = 1)` |
| `$maxConcurrent` | `int` | `4` | `withMaxConcurrent(int $maxConcurrent)` |
| `$scope` | `RateLimitScope` | `RateLimitScope::Host` (`'host'`) | `withScope(RateLimitScope\|string $scope)` (`host` or `run`) |
| `$failFast` | `bool` | `false` | `withFailFast(bool $failFast = true)` |

## `NetworkPolicy` (inside `OutboundSafetyPolicy`)

| Parameter | Type | Default | Builder Method |
|---|---|---|---|
| `$allowedSchemes` | `string[]` | `['http', 'https']` | `withAllowedSchemes(array $schemes)` |
| `$allowedHosts` | `string[]` | `[]` (allow all unless denied) | `withAllowedHosts(array $hosts)` |
| `$deniedHosts` | `string[]` | `[]` | `withDeniedHosts(array $hosts)` |
| `$blockLinkLocal` | `bool` | `true` | `withBlockLinkLocal(bool $block = true)` |
| `$blockPrivateNetworks` | `bool` | `false` | `withBlockPrivateNetworks(bool $block = true)` |

## `RedirectPolicy` and `TransferPolicy` (inside `OutboundSafetyPolicy`)

| Policy | Parameter | Type | Default | Builder Method |
|---|---|---|---|---|
| `RedirectPolicy` | `$maxRedirects` | `int` | `10` | `withMaxRedirects(int $maxRedirects)` |
| `RedirectPolicy` | `$allowDowngrade` | `bool` | `false` | `withAllowDowngrade(bool $allow = true)` |
| `TransferPolicy` | `$maxResponseBytes` | `int` | `10485760` (10 MiB) | `withMaxResponseBytes(int $bytes)` |
| `TransferPolicy` | `$connectTimeout` | `float` | `10.0` seconds | `withConnectTimeout(float $seconds)` |
| `TransferPolicy` | `$totalTimeout` | `float` | `30.0` seconds | `withTotalTimeout(float $seconds)` |

## Live Execution Output

_Verified live terminal demo: Live execution inspecting default constants across all 7 HTTP policy classes._

---
Canonical page: https://php-arazzo.github.io/packages/protocols/http-reference
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
