---
title: OpenAPI Interop
description: Using Arazzo runtime expressions to pass outputs between OpenAPI operations
---

# OpenAPI Interop

Arazzo builds directly on [OpenAPI 3.1 Runtime Expressions](https://spec.openapis.org/oas/v3.1.0#runtime-expressions) and adds workflow-level roots (`$inputs`, `$steps`, `$workflows`, `$sourceDescriptions`, `$components`). Outputs from one OpenAPI operation flow directly into the next step's parameters and request body.

## Chaining Two OpenAPI Steps

```yaml
arazzo: 1.0.0
info:
  title: Create User and Order
  version: 1.0.0
sourceDescriptions:
  - name: storeApi
    url: https://api.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: create-user-and-order
    inputs:
      type: object
      required: [email, sku]
      properties:
        email:
          type: string
        sku:
          type: string
    steps:
      - stepId: createUser
        operationId: storeApi.createUser
        requestBody:
          contentType: application/json
          payload:
            email: $inputs.email
        successCriteria:
          - condition: $statusCode == 201
        outputs:
          userId: $response.body#/id

      - stepId: createOrder
        operationId: storeApi.createOrder
        dependsOn: [createUser]
        requestBody:
          contentType: application/json
          payload:
            userId: $steps.createUser.outputs.userId
            sku: $inputs.sku
        successCriteria:
          - condition: $statusCode == 201
        outputs:
          orderId: $response.body#/orderId
    outputs:
      userId: $steps.createUser.outputs.userId
      orderId: $steps.createOrder.outputs.orderId
```

## Payload Replacements (`requestBody.replacements`)

When reusing a static payload template, use `replacements` with JSON Pointer targets to patch specific fields at runtime:

```yaml
requestBody:
  contentType: application/json
  payload:
    user:
      id: placeholder
      role: member
  replacements:
    - target: /user/id
      value: $steps.createUser.outputs.userId
```

At execution time, `Expression::replacePayload()` applies each replacement target before the runner sends the HTTP request.

![Live execution demo mutating a JSON request body via Expression::replacePayload()](/img/demos/expression-replace-payload.gif)

Browse the full expression implementation in [`packages/expression`](https://github.com/PHP-Arazzo/php-arazzo/tree/main/packages/expression).
