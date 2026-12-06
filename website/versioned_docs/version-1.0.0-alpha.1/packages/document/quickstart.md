---
title: Quickstart
sidebar_label: Quickstart
---

Parse and validate an Arazzo document in a few lines:

```php
<?php

require __DIR__ . '/vendor/autoload.php';

use PhpArazzo\Document\Parser;

$yaml = file_get_contents('workflow.arazzo.yaml');

try {
    $parser = new Parser();
    $document = $parser->parse($yaml);
    echo "Parsed workflow: " . $document->getInfo()->title . "\n";
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
```

The `Parser` throws when the document is malformed or fails validation — always wrap parsing in `try/catch`.
