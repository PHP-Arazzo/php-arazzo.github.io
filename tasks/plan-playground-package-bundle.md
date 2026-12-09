# Playground Package Bundle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Run real `Alama\Arazzo\*` documentation examples inside the browser playground by preloading the packages and their Composer dependencies into php.wasm.

**Architecture:** Upgrade the playground to `php-wasm@0.2.0` (PHP 8.4.1) with five runtime extensions, generate a single JSON bundle from the `PHP-Arazzo/php-arazzo` monorepo in CI, and have the loader lazily write that bundle into the wasm filesystem and require Composer's autoloader only for snippets that mention `Alama\Arazzo\`. HTTP-based examples stay impossible and say so.

**Tech Stack:** php.wasm 0.2.0 (PHP 8.4 + `php-wasm-{mbstring,libxml,dom,xml,simplexml}`), React/Docusaurus, Node `fs`/`child_process`, Composer, Playwright.

**Spec:** `specs/SPEC-playground-package-bundle.md`

## Global Constraints

- Package examples that only parse/validate/evaluate must run; HTTP examples must not pretend to.
- No snippet code, bundle, or output leaves the browser.
- Non-package snippets must not download the bundle.
- The bundle is generated, never committed: `website/static/playground/arazzo-vendor.json` is gitignored.
- Pinned bundle source: `ARAZZO_REF=d727e8a68bc7a58c8ddff041314b325c648ca03a`, repo `https://github.com/PHP-Arazzo/php-arazzo.git` (the `arazzo-core/1.0.0-alpha.1` tag has an empty `packages/core/src`).
- Playground runtime must report `PHP 8.4` and have `mbstring`, `dom`, `xml`, `simplexml` loaded.
- Docs copy changes must be mirrored in `website/versioned_docs/version-1.0.0-alpha.1/`.

## Review Focus

- Package snippet with the bundle missing or offline → clear notice, page never crashes.
- Package snippet that performs HTTP → explicit "no network access" explanation, not a raw stack trace.
- Ordinary PHP snippet → zero bundle requests, unchanged behavior.
- `?code=` deep link containing a package example → bundle loads before the auto-run.
- Bundle older than the docs → missing class produces a readable error, not a blank output.

---

### Task 1: Upgrade the runtime to PHP 8.4 with the required extensions

**Files:**
- Modify: `website/src/components/Playground/php-wasm-loader.js:10-39`
- Modify: `website/src/components/Playground/php-wasm-loader.js:93-107` (run call)
- Test: `website/e2e/playground.spec.js` (append inside the existing describe)

**Interfaces:**
- Produces: `initPhp()` resolves to a `PhpWeb` instance created with `{version: '8.4', sharedLibs: [...]}`.
- Produces: `runPhp(code)` keeps its existing `Promise<{stdout, stderr, error, exitCode}>` contract.

- [ ] **Step 1: Write the failing test**

```js
test('runs PHP 8.4 with the extensions the packages need', async ({ page }) => {
  await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
  await expect(page.locator('#playground-code')).toBeVisible({ timeout: 60_000 });

  await page.locator('#playground-code').fill(`<?php
