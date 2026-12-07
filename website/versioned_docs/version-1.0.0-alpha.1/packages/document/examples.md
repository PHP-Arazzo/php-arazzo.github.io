---
title: Examples
description: Real Arazzo workflow examples verified with php-arazzo/arazzo-document
---

# Examples

## Example 1: Two-Step Login and Fetch Workflow (`workflow.arazzo.yaml`)

```yaml
arazzo: 1.0.0
info:
  title: Login and Fetch Profile
  version: 1.0.0
sourceDescriptions:
  - name: authApi
    url: https://api.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: login-and-fetch
    inputs:
      type: object
      required: [username, password]
      properties:
        username:
          type: string
        password:
          type: string
    steps:
      - stepId: login
        operationId: authApi.loginUser
        requestBody:
          contentType: application/json
          payload:
            username: $inputs.username
            password: $inputs.password
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          token: $response.body#/token
      - stepId: fetchProfile
        operationId: authApi.getProfile
        dependsOn: [login]
        parameters:
          - name: Authorization
            in: header
            value: Bearer {$steps.login.outputs.token}
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          email: $response.body#/email
    outputs:
      userEmail: $steps.fetchProfile.outputs.email
```

## Example 2: Parse, Validate & Inspect in PHP

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;

try {
    $facade = Document::make();
    $document = $facade->load(__DIR__ . '/workflow.arazzo.yaml');

    $validation = $facade->validate($document);
    if (!$validation->isValid()) {
        foreach ($validation->errors as $error) {
            echo "[{$error->code}] {$error->path}: {$error->message}" . PHP_EOL;
        }
        exit(1);
    }

    echo "Loaded: {$document->info->title} (Arazzo {$document->arazzo})" . PHP_EOL;

    $workflow = $document->workflows->findWorkflow('login-and-fetch');
    if ($workflow !== null) {
        foreach ($workflow->steps as $step) {
            echo " - Step {$step->stepId}: {$step->operationReference()}" . PHP_EOL;
        }
    }
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

![Live execution demo inspecting workflows, steps, operations, and outputs from multi-step-bnpl.arazzo.yaml](/img/demos/document-inspect-model.gif)

## Example 3: Custom Validation Policy

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Validation\Severity;
use Alama\Arazzo\Contracts\Validation\ValidatorPolicy;
use Alama\Arazzo\Document\Document;

try {
    $facade = Document::make()->withValidatorPolicy(
        ValidatorPolicy::default()
            ->withConformance(true)
            ->withSeverity('step.http_missing_success_criteria', Severity::Error)
    );

    $document = $facade->load(__DIR__ . '/workflow.arazzo.yaml');
    $result = $facade->validate($document);

    echo $result->isValid() ? 'Strict conformance passed!' : count($result->errors) . ' error(s) found.';
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```
