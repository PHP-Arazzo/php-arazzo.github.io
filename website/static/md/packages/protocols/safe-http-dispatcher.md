<!-- Canonical URL: https://php-arazzo.github.io/packages/protocols/safe-http-dispatcher -->
<!-- Diátaxis mode: reference -->

# Safe HTTP Dispatcher — Non-Guzzle PSR-18 Client Limitations

`SafeHttpDispatcher` enforces outbound safety bounds (SSRF, redirect loops, TLS downgrade refusal, credential stripping, response-size caps) and socket timeouts on every hop.

## Default total request timeout

When a step or `SourcePolicy` omits `timeoutSeconds`, `SafeHttpDispatcher` applies a **finite default total timeout** of `TransferPolicy::DEFAULT_TOTAL_TIMEOUT` (30 seconds) as Guzzle's `timeout` option. It also sets `connect_timeout` (default 10 seconds).

An explicit step or source `timeoutSeconds` always wins over the default, and `totalTimeout` must be `>= connectTimeout` (a `TransferPolicy` construction invariant, enforced by `InvalidHttpPolicyException::totalBelowConnectTimeout()`).

## Non-Guzzle PSR-18 clients

PSR-18 (`Psr\Http\Client\ClientInterface`) has no standard way to set per-request timeouts, redirects, or stream caps on the request itself. `SafeHttpDispatcher` can only enforce these through Guzzle-specific request options, so behavior depends on the client type:

| Client | Default total timeout enforced | Redirect policy enforced | Response-size cap enforced |
|---|---|---|---|
| Guzzle (`GuzzleClientInterface`) | ✅ Yes (default 30s, overridable) | ✅ Yes (manual `Location` hop loop) | ✅ Yes (chunked stream read) |
| Non-Guzzle PSR-18 | ❌ No | ❌ No (bypassed) | ✅ Yes (terminal response only) |

### Timeout — rejected unless explicitly supplied

A non-Guzzle client cannot enforce request timeouts. `SafeHttpDispatcher` rejects dispatch when both the step and `SourcePolicy` omit `timeoutSeconds`:

```php
throw HttpPolicyViolationException::nonGuzzleCannotEnforceTimeout($url);
```

Code: `transport.non_guzzle_timeout_unsupported`.

To dispatch through a non-Guzzle client, supply an explicit `timeoutSeconds` on the step flow or source policy:

```php
$step->flow = new StepFlow(timeout: 5000); // 5 seconds, milliseconds
// or
SourcePolicy::default()->withTimeoutSeconds(5.0);
```

When you supply an explicit timeout, `SafeHttpDispatcher` allows the non-Guzzle client. Your client implementation must enforce that timeout.

### Redirects — dispatcher isolation bypassed

`SafeHttpDispatcher` manually follows `Location` hops (up to `RedirectPolicy::maxRedirects`), refusing HTTPS→HTTP downgrades and stripping `Authorization`/`Cookie`/`Proxy-Authorization` on cross-origin hops. A non-Guzzle client that **auto-follows redirects internally** returns only the final response. The dispatcher never sees intermediate status codes and cannot enforce redirect limits, downgrade refusal, or credential stripping.

Use a Guzzle client (the default from `HttpProtocol::make()`) when your workflow requires dispatcher-level redirect isolation.

### Response-size cap — still enforced

The terminal response still passes through `OutboundSafetyGuard::enforceResponseCap()`. It reads the body in bounded chunks and throws `HttpPolicyViolationException::responseTooLarge` past `TransferPolicy::maxResponseBytes` (default 10 MiB).

## See also

- [HTTP & AsyncAPI Reference](../protocols/http-reference) — all policy classes and defaults.
- `SafeHttpDispatcher` source — `@internal`, not part of the advertised contract.

---
Canonical page: https://php-arazzo.github.io/packages/protocols/safe-http-dispatcher
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
