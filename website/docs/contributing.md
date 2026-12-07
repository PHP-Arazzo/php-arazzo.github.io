---
title: Contributing
description: How to report issues, edit documentation, and contribute to php-arazzo
---

# Contributing

Contributions to both the PHP packages and this documentation site are welcome.

## Reporting Issues

- **Package bugs, feature requests, and CLI issues:** open an issue on [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo/issues).
- **Documentation errors, broken links, or missing examples:** open an issue on [`PHP-Arazzo/php-arazzo.github.io`](https://github.com/PHP-Arazzo/php-arazzo.github.io/issues).
- **Laravel integration issues:** open an issue on [`PHP-Arazzo/laravel-arazzo`](https://github.com/PHP-Arazzo/laravel-arazzo/issues).

## Editing Documentation

1. Fork and clone [`PHP-Arazzo/php-arazzo.github.io`](https://github.com/PHP-Arazzo/php-arazzo.github.io).
2. Install dependencies and start the local Docusaurus dev server:

```bash
cd website
npm install
npm start
```

3. Edit the Markdown files under `website/docs/` (and sync `website/versioned_docs/version-1.0.0-alpha.1/` when fixing current release docs).
4. Verify the production build and Playwright E2E suite before opening a PR:

```bash
cd website
npm run build
npx playwright test
```

## Documentation Standards

- **Verify every code snippet** against the real public API in [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) (`Alama\Arazzo\*`, PHP `^8.4`).
- **Include complete `use` imports** and wrap runnable PHP snippets in `try/catch` blocks.
- **Use valid Arazzo YAML** (`arazzo: 1.0.0`, `info`, `sourceDescriptions`, `workflows`).
- **Follow brand voice and colour rules** in [BRANDING.md](https://github.com/PHP-Arazzo/.github/blob/main/BRANDING.md). Use plain, practical language, short sentences, and consistent terms (`workflow`, `step`, `thread`).

## Regenerating Live Execution Demo GIFs

The generator script creates demo GIFs in `website/static/img/demos/` programmatically. It runs real PHP and CLI commands against a local [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) checkout, renders a branded terminal in headless Chromium, and encodes each GIF with `ffmpeg`:

```bash
cd website
# Regenerate all demos defined in scripts/demos/manifest.mjs
PHP_ARAZZO_REPO=/path/to/php-arazzo npm run demos:generate

# Or regenerate a single demo
PHP_ARAZZO_REPO=/path/to/php-arazzo node scripts/generate-demos.mjs --only=cli-workflow
```

Add new demos by appending an entry to `website/scripts/demos/manifest.mjs` and referencing `/img/demos/<id>.gif` in Markdown.

## Contributing to Packages

In the [`PHP-Arazzo/php-arazzo`](https://github.com/PHP-Arazzo/php-arazzo) monorepo, run the full verification suite before submitting a PR:

```bash
composer test
composer analyse
composer format
```
