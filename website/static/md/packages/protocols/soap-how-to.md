<!-- Canonical URL: https://php-arazzo.github.io/packages/protocols/soap-how-to -->
<!-- Diátaxis mode: how-to -->

# SOAP / WSDL How-To

Execute SOAP/WSDL operations inside Arazzo workflows alongside OpenAPI and RPC steps using `php-arazzo/arazzo-protocol-soap`.

## Prerequisites

- PHP `^8.4` with `ext-dom` and `ext-libxml` enabled.
- `php-arazzo/arazzo-core` and `php-arazzo/arazzo-protocol-soap` installed.

## 1. Install the SOAP Protocol Plugin

```bash
composer require php-arazzo/arazzo-protocol-soap:^1.0.0-alpha.1
```

`Arazzo::make()` discovers `SoapProtocolExtension` (`#[AsProtocolPlugin]`) and `WsdlStepRule` (`step.wsdl_step`) automatically.

## 2. Declare a WSDL Source and Step in Arazzo YAML

1. Add a `sourceDescriptions` entry with explicit `type: wsdl`.
2. Target a WSDL operation and extract XML response fields with XPath:

```yaml
arazzo: 1.0.0
info:
  title: Legacy Inventory SOAP Lookup
  version: 1.0.0
sourceDescriptions:
  - name: inventorySoap
    url: ./inventory.wsdl
    type: wsdl
workflows:
  - workflowId: queryStock
    inputs:
      type: object
      required: [sku]
      properties:
        sku: { type: string }
    steps:
      - stepId: getStock
        operationId: inventorySoap.GetStock
        requestBody:
          contentType: text/xml
          payload: '<inv:GetStockRequest xmlns:inv="urn:inventory"><inv:Sku>PLACEHOLDER</inv:Sku></inv:GetStockRequest>'
          replacements:
            - target: //*[local-name()="Sku"]
              value: $inputs.sku
        successCriteria:
          - condition: $statusCode == 200
          - type: xpath
            context: $response.body
            condition: //*[local-name()="Available"]
        outputs:
          available: $response.body#//*[local-name()="Available"]/text()
    outputs:
      available: $steps.getStock.outputs.available
```

## 3. Normalize a WSDL Document Directly in PHP

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Protocol\Soap\Normalizer\WsdlSourceNormalizer;

try {
    $arazzo = Arazzo::make();
    $normalizer = new WsdlSourceNormalizer();

    echo 'SOAP normalizer ready: ' . $normalizer::class . PHP_EOL;
} catch (\Throwable $e) {
    echo 'SOAP error: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

_Verified live terminal demo: Live execution normalizing a WSDL source, wrapping a SOAP envelope, and mapping a SOAP fault._
## Verification

1. Run `vendor/bin/arazzo validate workflow.arazzo.yaml` and assert `step.wsdl_step` reports zero errors.
2. Execute the workflow against a mocked PSR-18 client returning a SOAP 1.1 XML response and assert `$result->outputs['available']` extracts the node text.

---
Canonical page: https://php-arazzo.github.io/packages/protocols/soap-how-to
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
