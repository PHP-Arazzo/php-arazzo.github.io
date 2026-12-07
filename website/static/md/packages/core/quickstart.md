<!-- Canonical URL: https://php-arazzo.github.io/packages/core/quickstart -->
<!-- Diátaxis mode: tutorial -->

# Core Quickstart

In this tutorial, you install `php-arazzo/arazzo-core` and use `Arazzo::make()` (and the global `arazzo()` helper) to load, validate, and preflight a workflow with zero manual wiring.

## Step 1: Install `php-arazzo/arazzo-core`

```bash
composer require php-arazzo/arazzo-core:^1.0.0-alpha.1
```

## Step 2: Run the Zero-Config Composition Root

Create `core-demo.php`:

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;

try {
    $arazzo = Arazzo::make();

    $document = $arazzo->document()->load(__DIR__ . '/workflow.arazzo.yaml');
    $validation = $arazzo->document()->validate($document);

    echo 'Valid: ' . ($validation->isValid() ? 'yes' : 'no') . PHP_EOL;
    echo 'Workflows: ' . count($document->workflows) . PHP_EOL;

    // Access all five subsystems from one factory
    $firstWorkflow = $document->workflows->firstWorkflow();
    if ($firstWorkflow !== null) {
        $preflight = $arazzo->runner()->preflight($document, $firstWorkflow->workflowId);
        echo 'Preflight passed: ' . ($preflight->isValid() ? 'yes' : 'no') . PHP_EOL;
    }
} catch (\Throwable $e) {
    echo 'Core error: ' . $e->getMessage() . PHP_EOL;
    exit(1);
}
```

## Step 3: Execute the Script

```bash
php core-demo.php
```

You can also call the global `arazzo()` helper function anywhere in your application to access the shared `ArazzoFactory` root.

## Live Execution Output

_Verified live terminal demo: Live execution of Arazzo::make() wiring document, expression, sources, runner, and asyncRunner._
## Next Steps

- [Core Reference](./reference) — inspect every method on `Arazzo` and `ArazzoFactory`.
- [Protocol Setup](https://php-arazzo.github.io/packages/runner/protocol-setup) — attach `TransportContext`, `ObservabilityContext`, and `HttpPolicy`.

---
Canonical page: https://php-arazzo.github.io/packages/core/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
