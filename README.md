<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PHP-Arazzo/.github/main/brand/php-arazzo-avatar-dark.svg">
    <img alt="php-arazzo" src="https://raw.githubusercontent.com/PHP-Arazzo/.github/main/brand/php-arazzo-avatar-light.svg" width="96">
  </picture>
</p>

# php-arazzo.github.io

Public documentation for the [PHP-Arazzo](https://github.com/PHP-Arazzo) organisation and its PHP 8.4+ packages.

Arazzo workflow descriptions for PHP — parse, validate, render, and execute Arazzo 1.0–1.2 documents.

## Packages

| Package | Description | Install |
|---|---|---|
| [document](./website/docs/packages/document/installation.md) | Arazzo 1.0–1.2 parser and validator — 72 modular validation rules | `composer require php-arazzo/arazzo-document` |
| [expression](./website/docs/packages/expression/installation.md) | Runtime expressions: JSON Pointer, JSONPath (RFC 9535), XPath & criteria | `composer require php-arazzo/arazzo-expression` |
| [sources](./website/docs/packages/sources/installation.md) | Fetch and normalize OpenAPI 3.x, AsyncAPI 2.x/3.x, WSDL & Protobuf specs | `composer require php-arazzo/arazzo-sources` |
| [runner](./website/docs/packages/runner/installation.md) | Synchronous & durable workflow execution across HTTP, AsyncAPI, SOAP & RPC | `composer require php-arazzo/arazzo-runner` |
| [cli](./website/docs/packages/cli/installation.md) | Terminal runner, validator, explainer & Markdown/Mermaid renderer (`vendor/bin/arazzo`) | `composer require php-arazzo/arazzo-cli` |

All packages live in the [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) monorepo under the `Alama\Arazzo\` namespace (PHP `^8.4`). Read the full docs at [PHP-Arazzo.github.io](https://PHP-Arazzo.github.io).

## Badges

![CI](https://img.shields.io/github/actions/workflow/status/PHP-Arazzo/php-arazzo.github.io/deploy.yml?branch=main&label=Docs%20Deploy)
![PHP](https://img.shields.io/badge/PHP-%5E8.4-777BB4)
![Monorepo CI](https://img.shields.io/github/actions/workflow/status/PHP-Arazzo/php-arazzo/ci.yml?branch=main&label=Monorepo%20CI)
![License](https://img.shields.io/badge/License-MIT-blue)

## Contributing

See [Contributing](./website/docs/contributing.md) for how to report docs issues, report package issues, and submit pull requests.
