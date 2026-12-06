---
title: Examples
sidebar_label: Examples
---

### Minimal Arazzo workflow

```yaml
aazzoVersion: 1.0.0
info:
  title: Example workflow
  version: 1.0.0
workflows:
  - workflowId: get-user
    steps:
      - stepId: fetchUser
        operationId: getUser
```

### Parse in PHP

```php
<?php

require __DIR__ . '/vendor/autoload.php';

use PhpArazzo\Document\Parser;

try {
    $document = (new Parser())->parse(file_get_contents('workflow.arazzo.yaml'));
    echo "OK: " . $document->getInfo()->title . "\n";
} catch (\Throwable $e) {
    echo "Invalid: " . $e->getMessage() . "\n";
}
```
