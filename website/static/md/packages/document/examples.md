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

## Recipe 4: Parse an Arazzo Document from a YAML String

1. Build the document with `Document::make()->loadFromYaml()`.
2. Read `info.title`, `arazzo` version, and the first workflow's step count:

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
workflows:
  - workflowId: get-user
    steps:
      - stepId: fetchUser
        operationId: usersApi.getUser
YAML;

    $document = Document::make()->loadFromYaml($yaml);
    $workflow = $document->workflows->findWorkflow('get-user');

    echo "Parsed: {$document->info->title} (Arazzo {$document->arazzo})" . PHP_EOL;
    echo "Workflow: {$workflow->workflowId} · " . count($workflow->steps) . " step(s)" . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 5: Validate a Document and List Rule Errors

1. Load the document and run `validate()`.
2. Print each error's rule code, path, and message:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;

try {
    $yaml = <<<'YAML'
arazzo: 1.0.0
info:
  title: Demo
  version: 1.0.0
workflows:
  - workflowId: wf
    steps:
      - stepId: s1
        operationId: api.getUser
YAML;

    $document = Document::make()->loadFromYaml($yaml);
    $result = $document->validate($document);

    echo $result->isValid() ? 'Valid' : 'Invalid';
    echo ' · ' . count($result->errors) . ' error(s)' . PHP_EOL;
    foreach ($result->errors as $error) {
        echo "  [{$error->code}] {$error->path}: {$error->message}" . PHP_EOL;
    }
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Recipe 6: List Every Validation Rule the Engine Ships

1. Iterate `RuleSet::default()->rules()`.
2. Print each rule's stable code:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Validator\RuleSet;

foreach (RuleSet::default()->rules() as $rule) {
    echo $rule->code() . PHP_EOL;
}
```

## Recipe 7: Resolve a Step's Operation Target

1. Load the document and find the step.
2. Resolve it through `OpenApiOperationResolver::make()->resolve()`.
3. Print the normalised HTTP method and path:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Protocol\Http\Resolver\OpenApiOperationResolver;

try {
    $yaml = <<<'YAML'
arazzo: 1.0.0
info:
  title: Demo
  version: 1.0.0
sourceDescriptions:
  - name: usersApi
    url: https://api.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: get-user
    steps:
      - stepId: fetchUser
        operationId: usersApi.getUser
YAML;

    $document = Document::make()->loadFromYaml($yaml);
    $step = $document->workflows->findWorkflow('get-user')->steps->first();
    $handle = OpenApiOperationResolver::make()->resolve($step, $document);

    echo strtoupper($handle->operation->normalized->method) . ' ' . $handle->operation->normalized->path . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Verification

1. Run Recipe 2 against `workflow.arazzo.yaml` and assert both `login` and `fetchProfile` print without errors.
2. Remove `successCriteria` from `login`, run Recipe 3, and assert `step.http_missing_success_criteria` fails validation.
3. Run Recipe 4 and assert it prints `Parsed: User Lookup (Arazzo 1.0.0)`.
4. Run Recipe 6 and assert it prints at least one rule code.
5. Run Recipe 7 and assert it prints a method and path (e.g. `GET /users/{id}`).

---
Canonical page: https://php-arazzo.github.io/packages/document/examples
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
