---
title: Versioning
description: Release versions, PHP requirements, and monorepo installation for php-arazzo packages
---

# Versioning

All 11 packages in the [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) monorepo share a lockstep version and require **PHP `^8.4`**.

## Current Release

| Property | Value |
|---|---|
| Current version | `1.0.0-alpha.1` |
| PHP requirement | `^8.4` |
| Supported Arazzo specs | `1.0.x`, `1.1.x`, `1.2.x` |
| Stability | Pre-release (`alpha`) — public APIs may change between alphas |
| License | MIT |

## Installing Packages

### From Packagist (when published)

```bash
composer require php-arazzo/arazzo-core:^1.0.0-alpha.1
```

Or install individual packages directly (`php-arazzo/arazzo-document`, `php-arazzo/arazzo-expression`, `php-arazzo/arazzo-sources`, `php-arazzo/arazzo-runner`, `php-arazzo/arazzo-cli`, `php-arazzo/arazzo-protocol-http`, `php-arazzo/arazzo-protocol-soap`, `php-arazzo/arazzo-protocol-rpc`).

### From a Local Monorepo Clone (Path Repositories)

While developing against the monorepo directly, add path repositories to your project's `composer.json`:

```json
{
  "repositories": [
    { "type": "path", "url": "../php-arazzo/packages/*" }
  ],
  "require": {
    "php": "^8.4",
    "php-arazzo/arazzo-core": "@dev"
  },
  "minimum-stability": "dev",
  "prefer-stable": true
}
```

## Versioning Policy

We follow [Semantic Versioning](https://semver.org/):

- **`1.0.0-alpha.x` / `beta.x` / `rc.x`**: Pre-release milestones while stabilizing the 1.0 public API.
- **Patch (`1.0.x`)**: Bug fixes and new non-breaking validation rules.
- **Minor (`1.x.0`)**: New features, protocol extensions, or Arazzo spec additions without breaking existing interfaces.
- **Major (`x.0.0`)**: Breaking changes to public interfaces in `Alama\Arazzo\Contracts\` or package facades.

## Docs Versions

Use the version dropdown in the top navigation bar to switch between the latest released snapshot (`1.0.0-alpha.1`) and unreleased changes (`Next`).
