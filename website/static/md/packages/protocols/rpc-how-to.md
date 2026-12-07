<!-- Canonical URL: https://php-arazzo.github.io/packages/protocols/rpc-how-to -->
<!-- Diátaxis mode: how-to -->

# Protobuf RPC How-To

Execute gRPC, gRPC-Web, Twirp, and Connect RPC methods inside Arazzo workflows using `php-arazzo/arazzo-protocol-rpc`.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-core` and `php-arazzo/arazzo-protocol-rpc` installed.
- A `.proto` service definition file (for example, `greeter.proto`).

## 1. Install the RPC Protocol Plugin

```bash
composer require php-arazzo/arazzo-protocol-rpc:^1.0.0-alpha.1
```

`Arazzo::make()` discovers `RpcProtocolExtension` (`#[AsProtocolPlugin]`) and `RpcStepRule` (`step.rpc_step`) automatically.

## 2. Declare a Protobuf Source in Arazzo YAML

1. Add a `sourceDescriptions` entry with explicit `type: protobuf`.
2. Target the RPC method in your workflow step:

```yaml
arazzo: 1.2.0
info:
  title: Greeter RPC Workflow
  version: 1.0.0
sourceDescriptions:
  - name: greeterProto
    url: ./greeter.proto
    type: protobuf
workflows:
  - workflowId: sayHello
    inputs:
      type: object
      required: [name]
      properties:
        name: { type: string }
    steps:
      - stepId: greet
        operationId: greeterProto.Greeter/SayHello
        requestBody:
          contentType: application/json
          payload:
            name: $inputs.name
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          greeting: $response.body#/message
    outputs:
      greeting: $steps.greet.outputs.greeting
```

## 3. Parse `.proto` Sources and Round-Trip Wire Payloads in PHP

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Protocol\Rpc\Normalizer\ProtoParser;
use Alama\Arazzo\Protocol\Rpc\Protocol\RpcWireProfile;

try {
    $proto = <<<'PROTO'
syntax = "proto3";
package demo;
service Greeter {
  rpc SayHello (HelloRequest) returns (HelloReply);
}
message HelloRequest { string name = 1; }
message HelloReply { string message = 1; }
PROTO;

    $doc = (new ProtoParser())->parse($proto);
    echo 'Package: ' . $doc->package . ', Services: ' . count($doc->services) . PHP_EOL;

    foreach (RpcWireProfile::cases() as $profile) {
        echo "{$profile->value}: {$profile->requestContentType()} (framed=" . ($profile->framesMessages() ? 'yes' : 'no') . ')' . PHP_EOL;
    }
} catch (\Throwable $e) {
    echo 'RPC error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

_Verified live terminal demo: Live execution parsing a proto3 service definition and inspecting RpcWireProfile framing and content types._
## Verification

1. Run the PHP snippet above and assert `ProtoParser::parse()` extracts `demo` and `Greeter`.
2. Run `vendor/bin/arazzo validate workflow.arazzo.yaml` and assert `step.rpc_step` passes with zero errors.

---
Canonical page: https://php-arazzo.github.io/packages/protocols/rpc-how-to
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
