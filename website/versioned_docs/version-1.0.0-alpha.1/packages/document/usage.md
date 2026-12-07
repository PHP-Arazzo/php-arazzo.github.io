---
title: Usage
description: Loading, decode security limits, semantic validation, and input validation with arazzo-document
---

# Usage

## Parsing & Validation Pipeline

```mermaid
flowchart TD
    Input["YAML or JSON input"] --> Decode["Loader & DecodePolicy<br/>maxBytes, maxDepth, maxNodes, YamlPolicy"]
    Decode --> Parse["Parser -> ArazzoDocument DTO"]
    Parse --> Schema["Schema Phase<br/>schema.invalid"]
    Schema --> Semantic["Semantic Phase<br/>55 core rules + auto-discovered plugins"]
    Semantic --> Result["ValidationResult<br/>isValid(), errors, warnings"]
    Decode -.->|limit / syntax error| Err["DecodeException / ParserException"]
```

## Loading Documents

`Document` exposes three loaders, all returning an `Alama\Arazzo\Contracts\Spec\ArazzoDocument`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Document\Parser\Exceptions\LoaderException;
use Alama\Arazzo\Document\Parser\Exceptions\ParserException;

try {
    $facade = Document::make();

    // Load from disk (.yaml, .yml, or .json)
    $fromFile = $facade->load(__DIR__ . '/workflow.arazzo.yaml');

    // Load from an inline YAML or JSON string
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

## Live Execution Output

![Live execution of loading and inspecting an Arazzo document's workflows and steps](/img/demos/document-inspect-model.gif)

## Hardening Decoding with `DecodePolicy` & `YamlPolicy`

Protect against oversized payloads, deeply nested documents, and YAML alias bombs using immutable policies:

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
        ->withMaxBytes(1_048_576) // 1 MiB (default: 5 MiB)
        ->withMaxDepth(32)        // default: 64
        ->withMaxNodes(25_000)    // default: 100,000
        ->withYamlPolicy($yamlPolicy);

    $facade = Document::make()->withDecodePolicy($decodePolicy);
    $document = $facade->load(__DIR__ . '/workflow.arazzo.yaml');
} catch (LoaderException|DecodeLimitException $e) {
    echo 'Document rejected by decode policy: ' . $e->getMessage() . PHP_EOL;
}
```

## Live Execution Output

![Live execution of `DecodePolicy` blocking an oversized document and the default policy allowing it](/img/demos/document-decode-policy.gif)

## Configuring Validation with `ValidatorPolicy`

Adjust rule severities, disable specific rules, or enable strict Arazzo spec conformance mode (rejecting beyond-spec extensions):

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
        echo "ERROR [{$error->code}] {$error->path}: {$error->message}" . PHP_EOL;
    }

    foreach ($result->warnings as $warning) {
        echo "WARN  [{$warning->code}] {$warning->path}: {$warning->message}" . PHP_EOL;
    }
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Validating Workflow Runtime Inputs

Validate an input payload against a workflow's JSON Schema `inputs` definition before execution:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;

try {
    $facade = Document::make();
    $document = $facade->load(__DIR__ . '/workflow.arazzo.yaml');

    $inputResult = $facade->validateInputs($document, 'get-user', [
        'userId' => '42',
    ]);

    if (!$inputResult->isValid()) {
        foreach ($inputResult->errors as $error) {
            echo "Invalid input at {$error->path}: {$error->message}" . PHP_EOL;
        }
        exit(1);
    }

    $validatedInputs = $inputResult->inputs;
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```

## Validating Against Known Source Operations

Combine `arazzo-document` with [`arazzo-sources`](/packages/sources/usage) to validate every `operationId` and `operationPath` against your real OpenAPI, AsyncAPI, WSDL, or Protobuf definitions:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Document\Document;
use Alama\Arazzo\Sources\Sources;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\HttpFactory;

try {
    $facade = Document::make();
    $sources = Sources::make()->withHttpClient(new Client(), new HttpFactory());

    $document = $facade->load(__DIR__ . '/workflow.arazzo.yaml');
    $knownOperations = $sources->knownOperations($document);
    $result = $facade->validate($document, $knownOperations);

    echo $result->isValid() ? 'All operations verified.' : 'Validation failed.';
} catch (\Throwable $e) {
    echo 'Error: ' . $e->getMessage() . PHP_EOL;
}
```
