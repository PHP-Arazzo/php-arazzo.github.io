---
title: OpenAPI interop
sidebar_label: OpenAPI interop
---

php-arazzo `expression` uses the same syntax as OpenAPI Links and Callbacks, so expressions written for OpenAPI work in Arazzo and vice versa.

### Example: OpenAPI Link

```yaml
links:
  UserById:
    operationId: getUserById
    parameters:
      userId: '$response.body#/id'
```

### Example: same expression in Arazzo

```yaml
steps:
  - stepId: getUser
    operationId: getUserById
    requestBody:
      userId: '$previousResponse.body#/id'
```

Use the [`expression`](https://github.com/PHP-Arazzo/arazzo-expression) package standalone in OpenAPI tooling, mock servers or gateways.
