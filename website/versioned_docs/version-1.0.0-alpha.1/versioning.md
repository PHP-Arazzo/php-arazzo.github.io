---
title: Versioning & releases
sidebar_label: Versioning
---

## Lockstep versioning

All packages share the same version tag. As of V1:

```
1.0.0-alpha.1
```

Every package depends on `self.version`, so `document 1.0.0-alpha.1` always works with `runner 1.0.0-alpha.1`.

## Install today

Packages are installed through Composer `path` repositories (monorepo). There is no subtree-split publishing yet, so nothing is installable from Packagist by itself.

```json
{
    "repositories": [
        {
            "type": "path",
            "url": "../arazzo-document"
        }
    ],
    "require": {
        "php-arazzo/arazzo-document": "1.0.0-alpha.1"
    }
}
```

## Stability promise

| Tier | Packages | Promise |
|---|---|---|
| Tier 1 | `document`, `expression`, `core`, `cli` | Advertised products, semver promise |
| Tier 2 | `protocol-http`, `protocol-rpc`, `protocol-soap` | Extensions installed on core |
| Tier 3 | `contracts` | Plugin-author package, stable SPI |
| Tier 4 | `engine`, `evaluation`, `sources`, `runner` | Internal building blocks, no separate BC promise |

See the [package analysis](https://github.com/PHP-Arazzo/.github/blob/main/standalone-packages-analysis.md) for details.
