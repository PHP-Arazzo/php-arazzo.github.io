---
title: Quickstart
sidebar_label: Quickstart
---

Run an Arazzo workflow:

```php
<?php

require __DIR__ . '/vendor/autoload.php';

use PhpArazzo\Runner\Runner;
use PhpArazzo\Protocol\Http\HttpProtocol;

try {
    $runner = new Runner(new HttpProtocol(new \GuzzleHttp\Client()));
    $result = $runner->run($document, 'get-user');
    echo "Status: " . $result->getStatus() . "\n";
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```

Wrap `run()` in `try/catch` — step failures, protocol errors, and invalid documents all throw.
