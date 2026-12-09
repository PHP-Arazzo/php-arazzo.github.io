# Spec: playground-package-bundle — V1

## Objective

Run the docs' real `Alama\Arazzo\*` examples in the in-browser playground by loading the
Arazzo packages (and their Composer dependencies) into the php.wasm virtual filesystem at
runtime. Today these examples fail or show a notice because the bundle is absent. The same
bundle also powers a CLI mode that runs the `arazzo` command against an edited document.

Scope: examples that only parse, validate, evaluate, or render. Examples that perform
HTTP requests cannot run in wasm (no curl/openssl/sockets) and must say so clearly.

## What is already proven (measured, not assumed)

| Constraint | Evidence |
|---|---|
| The current runtime is PHP 8.2.11 (`php-wasm@0.0.8`) | `PHP_VERSION` printed in-browser |
| The packages need PHP 8.4 syntax | `private const array`, `new Foo()->bar()` in package src → parse error on 8.2 |
| `php-wasm@0.2.0` runs PHP 8.4.1 | `PHP_VERSION` printed in-browser |
| `0.2.0` exposes a writable FS | `mkdir` + `writeFile` worked; a written autoloader loaded a class |
| Needed extensions are loadable at runtime | `mbstring`, `libxml`, `dom`, `xml`, `simplexml` loaded via `sharedLibs`; DOM/SimpleXML calls worked |
| No network in wasm | extension list has no curl/openssl/sockets |
| Package source is public | `PHP-Arazzo/php-arazzo` monorepo; not on Packagist |
| Package deps are non-trivial | `symfony/yaml`, `justinrainbow/json-schema`, `guzzlehttp/*`, `cebe/php-openapi`, `open-telemetry/*`, `softcreatr/jsonpath`, `psr/*` |
| The CLI runs in wasm | `Application` driven with Symfony `StringInput`/`BufferedOutput`: `validate`, `list-workflows`, `render` print correct output, exit 0 |
| HTTP calls fail cleanly | Guzzle prints `Connection refused for URI https://…`; no crash |

The pinned tag `arazzo-core/1.0.0-alpha.1` is stale: its `packages/core/src` is empty, so
`Alama\Arazzo\Arazzo` does not exist there and the CLI cannot boot. Pin a commit instead
(`d727e8a68bc7a58c8ddff041314b325c648ca03a` at the time of writing).

Because the packages are not on Packagist, the bundle must be produced from the monorepo
checkout (path repositories) with a real `composer install`.

## Runtime changes

`website/src/components/Playground/php-wasm-loader.js`

- Load `php-wasm@0.2.0` + `php-wasm-{mbstring,libxml,dom,xml,simplexml}@0.2.0` from jsDelivr
  with the existing `nativeImport` trick.
- Construct `new PhpWeb({version: '8.4', sharedLibs: [...]})`.
- Keep the existing wrapper behavior: strip `<?php`, leading `declare(strict_types=1)`, and
  the dead `require …autoload.php` line; wrap with `set_exception_handler`; return
  `{stdout, stderr, error, exitCode}`.
- Serialize runs through a promise chain so two Run clicks cannot mutate the FS or the
  runtime concurrently.

## Bundle pipeline

New script `website/scripts/build-playground-bundle.mjs`, npm script
`playground:bundle`.

1. Source: `ARAZZO_MONOREPO` (local checkout, used for development) or a shallow fetch of
   `https://github.com/PHP-Arazzo/php-arazzo.git` at `ARAZZO_REF`
   (default commit `d727e8a68bc7a58c8ddff041314b325c648ca03a`).
2. Generate `<checkout>/playground-build/composer.json` requiring only
   `php-arazzo/arazzo-cli`, `php-arazzo/arazzo-document`, and
   `php-arazzo/arazzo-expression`, with path repositories for every `packages/*` entry.
   `composer install --no-dev --no-scripts --prefer-dist --ignore-platform-reqs` then
   produces the real Composer autoloader, `InstalledVersions`, and `installed.php` that the
   packages' plugin discovery needs. A dedicated manifest keeps Laravel, Carbon, and the
   monorepo's dev tools out of the bundle.
3. Copy `vendor/` with symlinks dereferenced, dropping tests/docs/VCS directories. Shell
   completion scripts (`.bash`, `.fish`, `.zsh`) stay because Symfony Console scans for them.
4. Emit `website/static/playground/arazzo-vendor.json`:
   ```json
   { "ref": "<git ref>", "files": { "/vendor/autoload.php": "<?php …" } }
   ```
   JSON (not zip) because `0.2.0` has no zip extension; one fetch, one parse, direct writes.
5. Print file count and payload size. Current output: 2,353 files, 9.4 MB raw, 1.5 MB
   gzipped.

