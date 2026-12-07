<!-- Canonical URL: https://php-arazzo.github.io/packages/protocols/http-how-to -->
<!-- Diátaxis mode: how-to -->

# HTTP & AsyncAPI How-To

Configure `php-arazzo/arazzo-protocol-http` to enforce outbound network safety, rate limiting, response size caps, and deterministic `Idempotency-Key` headers across OpenAPI and AsyncAPI steps.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-core` (includes `php-arazzo/arazzo-protocol-http`) installed.

## 1. Lock Down Outbound Network Safety and Redirects

1. Configure `NetworkPolicy` to block private CIDRs and allow only explicit hosts.
2. Configure `RedirectPolicy` and `TransferPolicy` to block HTTPS downgrades and cap response payloads.
3. Combine them inside `OutboundSafetyPolicy` and attach to `HttpPolicy`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Protocol\Http\Policy\HttpPolicy;
use Alama\Arazzo\Protocol\Http\Policy\NetworkPolicy;
use Alama\Arazzo\Protocol\Http\Policy\OutboundSafetyPolicy;
use Alama\Arazzo\Protocol\Http\Policy\RedirectPolicy;
use Alama\Arazzo\Protocol\Http\Policy\TransferPolicy;

try {
    $safety = OutboundSafetyPolicy::default()
        ->withNetwork(
            NetworkPolicy::default()
                ->withAllowedSchemes(['https'])
                ->withAllowedHosts(['api.example.com'])
                ->withBlockLinkLocal(true)
                ->withBlockPrivateNetworks(true),
        )
        ->withRedirects(
            RedirectPolicy::default()
                ->withMaxRedirects(3)
                ->withAllowDowngrade(false),
        )
        ->withTransfer(
            TransferPolicy::default()
                ->withMaxResponseBytes(2_097_152)
                ->withConnectTimeout(5.0),
        );

    $httpPolicy = HttpPolicy::default()
        ->withStrictValidation(true)
        ->withSafety($safety);

    $arazzo = Arazzo::make()->withProtocolPolicy($httpPolicy);
    echo 'HTTP safety policy attached.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Policy error: ' . $e->getMessage() . PHP_EOL;
}
```

## 2. Apply Per-Source Overrides (`withSourceOverride`)

Apply stricter rate limits or idempotency headers to one upstream API while keeping defaults for other sources:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Protocol\Http\Enum\RateLimitScope;
use Alama\Arazzo\Protocol\Http\Policy\HttpPolicy;
use Alama\Arazzo\Protocol\Http\Policy\IdempotencyPolicy;
use Alama\Arazzo\Protocol\Http\Policy\RateLimitPolicy;

$paymentsOverride = HttpPolicy::default()
    ->withIdempotency(IdempotencyPolicy::enabled('Idempotency-Key'))
    ->withRateLimit(
        RateLimitPolicy::default()
            ->withRateLimit(5.0, burst: 2)
            ->withScope(RateLimitScope::Host)
            ->withFailFast(true),
    );

$httpPolicy = HttpPolicy::default()->withSourceOverride('paymentsApi', $paymentsOverride);
```

## Live Execution Output

_Verified live terminal demo: Live execution demonstrating NetworkPolicy host/IP guards, RedirectPolicy downgrade rejection, and per-source HttpPolicy overrides._
## Verification

1. Call `$networkPolicy->allowsIp('169.254.169.254')` and assert it returns `false`.
2. Call `$httpPolicy->forSource('paymentsApi')->idempotency->enabled` and assert it returns `true`.
3. Call `$httpPolicy->forSource('catalogApi')->idempotency->enabled` and assert it remains `false`.

---
Canonical page: https://php-arazzo.github.io/packages/protocols/http-how-to
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
