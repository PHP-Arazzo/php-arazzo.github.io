<!-- Canonical URL: https://php-arazzo.github.io/packages/document/examples -->
<!-- Diátaxis mode: how-to -->

# Examples

Use these Cookbook recipes to author multi-step Arazzo workflows, inspect parsed DTOs, and enforce strict conformance policies.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-document` installed.

## Recipe 1: Author a Two-Step Login and Profile Workflow

1. Create `workflow.arazzo.yaml` with `sourceDescriptions`, JSON Schema `inputs`, and explicit `dependsOn`:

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

2. Validate the file with `Document::make()->load()`.

## Recipe 2: Inspect Workflows, Steps, and Operations in PHP

1. Load `workflow.arazzo.yaml` and run `validate()`.
2. Query `$document->workflows->findWorkflow('login-and-fetch')` and inspect every step's operation target:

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

_Verified live terminal demo: Live execution demo inspecting workflows, steps, operations, and outputs from multi-step-bnpl.arazzo.yaml._
## Recipe 3: Promote Warnings to Errors for Strict Conformance

1. Build a `ValidatorPolicy` with `withConformance(true)` and `withSeverity()`.
2. Run validation to fail on missing `successCriteria` or beyond-spec extensions:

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

## Verification

1. Run Recipe 2 against `workflow.arazzo.yaml` and assert both `login` and `fetchProfile` print without errors.
2. Remove `successCriteria` from `login`, run Recipe 3, and assert `step.http_missing_success_criteria` fails validation.

---
Canonical page: https://php-arazzo.github.io/packages/document/examples
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
