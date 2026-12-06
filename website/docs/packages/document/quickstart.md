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

[▶ Try in playground](/next/packages/document/playground?code=%3C%3Fphp%0Arequire%20__DIR__%20.%20%22%5C%2Fvendor%5C%2Fautoload.php%22%3B%0A%0Ause%20PhpArazzo%5CDocument%5CParser%3B%0A%0A%24yaml%20%3D%20file_get_contents%28%22workflow.arazzo.yaml%22%29%3B%0A%0Atry%20%7B%0A%20%20%20%20%24parser%20%3D%20new%20Parser%28%29%3B%0A%20%20%20%20%24document%20%3D%20%24parser-%3Eparse%28%24yaml%29%3B%0A%20%20%20%20echo%20%22Parsed%20workflow%3A%20%22%20.%20%24document-%3EgetInfo%28%29-%3Etitle%20.%20%22%5Cn%22%3B%0A%7D%20catch%20%28%5CThrowable%20%24e%29%20%7B%0A%20%20%20%20echo%20%22Error%3A%20%22%20.%20%24e-%3EgetMessage%28%29%20.%20%22%5Cn%22%3B%0A%20%20%20%20exit%281%29%3B%0A%7D)