echo 'PHP=' . PHP_VERSION . "\\n";
foreach (['mbstring', 'dom', 'xml', 'simplexml'] as $e) {
    echo $e . '=' . (extension_loaded($e) ? '1' : '0') . "\\n";
}
`);
  await page.getByRole('button', { name: 'Run PHP code' }).click();

  const output = page.locator('.playground__output');
  await expect(output).toContainText('PHP=8.4', { timeout: 30_000 });
  await expect(output).toContainText('mbstring=1');
  await expect(output).toContainText('dom=1');
  await expect(output).toContainText('xml=1');
  await expect(output).toContainText('simplexml=1');
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `cd website && lsof -ti:3100 | xargs kill -9; npx playwright test e2e/playground.spec.js -g "extensions the packages need"`
Expected: FAIL — output has `PHP=8.2` and `dom=0`.

- [ ] **Step 3: Upgrade the loader**

Replace the URL constant and `initPhp` with:

```js
const PHP_WASM_VERSION = '0.2.0';
const PHP_WASM_URL = `https://cdn.jsdelivr.net/npm/php-wasm@${PHP_WASM_VERSION}/PhpWeb.mjs`;
const PHP_EXTENSIONS = ['mbstring', 'libxml', 'dom', 'xml', 'simplexml'];
```

```js
async function initPhp() {
  if (php) return php;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const { PhpWeb } = await nativeImport(PHP_WASM_URL);
    const libs = await Promise.all(
      PHP_EXTENSIONS.map(async (name) => {
        const mod = await nativeImport(
          `https://cdn.jsdelivr.net/npm/php-wasm-${name}@${PHP_WASM_VERSION}/index.mjs`,
        );
        return mod.default;
      }),
    );
    php = new PhpWeb({ version: '8.4', sharedLibs: libs });
    return php;
  })();

  return initPromise;
}
```

The `instance.run(wrapped)` call stays unchanged — the 0.2.0 `run()` accepts the same code string.

- [ ] **Step 4: Run the new test and the existing playground tests**

Run: `cd website && npx playwright test e2e/playground.spec.js`
Expected: all pass, including the new assertion. If `runtime auto-initializes on mount` times out, raise only that test's editor visibility timeout to `60_000`.

- [ ] **Step 5: Commit**

```bash
git add website/src/components/Playground/php-wasm-loader.js website/e2e/playground.spec.js
git commit -m "feat(playground): run PHP 8.4 with dom/mbstring/xml extensions"
```

---

### Task 2: Build the vendor bundle script

**Files:**
- Create: `website/scripts/build-playground-bundle.mjs`
- Modify: `website/package.json` (add script)
- Modify: `website/.gitignore` (ignore the artifact)
- Test: run the script against the real monorepo and inspect the output

**Interfaces:**
- Produces: `website/static/playground/arazzo-vendor.json` shaped
  `{ref: string, files: {[absoluteWasmPath: string]: string}}` where the first required
  entry is `/vendor/autoload.php`.
- Consumes: env `ARAZZO_REF` (default `arazzo-core/1.0.0-alpha.1`), optional `ARAZZO_REPO`,
  optional `ARAZZO_MONOREPO` (local checkout, skips cloning).

- [ ] **Step 1: Write the script**

```js
#!/usr/bin/env node
/**
 * Builds the playground vendor bundle from the php-arazzo monorepo.
 * Output: static/playground/arazzo-vendor.json — installed Composer vendor tree
 * (dereferenced path packages) written into the wasm FS by the playground.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const REF = process.env.ARAZZO_REF || 'arazzo-core/1.0.0-alpha.1';
const REPO = process.env.ARAZZO_REPO || 'https://github.com/PHP-Arazzo/php-arazzo.git';
const BUNDLEABLE = new Set(['.php', '.json', '.yaml', '.yml', '.xml', '.xsd', '.dist']);
const SKIP_DIRS = new Set(['.git', '.github', 'tests', 'test', 'Tests', 'docs']);
const OUT = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'static',
  'playground',
  'arazzo-vendor.json',
);

function sourceDir() {
  if (process.env.ARAZZO_MONOREPO) return process.env.ARAZZO_MONOREPO;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arazzo-bundle-'));
  execFileSync('git', ['clone', '--depth', '1', '--branch', REF, REPO, tmp], {
    stdio: 'inherit',
  });
  return tmp;
}

function composerInstall(dir) {
  execFileSync(
    'composer',
    ['install', '--no-dev', '--no-scripts', '--prefer-dist', '--ignore-platform-req=php', '--no-interaction'],
    {cwd: dir, stdio: 'inherit'},
  );
}

function collect(root) {
  const files = {};
  const pending = [''];
  while (pending.length) {
    const rel = pending.pop();
    for (const entry of fs.readdirSync(path.join(root, rel), {withFileTypes: true})) {
      const childRel = path.join(rel, entry.name);
      const abs = path.join(root, childRel);
      if (entry.isDirectory() || entry.isSymbolicLink()) {
        const real = fs.statSync(abs);
        if (real.isDirectory()) {
          if (!SKIP_DIRS.has(entry.name)) pending.push(childRel);
        } else if (BUNDLEABLE.has(path.extname(entry.name))) {
          files[`/vendor/${childRel}`] = fs.readFileSync(abs, 'utf8');
        }
      } else if (BUNDLEABLE.has(path.extname(entry.name))) {
        files[`/vendor/${childRel}`] = fs.readFileSync(abs, 'utf8');
      }
    }
  }
  return files;
}

const checkout = sourceDir();
composerInstall(checkout);
const files = collect(path.join(checkout, 'vendor'));

if (!files['/vendor/autoload.php']) {
  throw new Error('vendor/autoload.php missing — composer install did not produce an autoloader');
}
if (Object.keys(files).length < 100) {
  throw new Error(`only ${Object.keys(files).length} files collected — bundle looks wrong`);
}

fs.mkdirSync(path.dirname(OUT), {recursive: true});
fs.writeFileSync(OUT, JSON.stringify({ref: REF, files}));
const size = fs.statSync(OUT).size;
console.log(`✔ ${Object.keys(files).length} files, ${(size / 1e6).toFixed(1)} MB → ${OUT}`);
```

- [ ] **Step 2: Wire the npm script and ignore the artifact**

In `website/package.json` scripts add:

```json
"playground:bundle": "node scripts/build-playground-bundle.mjs"
```

In `website/.gitignore` add:

```
static/playground/arazzo-vendor.json
```

- [ ] **Step 3: Generate the bundle and verify its shape**

Run: `cd website && npm run playground:bundle`
Expected: ends with `✔ N files, X MB` where N is several hundred, and no error. Then:

```bash
cd website && node -e "const b=require('./static/playground/arazzo-vendor.json'); console.log(b.ref, Object.keys(b.files).length, !!b.files['/vendor/autoload.php'], !!b.files['/vendor/composer/InstalledVersions.php'], Object.keys(b.files).some(f=>f.includes('/arazzo-document/src/')));"
```
Expected: `arazzo-core/1.0.0-alpha.1 <N> true true true`

- [ ] **Step 4: Commit**

```bash
git add website/scripts/build-playground-bundle.mjs website/package.json website/.gitignore
git commit -m "feat(playground): build a wasm vendor bundle from the monorepo"
```

---

### Task 3: Load the bundle lazily and run package examples

**Files:**
- Modify: `website/src/components/Playground/php-wasm-loader.js`
- Modify: `website/src/components/Playground/index.js:2,54-54`
- Test: `website/e2e/playground.spec.js`

**Interfaces:**
- Consumes: `runPhp(code, options)` where `options.bundleUrl` is the base-URL-aware path to `arazzo-vendor.json`.
- Produces: `ensureVendor(instance, bundleUrl)` — resolves when every bundle file is in the wasm FS; returns `false` if the bundle cannot be loaded.
- Produces: package snippets run with `/vendor/autoload.php` already required.

- [ ] **Step 1: Write the failing tests**

Add at the top of `website/e2e/playground.spec.js`:

```js
const nodeFs = require('node:fs');
const nodePath = require('node:path');
const BUNDLE_FILE = nodePath.join(
  __dirname, '..', 'static', 'playground', 'arazzo-vendor.json',
);
```

```js
test('runs a real php-arazzo document example from the bundle', async ({ page }) => {
  test.skip(!nodeFs.existsSync(BUNDLE_FILE), 'run npm run playground:bundle first');

  await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
  await expect(page.locator('#playground-code')).toBeVisible({ timeout: 60_000 });

  await page.locator('#playground-code').fill(`<?php
require __DIR__ . '/vendor/autoload.php';

use Alama\\Arazzo\\Document\\Document;

$yaml = <<<'YAML'
arazzo: 1.0.0
info:
  title: User Lookup
  version: 1.0.0
sourceDescriptions:
  - name: usersApi
    url: https://api.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: get-user
    steps:
      - stepId: fetchUser
        operationId: usersApi.getUser
YAML;

$document = Document::make()->loadFromYaml($yaml);
echo 'Title: ' . $document->info->title . "\\n";
`);
  await page.getByRole('button', { name: 'Run PHP code' }).click();

  const output = page.locator('.playground__output');
  await expect(output).toContainText('Title: User Lookup', { timeout: 60_000 });
  await expect(output).not.toContainText('Composer package');
  await expect(output).not.toContainText('Fatal error');
});

test('?code= deep link loads the bundle before running', async ({ page }) => {
  test.skip(!nodeFs.existsSync(BUNDLE_FILE), 'run npm run playground:bundle first');

  const snippet = `<?php
require __DIR__ . '/vendor/autoload.php';

use Alama\\Arazzo\\Contracts\\Data\\EvaluationContext;
use Alama\\Arazzo\\Contracts\\Spec\\Expression as SpecExpression;
use Alama\\Arazzo\\Contracts\\State\\WorkflowContext;
use Alama\\Arazzo\\Expression\\Expression;

$context = new EvaluationContext(new WorkflowContext(
    definitionId: 'test',
    inputs: ['n' => '42'],
));
echo 'Eval: ' . Expression::make()->evaluate(new SpecExpression('$inputs.n'), $context) . "\\n";
`;
  await page.goto(`${PLAYGROUND_URL}?code=${encodeURIComponent(snippet)}`, {
    waitUntil: 'networkidle',
  });

  const output = page.locator('.playground__output');
  await expect(output).toContainText('Eval: 42', { timeout: 60_000 });
});
```

```js
test('ordinary snippets never request the vendor bundle', async ({ page }) => {
  const requests = [];
  page.on('request', (r) => {
    if (r.url().includes('arazzo-vendor.json')) requests.push(r.url());
  });

  await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
  await expect(page.locator('#playground-code')).toBeVisible({ timeout: 60_000 });
  await page.getByRole('button', { name: 'Run PHP code' }).click();
  await expect(page.locator('.playground__output')).toContainText('Hello from php-arazzo');
  expect(requests).toEqual([]);
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `cd website && npx playwright test e2e/playground.spec.js -g "real php-arazzo|deep link|never request"`
Expected: the first two fail/skip only when the bundle is absent; with the Task 2 bundle present they fail with the Composer notice or a missing autoloader.

- [ ] **Step 3: Implement vendor loading in the loader**

```js
let vendorPromise = null;
let vendorLoaded = false;

function mkdirp(FS, dir) {
  let current = '';
  for (const part of dir.split('/').filter(Boolean)) {
    current += `/${part}`;
    if (!FS.analyzePath(current).exists) FS.mkdir(current);
  }
}

async function writeFiles(instance, files) {
  const runtime = await instance.binary;
  const dirs = new Set();
  for (const filePath of Object.keys(files)) {
    const dir = filePath.slice(0, filePath.lastIndexOf('/'));
    if (dir && !dirs.has(dir)) {
      mkdirp(runtime.FS, dir);
      dirs.add(dir);
    }
    runtime.FS.writeFile(filePath, files[filePath], {encoding: 'utf8'});
  }
}

async function ensureVendor(instance, bundleUrl) {
  if (vendorLoaded) return true;
  if (!bundleUrl) return false;
  if (vendorPromise) return vendorPromise;

  vendorPromise = (async () => {
    try {
      const response = await fetch(bundleUrl);
      if (!response.ok) return false;
      const bundle = await response.json();
      await writeFiles(instance, bundle.files);
      vendorLoaded = true;
      return true;
    } catch {
      return false;
    }
  })();

  return vendorPromise;
}
```

Then change `runPhp`:

```js
export async function runPhp(code, {bundleUrl} = {}) {
  ...
  const usesPackage = /Alama\\Arazzo\\/.test(trimmed);
  const instance = await initPhp();

  if (usesPackage && !(await ensureVendor(instance, bundleUrl))) {
    return {stdout: PACKAGE_NOTICE, stderr: '', error: null, exitCode: 0};
  }

  const prelude = usesPackage ? `require '/vendor/autoload.php';\n` : '';
  ...
  const wrapped = `<?php
set_exception_handler(...);
${prelude}${trimmed}
`;
```

Delete the old unconditional `if (/Alama\\Arazzo\\/.test(trimmed)) return PACKAGE_NOTICE` block.
Update `PACKAGE_NOTICE` to say the package bundle could not be loaded (offline/CDN), and to install locally.

- [ ] **Step 4: Pass the bundle URL from the component**

In `website/src/components/Playground/index.js`:

```js
import useBaseUrl from '@docusaurus/useBaseUrl';
...
const bundleUrl = useBaseUrl('/playground/arazzo-vendor.json');
...
const result = await runPhp(codeToRun, {bundleUrl});
```

Add `bundleUrl` to `handleRun`'s dependency array.

Concurrency: the Run button is already disabled while `running`, and `vendorPromise` is
shared, so a second Run cannot start while the FS is being populated. No extra queue.

- [ ] **Step 5: Run the tests**

Run: `cd website && npx playwright test e2e/playground.spec.js`
Expected: all pass when the Task 2 bundle exists; the two bundle tests skip when it does not.

- [ ] **Step 6: Commit**

```bash
git add website/src/components/Playground website/e2e/playground.spec.js
git commit -m "feat(playground): load the php-arazzo vendor bundle on demand"
```

---

### Task 4: Honest failures for missing bundles and network examples

**Files:**
- Modify: `website/src/components/Playground/php-wasm-loader.js` (catch block)
- Test: `website/e2e/playground.spec.js`

**Interfaces:**
- Consumes: `runPhp(code, {bundleUrl})` from Task 3.
- Produces: error text starting `Network unavailable:` when the failure looks like an HTTP attempt.

- [ ] **Step 1: Write the failing tests**

```js
test('falls back to the notice when the vendor bundle cannot load', async ({ page }) => {
  await page.route('**/arazzo-vendor.json', (route) => route.abort());

  await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
  await expect(page.locator('#playground-code')).toBeVisible({ timeout: 60_000 });
  await page.locator('#playground-code').fill(`<?php
use Alama\\Arazzo\\Document\\Document;
Document::make();
`);
  await page.getByRole('button', { name: 'Run PHP code' }).click();

  const output = page.locator('.playground__output');
  await expect(output).toContainText('Composer package', { timeout: 30_000 });
  await expect(output).not.toContainText('Fatal error');
});

