<!-- Canonical URL: https://php-arazzo.github.io/packages/expression/openapi-interop -->
<!-- Diátaxis mode: explanation -->

# OpenAPI Interop

Arazzo builds directly on [OpenAPI 3.1 Runtime Expressions](https://spec.openapis.org/oas/v3.1.0#runtime-expressions) and extends them with workflow-scoped roots (`$inputs`, `$steps`, `$workflows`, `$sourceDescriptions`, `$components`). This shared grammar lets outputs from one OpenAPI response flow directly into downstream step parameters and request bodies without glue code.

## Data Flow Across OpenAPI Operations

```mermaid
flowchart LR
    Inputs["$inputs.email<br/>$inputs.sku"] --> Step1["Step 1: createUser<br/>POST /users"]
    Step1 -->|"$response.body#/id"| Out1["$steps.createUser.outputs.userId"]
    Out1 --> Step2["Step 2: createOrder<br/>POST /orders"]
    Inputs --> Step2
    Step2 -->|"$response.body#/orderId"| WorkflowOut["Workflow outputs<br/>userId, orderId"]
```

In YAML, each step declares how it maps prior outputs into its parameters or request body:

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

## Static Templates vs. Payload Replacements

OpenAPI operations often accept large JSON request bodies where only one or two fields change at runtime. Rather than rebuilding the entire structure with expressions, Arazzo supports `requestBody.replacements` using RFC 6901 JSON Pointer targets (or XPath targets for XML/SOAP):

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

Before sending the outbound HTTP request, the request compiler runs `Expression::replacePayload()`. It patches each JSON Pointer target immutably while keeping the rest of the template intact.

## Live Execution Output

_Verified live terminal demo: Live execution demo mutating a JSON request body via Expression::replacePayload()._

---
Canonical page: https://php-arazzo.github.io/packages/expression/openapi-interop
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
