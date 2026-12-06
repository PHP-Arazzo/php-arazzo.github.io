---
title: Usage
sidebar_label: Usage
---

## Parsing a document

```mermaid
flowchart TD
    A[YAML file] --> B[Parser::parse()]
    B --> C[YAML decode]
    C --> D[Arazzo schema validation]
    D --> E{Valid?}
    E -->|No| F[Throw \Throwable]
    E -->|Yes| G[Document object]
    G --> H[Access workflow data]
    style F fill:#f96,stroke:#333
    style G fill:#9f6,stroke:#333
```

```php
<?php

use PhpArazzo\Document\Parser;

$parser = new Parser();

try {
    $document = $parser->parse(file_get_contents('workflow.arazzo.yaml'));
} catch (\Throwable $e) {
    // malformed YAML, invalid Arazzo structure, or validation failure
    error_log($e->getMessage());
    throw $e;
}
```

## Validating without parsing

If you only need to know whether a document is valid:

```php
<?php

use PhpArazzo\Document\Validator;

$validator = new Validator();

try {
    $report = $validator->validate(file_get_contents('workflow.arazzo.yaml'));
    foreach ($report->getViolations() as $violation) {
        echo $violation->getPath() . ': ' . $violation->getMessage() . "\n";
    }
} catch (\Throwable $e) {
    echo "Validation error: " . $e->getMessage() . "\n";
}
```

## Accessing workflow data

```php
<?php

try {
    $workflow = $document->getWorkflow();
    echo "Steps: " . count($workflow->getSteps()) . "\n";
    
    foreach ($workflow->getSteps() as $step) {
        echo "- " . $step->getStepId() . "\n";
    }
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```
