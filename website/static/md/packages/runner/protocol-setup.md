<!-- Canonical URL: https://php-arazzo.github.io/packages/runner/protocol-setup -->
<!-- Diátaxis mode: how-to -->

# Protocol Setup

Wire HTTP/OpenAPI, AsyncAPI, SOAP/WSDL, and Protobuf RPC protocol plugins into `Arazzo::make()` and attach protocol-level policies.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-core` installed.
- Optional protocol packages installed for SOAP (`php-arazzo/arazzo-protocol-soap`) or RPC (`php-arazzo/arazzo-protocol-rpc`).

## 1. Install Protocol Plugins

`php-arazzo/arazzo-core` includes `arazzo-protocol-http` (HTTP/OpenAPI + AsyncAPI) out of the box. Install SOAP or RPC plugins when workflows invoke WSDL or `.proto` services:

```bash
composer require php-arazzo/arazzo-protocol-soap:^1.0.0-alpha.1
composer require php-arazzo/arazzo-protocol-rpc:^1.0.0-alpha.1
```

`Arazzo::make()` discovers every installed `#[AsProtocolPlugin]` extension automatically through Composer metadata.

## 2. Attach `HttpPolicy` and Custom PSR-18 Transport

1. Build an immutable `HttpPolicy` with `IdempotencyPolicy`, `RateLimitPolicy`, and `OutboundSafetyPolicy`.
2. Wrap your PSR-18 client in `TransportContext::fromPsrClient()`.
3. Pass both to `Arazzo::make()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Contracts\Composition\TransportContext;
use Alama\Arazzo\Protocol\Http\Enum\RateLimitScope;
use Alama\Arazzo\Protocol\Http\Policy\HttpPolicy;
use Alama\Arazzo\Protocol\Http\Policy\IdempotencyPolicy;
use Alama\Arazzo\Protocol\Http\Policy\NetworkPolicy;
use Alama\Arazzo\Protocol\Http\Policy\OutboundSafetyPolicy;
use Alama\Arazzo\Protocol\Http\Policy\RateLimitPolicy;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\HttpFactory;

try {
    $httpPolicy = HttpPolicy::default()
        ->withStrictValidation(true)
        ->withIdempotency(IdempotencyPolicy::enabled('Idempotency-Key'))
        ->withRateLimit(
            RateLimitPolicy::default()
                ->withRateLimit(10.0, burst: 2)
                ->withMaxConcurrent(4)
                ->withScope(RateLimitScope::Host),
        )
        ->withSafety(
            OutboundSafetyPolicy::default()->withNetwork(
                NetworkPolicy::default()->withBlockPrivateNetworks(true),
            ),
        );

    $arazzo = Arazzo::make()
        ->withTransport(TransportContext::fromPsrClient(new Client(), new HttpFactory()))
        ->withProtocolPolicy($httpPolicy);

    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');
    $result = $arazzo->runner()->run($document, 'checkoutFlow');

    echo 'Status: ' . $result->status->value . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Protocol error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

_Verified live terminal demo: Live execution of HTTP policy with idempotency + rate limiting, and Protobuf RPC wire codec round-trip._
## 3. Explore Dedicated Protocol Guides

- [protocol-http How-To](https://php-arazzo.github.io/packages/protocols/http-how-to) and [Reference](https://php-arazzo.github.io/packages/protocols/http-reference)
- [protocol-soap How-To](https://php-arazzo.github.io/packages/protocols/soap-how-to) and [Reference](https://php-arazzo.github.io/packages/protocols/soap-reference)
- [protocol-rpc How-To](https://php-arazzo.github.io/packages/protocols/rpc-how-to) and [Reference](https://php-arazzo.github.io/packages/protocols/rpc-reference)

## Verification

1. Run `PluginDiscovery::classesWith(AsProtocolPlugin::class)` and assert `HttpProtocolExtension` (plus any installed SOAP/RPC extensions) appear in the list.
2. Point a workflow step at a private IP (`127.0.0.1`) with `withBlockPrivateNetworks(true)` and assert `HttpPolicyViolationException` blocks the request.

---
Canonical page: https://php-arazzo.github.io/packages/runner/protocol-setup
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
