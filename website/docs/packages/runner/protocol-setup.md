---
title: Protocol setup
sidebar_label: Protocol setup
---

The runner delegates transport to a protocol package. Choose one:

| Protocol | Package | Use case |
|---|---|---|
| HTTP | `arazzo-protocol-http` | REST/OpenAPI over HTTP(S) |
| RPC | `arazzo-protocol-rpc` | gRPC-style RPC |
| SOAP | `arazzo-protocol-soap` | SOAP web services |

### Wiring protocols

```php
<?php

use PhpArazzo\Runner\Runner;

// HTTP
$runner = new Runner(new \PhpArazzo\Protocol\Http\HttpProtocol($client));

// RPC
$runner = new Runner(new \PhpArazzo\Protocol\Rpc\RpcProtocol($client));

// SOAP
$runner = new Runner(new \PhpArazzo\Protocol\Soap\SoapProtocol($client));
```

Only SOAP requires `ext-dom`.
