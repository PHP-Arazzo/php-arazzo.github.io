---
title: Execution examples
sidebar_label: Execution examples
---

### Simple workflow

```php
<?php

try {
    $runner = new Runner(new HttpProtocol(new \GuzzleHttp\Client()));
    $result = $runner->run($document, 'get-user');
    echo "Status: " . $result->getStatus() . "\n";
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```

### With retries on failure

```php
<?php

try {
    $result = $runner->run($document, 'get-user');
    
    if ($result->getStatus() === 'failed') {
        // retry or fallback
        $result = $runner->run($document, 'get-user-fallback');
    }
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```
