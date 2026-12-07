---
title: Protocol Setup
description: Configuring HTTP/OpenAPI, AsyncAPI, SOAP/WSDL, and Protobuf RPC protocol plugins in php-arazzo
---

# Protocol Setup

`php-arazzo/arazzo-runner` is protocol-agnostic. Protocol executors and source normalizers live in vertical-slice packages decorated with `#[AsProtocolPlugin]` and implementing `Alama\Arazzo\Contracts\Composition\ProtocolExtensionInterface`.

## Available Protocol Packages

| Package | Plugin Class | Protocols & Formats |
|---|---|---|
| `php-arazzo/arazzo-protocol-http` | `HttpProtocolExtension` | HTTP / OpenAPI 3.0 & 3.1 (`HttpStepExecutor`) **and** AsyncAPI 2.x & 3.x (`AsyncApiStepExecutor`) |
| `php-arazzo/arazzo-protocol-soap` | `SoapProtocolExtension` | SOAP / WSDL (`SoapOperationExecutor`, `WsdlSourceNormalizer`, `XsdResponseValidator`, `step.wsdl_step`) |
| `php-arazzo/arazzo-protocol-rpc` | `RpcProtocolExtension` | Protobuf RPC: `grpc`, `grpc-web`, `twirp`, `connect` (`RpcOperationExecutor`, `ProtoSourceNormalizer`, `step.rpc_step`) |

## Live Execution Output

![Live execution of HTTP policy with idempotency + rate limiting, and Protobuf RPC wire codec round-trip](/img/demos/runner-protocols-soap-rpc.gif)

## Automatic Discovery (`Arazzo::make()`)

When using `php-arazzo/arazzo-core` or `php-arazzo/arazzo-cli`, `Arazzo::make()` automatically scans Composer `extra.arazzo.plugins` for every installed `#[AsProtocolPlugin]` package.

- `arazzo-core` bundles `arazzo-protocol-http` (HTTP/OpenAPI + AsyncAPI) by default.
- Installing `php-arazzo/arazzo-protocol-soap` or `php-arazzo/arazzo-protocol-rpc` automatically wires their executors and source normalizers into `Arazzo::make()->sources()`, `Arazzo::make()->runner()`, `Arazzo::make()->asyncRunner()`, and `vendor/bin/arazzo`.

## Explicit Composition (`ArazzoFactory`)

To register protocol extensions explicitly without auto-discovery (or customize transport and policies):

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\ArazzoFactory;
use Alama\Arazzo\Contracts\Composition\ObservabilityContext;
use Alama\Arazzo\Contracts\Composition\TransportContext;
use Alama\Arazzo\Protocol\Http\Plugins\Protocol\HttpProtocolExtension;
use Alama\Arazzo\Protocol\Rpc\Plugins\Protocol\RpcProtocolExtension;
use Alama\Arazzo\Protocol\Soap\Plugins\Protocol\SoapProtocolExtension;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\HttpFactory;

try {
    $transport = TransportContext::fromPsrClient(new Client(), new HttpFactory());

    $factory = new ArazzoFactory(
        transport: $transport,
        observability: ObservabilityContext::make(),
        extensions: [
            new HttpProtocolExtension(),
            new SoapProtocolExtension(),
            new RpcProtocolExtension(),
        ],
    );

    $runner = $factory->runner();
    echo 'Runner wired with HTTP, AsyncAPI, SOAP, and RPC plugins.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Setup error: ' . $e->getMessage() . PHP_EOL;
}
```

## HTTP Policy: Rate Limiting, Idempotency & Strict Schema Validation

Configure `Alama\Arazzo\Protocol\Http\Policy\HttpPolicy` and attach it via `Arazzo::withProtocolPolicy()` (or `HttpProtocol::make()->withPolicy()`):

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Protocol\Http\Enum\RateLimitScope;
use Alama\Arazzo\Protocol\Http\Policy\HttpPolicy;
use Alama\Arazzo\Protocol\Http\Policy\IdempotencyPolicy;
use Alama\Arazzo\Protocol\Http\Policy\RateLimitPolicy;

try {
    $httpPolicy = HttpPolicy::default()
        ->withStrictValidation(true)
        ->withIdempotency(IdempotencyPolicy::enabled('Idempotency-Key'))
        ->withRateLimit(
            RateLimitPolicy::default()
                ->withRateLimit(requestsPerSecond: 10.0, burst: 2)
                ->withMaxConcurrent(4)
                ->withScope(RateLimitScope::Host),
        );

    $arazzo = Arazzo::make()->withProtocolPolicy($httpPolicy);
    $runner = $arazzo->runner();

    echo 'HTTP policy configured.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'HTTP policy error: ' . $e->getMessage() . PHP_EOL;
}
```