CI (`ci.yml`, `deploy.yml`): add a "Build playground package bundle" step after `npm ci`
and before `npm run build`, with the pinned `ARAZZO_REF`. Local builds skip it; the
playground then falls back to the notice, and only the two package-execution e2e tests are
skipped when the artifact is absent.

## Playground flow

`website/src/components/Playground/index.js` + loader:

1. On Run, if the code contains `Alama\Arazzo\` and the vendor FS is not loaded:
   fetch `/playground/arazzo-vendor.json` (base-URL aware), then `mkdir -p` and write every
   file synchronously through the Emscripten `FS` (`await php.binary`), not one awaited
   `writeFile` per file.
2. Prepend `require '/vendor/autoload.php';` to the wrapped script for package snippets.
3. If the fetch/first write fails, return the existing `PACKAGE_NOTICE` and do not crash.
4. Keep the bundle in memory for the session; subsequent runs reuse it.
5. If a caught error looks like a network failure (message mentions cURL/socket/connection),
   append: "Network unavailable: the browser playground cannot make HTTP requests."
   Otherwise show the error unchanged.

### CLI mode

The playground has two modes: **PHP** and **arazzo CLI**. CLI mode always needs the bundle.

- The editor holds an Arazzo YAML document; a text input holds the command line
  (default `validate`).
- Run writes the document to `/tmp/arazzo-cli-document.yaml` and the command to
  `/tmp/arazzo-cli-command.txt`, then boots `Alama\Arazzo\Cli\Console\Application` and feeds
  it `StringInput('<command> /tmp/arazzo-cli-document.yaml')` with a `BufferedOutput`.
- `COLUMNS`/`LINES` and `PHP_SELF` are set first: Symfony Console otherwise probes `stty`
  through `proc_open`, which wasm does not implement.
- The command string travels through a file so quoting cannot break the PHP source.
- `run` fails honestly (preflight or connection error), never with a wasm crash.

No bundle is downloaded for ordinary PHP snippets, so the common path stays as fast as it
is today.

## Failure modes

| Failure | Behavior |
|---|---|
| Bundle absent / 404 | `PACKAGE_NOTICE` (existing text), other snippets unaffected |
| Bundle malformed / write fails | Notice + no partial execution |
| Snippet makes an HTTP call | Caught, no-network explanation appended |
| Extension fetch fails | Runtime init error shown in the output panel (existing pattern) |
| Package uses a missing extension | Caught exception; text shown |

## Testing

- `e2e/playground.spec.js` (14 tests; bundle-dependent cases skip when the artifact is absent)
  - runtime prints `PHP=8.4` with `mbstring`, `dom`, `xml`, `simplexml` loaded.
  - real `Document::make()->loadFromYaml(...)->validate(...)` prints `Title: User Lookup`
    and `Valid: yes`, with no notice and no `Fatal error`.
  - a `require …autoload.php` snippet that evaluates an `Expression` prints its result.
  - CLI mode: `validate` prints `valid`; `render --format=mermaid` prints `flowchart TD`.
  - an ordinary snippet never requests `arazzo-vendor.json`.
  - `page.route('**/arazzo-vendor.json', abort)` → notice appears, no crash.
  - existing tests keep passing (runtime, `use` statements, `strict_types`, syntax errors);
    their timeouts are raised for the larger extension payload.
- `npm run build`, `npm run docs:lint`, full Playwright suite.
- Manual: on a cold load, confirm the bundle is only fetched after clicking Run on a
  package example.

## Boundaries

- Always: keep execution client-side; lazy-load; keep normal snippets unaffected.
- Ask first: changing the pinned monorepo ref; adding runtime extensions.
- Never: ship package code before the docs example is proven to run; add a server.

## Out of scope (deferred)

- Running HTTP-based `sources`/`runner`/`protocol-http` examples.
- Auto-refreshing the bundle when packages change (manual ref bump for V1).
- Editor IntelliSense/autocomplete for package classes.

## Success criteria

- A document-quickstart example runs in Chrome and prints the expected title/validation.
- CLI mode runs `validate`, `list-workflows`, and `render` and prints their real output.
- No bundle fetch for non-package snippets.
- Missing bundle degrades to the current notice.
- HTTP examples fail with the explicit no-network message, not a stack trace.
- `docs:lint`, `build`, and the full Playwright suite pass.

## Open questions

- Bundle size: current output is 9.4 MB raw / ~1.5 MB gzipped, below the 15 MB threshold.
  If it grows, prune unused OTel/Guzzle sources or split per package.
- Whether local `npm run build` should auto-generate the bundle when a sibling monorepo is
  detected, or stay opt-in.
