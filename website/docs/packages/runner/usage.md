---
title: Usage
sidebar_label: Usage
---

## Create a runner with a protocol

```php
<?php

use PhpArazzo\Runner\Runner;
use PhpArazzo\Protocol\Http\HttpProtocol;

$runner = new Runner(new HttpProtocol(new \GuzzleHttp\Client()));
```

## Run a workflow

```php
<?php

try {
    $result = $runner->run($document, 'get-user');
    echo "Status: " . $result->getStatus() . "\n";
    echo "Outputs: " . json_encode($result->getOutputs()) . "\n";
} catch (\Throwable $e) {
    error_log('Run failed: ' . $e->getMessage());
}
```

## Run a single step

```php
<?php

try {
    $stepResult = $runner->runStep($document, 'get-user', 'fetchUser');
    echo $stepResult->getStatus() . "\n";
} catch (\Throwable $e) {
    echo "Step failed: " . $e->getMessage() . "\n";
}
```

## Inspect step state

```php
<?php

foreach ($result->getStepStates() as $stepId => $state) {
    echo "$stepId: " . $state->getStatus() . "\n";
}
```
