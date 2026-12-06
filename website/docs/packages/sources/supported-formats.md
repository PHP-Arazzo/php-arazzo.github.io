---
title: Supported formats
sidebar_label: Supported formats
---

| Format | Extensions | Notes |
|---|---|---|
| OpenAPI | `.json`, `.yaml`, `.yml` | Fully supported |
| AsyncAPI | `.json`, `.yaml`, `.yml` | Fully supported |
| WSDL | `.xml`, `.wsdl` | Requires `ext-dom` |

## Normalization

All formats are normalized to a common internal model: operations, parameters, request/response bodies, and security schemes. This lets `expression` and `runner` work against any source spec.
