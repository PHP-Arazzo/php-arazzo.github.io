<!-- Canonical URL: https://php-arazzo.github.io/contributing -->
<!-- Diátaxis mode: how-to -->

# Contributing

Follow this guide to report issues, update documentation, regenerate live demo GIFs, or contribute code to `php-arazzo`.

## Prerequisites

- **Node.js 20+** and `npm` for the Docusaurus site and Playwright E2E suite.
- **PHP 8.4+** and Composer for running package tests and reference extraction.
- **ffmpeg** and a local [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) checkout when regenerating terminal demo GIFs.

## Report an Issue

Open issues in the repository that owns the affected component:

| Scope | Repository |
|---|---|
| PHP packages and `vendor/bin/arazzo` CLI | [`PHP-Arazzo/php-arazzo/issues`](https://github.com/PHP-Arazzo/php-arazzo/issues) |
| Documentation pages, links, or demos | [`PHP-Arazzo/php-arazzo.github.io/issues`](https://github.com/PHP-Arazzo/php-arazzo.github.io/issues) |
| Laravel bridge (`php-arazzo/laravel-arazzo`) | [`PHP-Arazzo/laravel-arazzo/issues`](https://github.com/PHP-Arazzo/laravel-arazzo/issues) |
| Drupal bridge (`php-arazzo/drupal-arazzo`) | [`PHP-Arazzo/drupal-arazzo/issues`](https://github.com/PHP-Arazzo/drupal-arazzo/issues) |
| Symfony bridge (`php-arazzo/symfony-arazzo`) | [`PHP-Arazzo/symfony-arazzo/issues`](https://github.com/PHP-Arazzo/symfony-arazzo/issues) |
| Magento 2 bridge (`php-arazzo/magento2-arazzo`) | [`PHP-Arazzo/magento2-arazzo/issues`](https://github.com/PHP-Arazzo/magento2-arazzo/issues) |

## Edit Documentation

1. Fork and clone [`PHP-Arazzo/php-arazzo.github.io`](https://github.com/PHP-Arazzo/php-arazzo.github.io).
2. Install dependencies and start the local dev server:

```bash
cd website
npm install
npm start
```

3. Edit pages under `website/docs/` and set `diataxis: tutorial | how-to | reference | explanation` in YAML frontmatter.
4. Keep every page in one Diátaxis mode, use active voice, keep sentences at 25 words or fewer, and avoid semicolons in prose.
5. Sync current-release changes to the latest `website/versioned_docs/version-*/` snapshot.

The `playground:bundle` script generates the package bundle. Do not commit the output file. Run the script before the package playground tests:

```bash
npm run playground:bundle
```

## Regenerate Live Execution Demo GIFs

The generator script executes real PHP and CLI commands against local checkouts, renders a branded terminal in Chromium, and encodes GIFs with `ffmpeg`.

1. Add or update an entry in `website/scripts/demos/manifest.mjs`.
2. Run the generator for all demos or a single demo ID:

```bash
cd website
PHP_ARAZZO_REPO=/path/to/php-arazzo LARAVEL_ARAZZO_REPO=/path/to/laravel-arazzo npm run demos:generate
PHP_ARAZZO_REPO=/path/to/php-arazzo node scripts/generate-demos.mjs --only=cli-workflow
```

3. Reference the output at `/img/demos/<id>.gif` in Markdown.

## Extract Live Reference Metadata

Run the reflection extractor against your local source checkouts before updating Reference tables:

```bash
cd website
npm run docs:extract -- --repo=/path/to/php-arazzo --laravel=/path/to/laravel-arazzo
```

## Verification

Run all local quality gates before opening a pull request:

```bash
cd website
npm run docs:lint
npm run build
npm run test:e2e
```

For package code changes in [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo), run:

```bash
composer test
composer analyse
composer format
```

---
Canonical page: https://php-arazzo.github.io/contributing
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
