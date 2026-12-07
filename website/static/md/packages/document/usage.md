<!-- Canonical URL: https://php-arazzo.github.io/packages/document/usage -->
<!-- Diátaxis mode: how-to -->

# Usage

Use these recipes to parse untrusted Arazzo files safely, tune validation rules, and validate workflow runtime inputs in PHP 8.4.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-document` installed.
- An Arazzo 1.0, 1.1, or 1.2 YAML or JSON file (for example, `workflow.arazzo.yaml`).

## 1. Load and Inspect an Arazzo Document

`Document` exposes three loaders (`load()`, `loadFromYaml()`, `loadFromJson()`) that return an `Alama\Arazzo\Contracts\Spec\ArazzoDocument`.

1. Instantiate the facade with `Document::make()`.
2. Load the document from disk or from a YAML/JSON string.
3. Iterate `$document->workflows` and `$workflow->steps` to inspect operations:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Document\Parser\Exceptions\LoaderException;
use Alama\Arazzo\Document\Parser\Exceptions\ParserException;

try {
    $facade = Document::make();

    $fromFile = $facade->load(__DIR__ . '/workflow.arazzo.yaml');
    $fromYaml = $facade->loadFromYaml($yamlContent, 'inline.yaml');
    $fromJson = $facade->loadFromJson($jsonContent, 'inline.json');

    foreach ($fromFile->workflows as $workflow) {
        echo "Workflow: {$workflow->workflowId}" . PHP_EOL;
        foreach ($workflow->steps as $step) {
            echo "  Step: {$step->stepId} -> {$step->operationReference()}" . PHP_EOL;
        }
    }
} catch (LoaderException|ParserException $e) {
    echo 'Parse failed: ' . $e->getMessage() . PHP_EOL;
}
```

_Verified live terminal demo: Live execution of loading and inspecting an Arazzo document's workflows and steps._
## 2. Harden Decoding with `DecodePolicy` and `YamlPolicy`

Block oversized files, deep nesting, and YAML alias bombs when parsing user-supplied or third-party workflows.

1. Build an immutable `YamlPolicy` to cap alias expansion and reject object deserialization.
2. Build a `DecodePolicy` with tight byte, depth, and node limits.
3. Attach the policy via `withDecodePolicy()` and catch `LoaderException|DecodeLimitException`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Document\Parser\DecodePolicy;
use Alama\Arazzo\Document\Parser\Exceptions\DecodeLimitException;
use Alama\Arazzo\Document\Parser\Exceptions\LoaderException;
use Alama\Arazzo\Document\Parser\YamlPolicy;

try {
    $yamlPolicy = YamlPolicy::default()
        ->withMaxAliases(50)
        ->withAllowCustomTags(false)
        ->withAllowObjectDeserialization(false);

    $decodePolicy = DecodePolicy::default()
        ->withMaxBytes(1_048_576)
        ->withMaxDepth(32)
        ->withMaxNodes(25_000)
        ->withYamlPolicy($yamlPolicy);

    $facade = Document::make()->withDecodePolicy($decodePolicy);
    $document = $facade->load(__DIR__ . '/workflow.arazzo.yaml');
} catch (LoaderException|DecodeLimitException $e) {
    echo 'Document rejected: ' . $e->getMessage() . PHP_EOL;
}
```

_Verified live terminal demo: Live execution of `DecodePolicy` blocking an oversized document and the default policy allowing it._
## 3. Customize Rules with `ValidatorPolicy`

Adjust rule severities, turn off individual rules, or turn on strict Arazzo spec conformance mode.

1. Start from `ValidatorPolicy::default()`.
2. Chain `withStrict()`, `withConformance()`, `withSeverity()`, or `withDisabled()`.
3. Pass the policy to `withValidatorPolicy()` and run `validate()`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Contracts\Validation\Severity;
use Alama\Arazzo\Contracts\Validation\ValidatorPolicy;
use Alama\Arazzo\Document\Document;

try {
    $policy = ValidatorPolicy::default()
        ->withStrict(true)
        ->withConformance(true)
        ->withSeverity('step.http_missing_success_criteria', Severity::Warning)
        ->withDisabled('doc.unknown_field');

    $facade = Document::make()->withValidatorPolicy($policy);
    $document = $facade->load(__DIR__ . '/workflow.arazzo.yaml');
    $result = $facade->validate($document);

    foreach ($result->errors as $error) {
        echo "[ERROR] {$error->code} ({$error->path}): {$error->message}" . PHP_EOL;
    }

    foreach ($result->warnings as $warning) {
        echo "[WARN]  {$warning->code} ({$warning->path}): {$warning->message}" . PHP_EOL;
    }
} catch (\Throwable $e) {
    echo 'Validation failed: ' . $e->getMessage() . PHP_EOL;
}
```

## 4. Validate Workflow Runtime Inputs

Validate caller-supplied inputs against a workflow's JSON Schema `inputs` before execution:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;

try {
    $facade = Document::make();
    $document = $facade->load(__DIR__ . '/workflow.arazzo.yaml');

    $inputResult = $facade->validateInputs($document, 'get-user', [
        'userId' => 'usr_123',
    ]);

    if (!$inputResult->isValid()) {
        foreach ($inputResult->errors as $error) {
            echo "[{$error->code}] {$error->path}: {$error->message}" . PHP_EOL;
        }
        exit(1);
    }

    echo 'Inputs passed JSON Schema validation.' . PHP_EOL;
} catch (\Throwable $e) {
    echo 'Input validation failed: ' . $e->getMessage() . PHP_EOL;
}
```

## Verification

1. Run your script against a valid fixture and assert `$result->isValid() === true`.
2. Lower `withMaxBytes(128)` on `DecodePolicy` and assert `LoaderException` triggers on any normal workflow file.
3. Pass a missing required field to `validateInputs()` and assert `$inputResult->isValid() === false`.

---
Canonical page: https://php-arazzo.github.io/packages/document/usage
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
