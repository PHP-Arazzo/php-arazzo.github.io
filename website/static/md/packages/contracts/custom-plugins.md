<!-- Canonical URL: https://php-arazzo.github.io/packages/contracts/custom-plugins -->
<!-- Diátaxis mode: how-to -->

# Writing Custom Plugins

Extend `php-arazzo` with custom organization-specific validation rules or transport protocols without modifying core packages.

## Prerequisites

- PHP `^8.4` with `php-arazzo/arazzo-contracts` installed.
- Composer autoloading configured in your package's `composer.json`.

## 1. Write a Custom Validation Rule (`#[AsValidationRulePlugin]`)

1. Implement `Alama\Arazzo\Contracts\Interfaces\ValidationRuleInterface`.
2. Annotate the class with `#[AsValidationRulePlugin(ValidationPhase::Semantic)]`:

```php
<?php

declare(strict_types=1);

namespace Acme\Arazzo\Rules;

use Alama\Arazzo\Contracts\Attributes\AsValidationRulePlugin;
use Alama\Arazzo\Contracts\Interfaces\ValidationRuleInterface;
use Alama\Arazzo\Contracts\Spec\ArazzoDocument;
use Alama\Arazzo\Contracts\Validation\ErrorCollector;
use Alama\Arazzo\Contracts\Validation\SymbolTable;
use Alama\Arazzo\Contracts\Validation\ValidationPhase;

#[AsValidationRulePlugin(ValidationPhase::Semantic)]
final class RequireHttpsSourcesRule implements ValidationRuleInterface
{
    public function code(): string
    {
        return 'acme.https_sources_only';
    }

    public function check(ArazzoDocument $doc, SymbolTable $symbols, ErrorCollector $errors): void
    {
        foreach ($doc->sourceDescriptions as $index => $source) {
            if (str_starts_with($source->url, 'http://')) {
                $errors->error(
                    $this->code(),
                    "Source '{$source->name}' must use https://.",
                    "/sourceDescriptions/{$index}/url",
                );
            }
        }
    }
}
```

3. Register the rule immediately via `ValidationRuleRegistry::make()->register(new RequireHttpsSourcesRule())`, or expose it for auto-discovery in Step 3 below.

## 2. Write a Custom Protocol Plugin (`#[AsProtocolPlugin]`)

1. Implement `Alama\Arazzo\Contracts\Composition\ProtocolExtensionInterface`.
2. Annotate the class with `#[AsProtocolPlugin('my-protocol')]` and attach your executor and optional source normalizer to `ProtocolBindings`:

```php
<?php

declare(strict_types=1);

namespace Acme\Arazzo\Protocol;

use Alama\Arazzo\Contracts\Attributes\AsProtocolPlugin;
use Alama\Arazzo\Contracts\Composition\ProtocolBindings;
use Alama\Arazzo\Contracts\Composition\ProtocolContext;
use Alama\Arazzo\Contracts\Composition\ProtocolExtensionInterface;

#[AsProtocolPlugin('acme-rpc')]
final class AcmeProtocolExtension implements ProtocolExtensionInterface
{
    public function register(ProtocolContext $context, ProtocolBindings $bindings): ProtocolBindings
    {
        // Attach a custom OperationExecutorPluginInterface and optional SourceNormalizerInterface
        return $bindings;
    }
}
```

## 3. Expose Plugins for Auto-Discovery in `composer.json`

Declare your plugin directory under `extra.arazzo.plugins` in your package's `composer.json`:

```json
{
  "extra": {
    "arazzo": {
      "plugins": [
        "src/Plugins"
      ]
    }
  }
}
```

## Live Execution Output

_Verified live terminal demo: Live execution registering a custom ValidationRuleInterface rule and catching an http:// source violation._
## Verification

1. Register `RequireHttpsSourcesRule` with `ValidationRuleRegistry::make()->register(...)` (and call `ValidationRuleRegistry::reset()` in test teardown).
2. Validate a workflow containing `url: http://insecure.example.com/openapi.yaml` and assert `$result->errors` contains code `acme.https_sources_only`.

---
Canonical page: https://php-arazzo.github.io/packages/contracts/custom-plugins
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
