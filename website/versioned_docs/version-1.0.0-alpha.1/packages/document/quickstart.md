---
title: Quickstart
description: Load and validate an Arazzo 1.0–1.2 YAML document in PHP 8.4
---

# Quickstart

Load an Arazzo document from YAML (or from disk) and validate it with `Alama\Arazzo\Document\Document::make()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;

try {
    $yaml = <<<'YAML'
arazzo: 1.0.0
info:
  title: User Lookup
  version: 1.0.0
sourceDescriptions:
  - name: usersApi
    url: https://api.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: get-user
    inputs:
      type: object
      required: [userId]
      properties:
        userId:
          type: string
    steps:
      - stepId: fetchUser
        operationId: usersApi.getUser
        parameters:
          - name: id
            in: path
            value: $inputs.userId
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          email: $response.body#/email
    outputs:
      userEmail: $steps.fetchUser.outputs.email
YAML;

    $facade = Document::make();
    $document = $facade->loadFromYaml($yaml);

    echo 'Title: ' . $document->info->title . PHP_EOL;
    echo 'Spec version: ' . $document->arazzo . PHP_EOL;

    $result = $facade->validate($document);

    if (!$result->isValid()) {
        foreach ($result->errors as $error) {
            echo "[{$error->code}] {$error->path}: {$error->message}" . PHP_EOL;
        }
        exit(1);
    }

    echo 'Valid document with ' . count($document->workflows) . ' workflow(s).' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Failed: ' . $e->getMessage() . PHP_EOL;
}
```

[▶ Try an interactive PHP 8.4 snippet in the playground](/packages/document/playground?code=%3C%3Fphp%0Atry%20%7B%0A%20%20%20%20%24doc%20%3D%20%5B%0A%20%20%20%20%20%20%20%20%27arazzo%27%20%3D%3E%20%271.0.0%27%2C%0A%20%20%20%20%20%20%20%20%27info%27%20%3D%3E%20%5B%27title%27%20%3D%3E%20%27User%20Lookup%27%2C%20%27version%27%20%3D%3E%20%271.0.0%27%5D%2C%0A%20%20%20%20%20%20%20%20%27workflows%27%20%3D%3E%20%5B%5B%27workflowId%27%20%3D%3E%20%27get-user%27%2C%20%27steps%27%20%3D%3E%20%5B%5B%27stepId%27%20%3D%3E%20%27fetchUser%27%5D%5D%5D%5D%2C%0A%20%20%20%20%5D%3B%0A%20%20%20%20echo%20%22Title%3A%20%22%20.%20%24doc%5B%27info%27%5D%5B%27title%27%5D%20.%20%22%5Cn%22%3B%0A%20%20%20%20echo%20%22Workflows%3A%20%22%20.%20count%28%24doc%5B%27workflows%27%5D%29%20.%20%22%5Cn%22%3B%0A%7D%20catch%20%28%5CThrowable%20%24e%29%20%7B%0A%20%20%20%20echo%20%22Error%3A%20%22%20.%20%24e-%3EgetMessage%28%29%20.%20%22%5Cn%22%3B%0A%7D)

## Live Execution Output

![Live execution demo of php-arazzo/arazzo-document loading and validating petstore-workflow.arazzo.yaml](/img/demos/document-validate.gif)

## Live Execution Output — Input Validation

![Live execution of validating valid vs invalid JSON Schema workflow inputs](/img/demos/document-validate-inputs.gif)

## Next Steps

- [Usage](./usage) — load from files/JSON, configure `DecodePolicy` and `ValidatorPolicy`, and validate runtime inputs.
- [Arazzo File Reference](./arazzo-file-reference) — top-level fields, workflows, and steps.
- [CI Integration](./ci-integration) — lint Arazzo files automatically in GitHub Actions.
