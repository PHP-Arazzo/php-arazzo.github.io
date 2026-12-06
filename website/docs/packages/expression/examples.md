---
title: Examples
sidebar_label: Examples
---

### JSON Pointer

```php
<?php

try {
    $value = $evaluator->evaluate('#/id', ['id' => 42]);
    echo $value; // 42
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```

### JSONPath with filter

```php
<?php

try {
    $names = $evaluator->evaluate(
        '$.items[?(@.price > 10)].name',
        ['items' => [['name' => 'a', 'price' => 5], ['name' => 'b', 'price' => 20]]]
    );
    // ['b']
} catch (\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
```
