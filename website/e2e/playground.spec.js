const { test, expect } = require('@playwright/test');

const PLAYGROUND_URL = '/packages/document/playground';

test.describe('Live PHP Playground', () => {
  test('runtime auto-initializes on mount (no manual init button)', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-title')).toBeVisible();
    // No manual "Initialize PHP runtime" button — auto-inits on mount
    await expect(page.locator('.playground__load-btn')).toHaveCount(0);

    // Editor appears once runtime is loaded
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });
  });

  test('executes default PHP 8.4 code and prints output', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    // Wait for auto-init to complete
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });

    const output = page.locator('.playground__output');
    await page.getByRole('button', { name: 'Run PHP code' }).click();
    await expect(output).toContainText('Hello from php-arazzo!', { timeout: 30_000 });
    await expect(output).toContainText('User Profile Workflow');
  });

  test('catches thrown exceptions without crashing the page', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });

    await page.locator('#playground-code').fill(`<?php
throw new \\RuntimeException('Playground test exception');
`);
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    await expect(page.locator('.playground__output')).toContainText('Playground test exception', { timeout: 10_000 });
  });

  test('supports top-level PHP use statements without parse error', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });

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

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });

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

  test('shows a clear notice for Composer package examples', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });

    await page.locator('#playground-code').fill(`<?php
declare(strict_types=1);
require __DIR__ . '/vendor/autoload.php';
use Alama\\Arazzo\\Document\\Document;
$facade = Document::make();
`);
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Composer package', { timeout: 10_000 });
    await expect(output).not.toContainText('Fatal error');
    await expect(output).not.toContainText('vendor/autoload.php');
  });

  test('reports syntax errors cleanly in output panel', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });

    await page.locator('#playground-code').fill('<?php echo ("unclosed');
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    await expect(page.locator('.playground__output')).toContainText('Parse error', { timeout: 10_000 });
  });
});
