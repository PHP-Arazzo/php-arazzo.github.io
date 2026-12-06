---
title: Architecture overview
sidebar_label: Overview
---

php-arazzo is a set of PHP packages for working with [Arazzo](https://spec.arazzo.org/) workflow descriptions.

## How packages fit together

```
document     → parses + validates Arazzo files
expression   → evaluates runtime expressions ($response.body#/…)
sources      → fetches OpenAPI / AsyncAPI / WSDL specs
runner       → executes workflows step by step (needs a protocol package)
protocol-*   → HTTP / RPC / SOAP transport
```

### Two entry points

- **Validate only:** install `document` — lint Arazzo files in CI without Guzzle or OTel.
- **Run workflows:** install `runner` + a protocol package (e.g. `protocol-http`).

All packages are versioned together at `1.0.0-alpha.1` and installed via Composer `path` repositories. Nothing is on Packagist yet — see [versioning](./versioning).
