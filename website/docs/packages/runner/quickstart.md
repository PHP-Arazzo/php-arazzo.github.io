---
title: Quickstart
sidebar_label: Quickstart
---

Run an Arazzo workflow:

```mermaid
flowchart TD
    A[Document + workflowId] --> B[Runner::run()]
    B --> C[Protocol::execute()]
    C --> D[HTTP request]
    D --> E[API response]
    E --> F[Step state: completed / failed]
    F --> G{onSuccess / onFailure}
    G -->|onSuccess| H[Next step]
    G -->|onFailure| I[Error handler]
    H --> C
    I --> J[Workflow result]
    F --> J
    style J fill:#9f6,stroke:#333
```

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
