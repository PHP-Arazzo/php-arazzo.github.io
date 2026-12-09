const nodeFs = require('node:fs');
const nodePath = require('node:path');
const { test, expect } = require('@playwright/test');

const PLAYGROUND_URL = '/packages/document/playground';
const BUNDLE_FILE = nodePath.join(
  __dirname,
  '..',
  'static',
  'playground',
  'arazzo-vendor.json',
);
const hasBundle = nodeFs.existsSync(BUNDLE_FILE);
const BOOT_TIMEOUT = 60_000;

/**
 * The playground loads a JSON vendor bundle written into the wasm filesystem.
 * These tests skip when the artifact is absent (local runs without
 * `npm run playground:bundle`); CI builds it before `npm run build`.
 */
test.describe('Live PHP Playground', () => {
  test('runtime auto-initializes on mount (no manual init button)', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-title')).toBeVisible();
    // No manual "Initialize PHP runtime" button — auto-inits on mount
    await expect(page.locator('.playground__load-btn')).toHaveCount(0);

    // Editor appears once runtime is loaded
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });
  });

  test('runs PHP 8.4 with the extensions the packages need', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    await page.locator('#playground-code').fill(`<?php
echo 'PHP=' . PHP_VERSION . "\\n";
foreach (['mbstring', 'dom', 'xml', 'simplexml'] as $e) {
    echo $e . '=' . (extension_loaded($e) ? '1' : '0') . "\\n";
}
`);
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    const output = page.locator('.playground__output');
    await expect(output).toContainText('PHP=8.4', { timeout: 60_000 });
    await expect(output).toContainText('mbstring=1');
    await expect(output).toContainText('dom=1');
    await expect(output).toContainText('xml=1');
    await expect(output).toContainText('simplexml=1');
  });

  test('executes default PHP 8.4 code and prints output', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    // Wait for auto-init to complete
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    const output = page.locator('.playground__output');
    await page.getByRole('button', { name: 'Run PHP code' }).click();
    await expect(output).toContainText('Hello from php-arazzo!', { timeout: 30_000 });
    await expect(output).toContainText('User Profile Workflow');
  });

  test('catches thrown exceptions without crashing the page', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    await page.locator('#playground-code').fill(`<?php
throw new \\RuntimeException('Playground test exception');
`);
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    await expect(page.locator('.playground__output')).toContainText('Playground test exception', { timeout: 10_000 });
  });

  test('supports top-level PHP use statements without parse error', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    await page.locator('#playground-code').fill(`<?php
use DateTimeImmutable;
$dt = new DateTimeImmutable('2026-01-01');
echo 'Year: ' . $dt->format('Y') . "\\n";
`);
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Year: 2026', { timeout: 10_000 });
    await expect(output).not.toContainText('Parse error');
  });

  test('supports a leading declare(strict_types=1) without fatal error', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    await page.locator('#playground-code').fill(`<?php
declare(strict_types=1);

function greet(int $n): string {
    return "hi " . $n;
}
echo greet(42) . "\\n";
`);
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    const output = page.locator('.playground__output');
    await expect(output).toContainText('hi 42', { timeout: 10_000 });
    await expect(output).not.toContainText('strict_types');
    await expect(output).not.toContainText('Fatal error');
  });

  test('runs a real php-arazzo document example from the bundle', async ({ page }) => {
    test.skip(!hasBundle, 'run npm run playground:bundle first');

    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    await page.locator('#playground-code').fill(`<?php
declare(strict_types=1);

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

$result = Document::make()->validate($document);
echo 'Valid: ' . ($result->isValid() ? 'yes' : 'no') . "\\n";
`);
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Title: User Lookup', { timeout: 60_000 });
    await expect(output).toContainText('Valid: yes');
    await expect(output).not.toContainText('Composer package');
    await expect(output).not.toContainText('Fatal error');
  });

  test('?code= deep link loads the bundle before running', async ({ page }) => {
    test.skip(!hasBundle, 'run npm run playground:bundle first');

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

  test('ordinary snippets never request the vendor bundle', async ({ page }) => {
    const requests = [];
    page.on('request', (request) => {
      if (request.url().includes('arazzo-vendor.json')) requests.push(request.url());
    });

    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });
    await page.getByRole('button', { name: 'Run PHP code' }).click();
    await expect(page.locator('.playground__output')).toContainText(
      'Hello from php-arazzo',
      { timeout: 30_000 },
    );
    expect(requests).toEqual([]);
  });

  test('falls back to the notice when the vendor bundle cannot load', async ({ page }) => {
    await page.route('**/arazzo-vendor.json', (route) => route.abort());

    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });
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
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });
    await page.locator('#playground-code').fill(`<?php
throw new \\RuntimeException('cURL error 7: Failed to connect to api.example.com');
`);
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Network unavailable', { timeout: 30_000 });
    await expect(output).toContainText('api.example.com');
  });

  test('runs arazzo CLI validate on the edited document', async ({ page }) => {
    test.skip(!hasBundle, 'run npm run playground:bundle first');

    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    await page.getByRole('button', { name: 'arazzo CLI' }).click();
    await expect(page.locator('#playground-cli-command')).toHaveValue('validate');

    await page.getByRole('button', { name: 'Run arazzo CLI' }).click();

    const output = page.locator('.playground__output');
    await expect(output).toContainText('valid', { timeout: 60_000 });
    await expect(output).not.toContainText('Fatal error');
    await expect(output).not.toContainText('Composer package');
  });

  test('runs arazzo CLI render with a custom command line', async ({ page }) => {
    test.skip(!hasBundle, 'run npm run playground:bundle first');

    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    await page.getByRole('button', { name: 'arazzo CLI' }).click();
    await page.locator('#playground-cli-command').fill('render --format=mermaid');
    await page.getByRole('button', { name: 'Run arazzo CLI' }).click();

    await expect(page.locator('.playground__output')).toContainText('flowchart TD', {
      timeout: 60_000,
    });
  });

  test('reports syntax errors cleanly in output panel', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: BOOT_TIMEOUT });

    await page.locator('#playground-code').fill('<?php echo ("unclosed');
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    await expect(page.locator('.playground__output')).toContainText('Parse error', { timeout: 10_000 });
  });
});
