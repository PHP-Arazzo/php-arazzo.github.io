---
title: Plugin Discovery
description: How PluginDiscovery and PluginManifestScanner auto-discover protocol, validation, expression, and selector plugins
diataxis: explanation
---

# Plugin Discovery

`php-arazzo` avoids monolithic central registries by discovering plugins at runtime from installed Composer packages through PHP 8 attributes.

## Discovery Flow

```mermaid
flowchart LR
    Comp["vendor/composer/installed.json<br/>extra.arazzo.plugins"] --> Scan["PluginManifestScanner<br/>Scans declared plugin dirs"]
    Scan --> Disc["PluginDiscovery::classesWith(Attribute)"]
    Disc --> Inst["PluginInstantiator<br/>Zero-arg or service-injected"]
    Inst --> Reg1["ValidationRuleRegistry<br/>#[AsValidationRulePlugin]"]
    Inst --> Reg2["ArazzoFactory<br/>#[AsProtocolPlugin]"]
    Inst --> Reg3["Expression / Criteria Registries<br/>#[AsExpressionPlugin], #[AsCriterionPlugin], #[AsSelectorPlugin]"]
```

## How `PluginManifestScanner` Avoids Full-Codebase Scans

Scanning every PHP file under `vendor/` would slow down every CLI invocation and HTTP request. Instead, `PluginManifestScanner` reads Composer's installed package manifest (`extra.arazzo.plugins`) and inspects only the small, explicitly declared plugin directories inside installed packages.

## Deterministic Precedence and Test Isolation

`PluginDiscovery` provides two explicit hooks for deterministic testing and container integration:

- **`PluginDiscovery::overrideClasses(?array $classes)`**: Replaces auto-discovered classes with an explicit list in unit tests so tests never depend on unrelated packages.
- **`PluginDiscovery::reset()`**: Clears the cached class list between test cases.
- **Last-registered wins**: In `ValidationRuleRegistry`, registering a custom rule with an existing rule code replaces the default implementation cleanly.

## Live Execution Output

![Live execution inspecting PluginDiscovery::classesWith() across all 5 attribute types](/img/demos/contracts-plugin-discovery.gif)

## Related Pages

- [DTOs & Ports Reference](./dto-and-ports-reference)
- [Writing Custom Plugins (How-To)](./custom-plugins)
- [Core Reference](/packages/core/reference)