test('explains that HTTP examples cannot run in the browser', async ({ page }) => {
  await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
  await expect(page.locator('#playground-code')).toBeVisible({ timeout: 60_000 });
  await page.locator('#playground-code').fill(`<?php
throw new \\RuntimeException('cURL error 7: Failed to connect to api.example.com');
`);
  await page.getByRole('button', { name: 'Run PHP code' }).click();

  const output = page.locator('.playground__output');
  await expect(output).toContainText('Network unavailable', { timeout: 60_000 });
  await expect(output).toContainText('api.example.com');
});

test('a stale bundle shows a readable error, not a blank panel', async ({ page }) => {
  test.skip(!nodeFs.existsSync(BUNDLE_FILE), 'run npm run playground:bundle first');

  await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
  await expect(page.locator('#playground-code')).toBeVisible({ timeout: 60_000 });
  await page.locator('#playground-code').fill(`<?php
use Alama\\Arazzo\\Document\\MissingClass;
new MissingClass();
`);
  await page.getByRole('button', { name: 'Run PHP code' }).click();

  await expect(page.locator('.playground__output')).toContainText('MissingClass', {
    timeout: 60_000,
  });
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `cd website && npx playwright test e2e/playground.spec.js -g "falls back|HTTP examples|stale bundle"`
Expected: FAIL — the HTTP test's output has no `Network unavailable` prefix.

- [ ] **Step 3: Add the classification**

In `runPhp`'s catch block, classify the failure once and reuse it:

```js
const message = thrown instanceof Error ? thrown.message : String(thrown);
const network = /(curl|socket|failed to connect|connection (refused|timed out))/i.test(
  message,
);
return {
  stdout: stdout.join(''),
  stderr: stderr.join(''),
  error: network
    ? `Network unavailable: the browser playground cannot make HTTP requests. ${message}`
    : message,
  exitCode: 1,
};
```

The PHP exception handler also writes `Error: …` to stderr and returns normally, so apply
the same rule to `stderr` before returning:

```js
const combined = `${stdout.join('')}${stderr.join('')}`;
const network = /(curl|failed to connect|connection (refused|timed out))/i.test(combined);
if (network) {
  stderr.push('\nNetwork unavailable: the browser playground cannot make HTTP requests.\n');
}
```

Keep the returned fields identical otherwise.

- [ ] **Step 4: Run the playground suite**

Run: `cd website && npx playwright test e2e/playground.spec.js`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add website/src/components/Playground/php-wasm-loader.js website/e2e/playground.spec.js
git commit -m "fix(playground): explain missing bundles and browser network limits"
```

---

### Task 5: Wire the bundle into CI and update the playground docs

**Files:**
- Modify: `.github/workflows/ci.yml` (after `npm ci`, before `npm run build`)
- Modify: `.github/workflows/deploy.yml` (same position)
- Modify: `website/docs/packages/document/playground.mdx`
- Modify: `website/versioned_docs/version-1.0.0-alpha.1/packages/document/playground.mdx`
- Modify: `website/docs/contributing.md` and the versioned copy (local bundle command)

**Interfaces:**
- Consumes: `npm run playground:bundle` from Task 2.
- Produces: a built site that contains `build/playground/arazzo-vendor.json`.

- [ ] **Step 1: Add the CI step**

In both workflow files, insert after `npm ci`:

```yaml
      - name: Build playground package bundle
        run: npm run playground:bundle
        env:
          ARAZZO_REF: arazzo-core/1.0.0-alpha.1
```

`ubuntu-24.04` runners ship PHP + Composer; the script adds `--ignore-platform-req=php`,
so the runner's PHP version does not matter.

- [ ] **Step 2: Update the playground page copy (both copies)**

Replace the sentence that says Composer packages run locally with:

> Most `php-arazzo` examples run here too: the package bundle loads on first use.
> Examples that make HTTP requests (fetching an OpenAPI URL, executing steps) can only
> run in your local PHP 8.4 environment — the browser sandbox has no network access.

- [ ] **Step 3: Document the local bundle command (both copies of contributing)**

Add one line to the local-development section:

```
npm run playground:bundle   # generate the wasm package bundle (needs git + Composer + network)
```

- [ ] **Step 4: Verify the built site contains the bundle and docs stay in parity**

Run:

```bash
cd website && npm run playground:bundle && npm run build && ls build/playground/arazzo-vendor.json && npm run docs:lint
```
Expected: file exists; lint reports all pages verified.

- [ ] **Step 5: Commit**

```bash
git add .github/workflows/ci.yml .github/workflows/deploy.yml website/docs website/versioned_docs
git commit -m "ci(playground): generate the vendor bundle and document its limits"
```

---

### Task 6: Full verification

**Files:** none (verification only)

- [ ] **Step 1: Build from a clean state**

Run: `cd website && npm run clear && npm run playground:bundle && npm run build`
Expected: `[SUCCESS] Generated static files in "build".`

- [ ] **Step 2: Run the complete Playwright suite**

Run: `cd website && lsof -ti:3100 | xargs kill -9; npx playwright test`
Expected: all tests pass, including the real bundle and deep-link tests (not skipped).

- [ ] **Step 3: Manual cold-load check**

Open `/packages/document/playground` in a fresh browser profile with DevTools open.
Expected: no `arazzo-vendor.json` request until a package example is run; after Run, one
request, then `Title: User Lookup`.

- [ ] **Step 4: Manual HTTP check**

Run the `runner` quickstart snippet.
Expected: output contains `Network unavailable`, not a PHP stack trace.

- [ ] **Step 5: Commit any fixups and push**

```bash
git add -A
git commit -m "test(playground): verify package execution end to end"
git push origin main
```

---

## Delivered (deviations from the plan above)

- **Ref:** pinned commit `d727e8a68bc7a58c8ddff041314b325c648ca03a`, not the
  `arazzo-core/1.0.0-alpha.1` tag. The tag ships an empty `packages/core/src`, so
  `Alama\Arazzo\Arazzo` is missing and the CLI cannot boot.
- **Manifest:** `playground-build/composer.json` generated at bundle time, requiring only
  `arazzo-cli`, `arazzo-document`, and `arazzo-expression`. A root install pulled Laravel,
  Carbon, and dev tools (28.5 MB); the dedicated manifest yields 13 MB vendor.
- **CLI mode:** the playground now has PHP / **arazzo CLI** modes. CLI mode runs through
  `Alama\Arazzo\Cli\Console\Application` with `StringInput`/`BufferedOutput`; the command
  and document travel through `/tmp` files. `COLUMNS`/`LINES`/`PHP_SELF` must be set first
  or Symfony Console probes `stty` and crashes wasm.
- **Bundle:** 2,353 files, 9.4 MB raw, ~1.5 MB gzipped. Shell completion scripts
  (`.bash`/`.fish`/`.zsh`) are bundled because Symfony Console scans `Resources/`.
- **Tests:** 14 playground tests (up from 8) including CLI validate/render, an
  ordinary-snippet no-bundle-request assertion, extension coverage, and deep-link loading.
  Full suite: 171 passed.
- **CI/deploy:** both workflows install PHP 8.4 and run `npm run playground:bundle` before
  lint/build; the deploy smoke test fetches `/playground/arazzo-vendor.json`.
- **Docs:** playground page and contributing guide updated in `docs/` and the versioned copy.
