---
title: Installation
description: Install php-arazzo/arazzo-sources for fetching, caching, and normalizing OpenAPI, AsyncAPI, WSDL, and Protobuf sources
---

# Installing `arazzo-sources`

`php-arazzo/arazzo-sources` fetches, caches, and normalizes API specifications referenced in an Arazzo document's `sourceDescriptions` into a unified operation model.

## Requirements

- **PHP `^8.4`**
- PHP extensions: `ext-dom`, `ext-libxml`
- Composer

## Install

```bash
composer require php-arazzo/arazzo-sources
```

Verify the installation:

```bash
php -r "require 'vendor/autoload.php'; echo class_exists(\Alama\Arazzo\Sources\Sources::class) ? 'OK' : 'missing';"
```

## Optional Protocol Normalizers

Out of the box, `arazzo-sources` normalizes **OpenAPI 3.0.x & 3.1.x**, **AsyncAPI 2.x & 3.x**, and nested **Arazzo** documents.

To also normalize WSDL or Protobuf sources, install the corresponding protocol package (automatically discovered when using `Arazzo::make()` or registered via `Sources::withNormalizer()`):

```bash
composer require php-arazzo/arazzo-protocol-soap   # WSDL (WsdlSourceNormalizer)
composer require php-arazzo/arazzo-protocol-rpc    # Protobuf (ProtoSourceNormalizer)
```

## Next Steps

- [Quickstart](./quickstart) — resolve a source description and index operations from an Arazzo document.
- [Usage](./usage) — `FetchPolicy`, custom fetchers, normalizers, and pre-registered documents.
- [Supported Formats](./supported-formats) — exact spec versions supported.
