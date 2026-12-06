---
title: Operation resolution
sidebar_label: Operation resolution
---

Resolve an `operationId` or `operationPath` across multiple spec files:

```php
<?php

try {
    $operation = $source->resolveOperationId('createOrder');
    echo "Method: " . $operation->getMethod() . "\n";
    echo "Path: " . $operation->getPath() . "\n";
    
    $params = $operation->getParameters();
    foreach ($params as $param) {
        echo "- " . $param->getName() . " (" . $param->getLocation() . ")\n";
    }
} catch (\Throwable $e) {
    echo "Resolution failed: " . $e->getMessage() . "\n";
}
```

If the operation is not found, `resolveOperationId` throws — always catch it.
