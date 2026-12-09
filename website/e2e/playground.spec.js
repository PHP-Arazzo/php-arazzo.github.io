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

  test('reports syntax errors cleanly in output panel', async ({ page }) => {
    await page.goto(PLAYGROUND_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });

    await page.locator('#playground-code').fill('<?php echo ("unclosed');
    await page.getByRole('button', { name: 'Run PHP code' }).click();

    await expect(page.locator('.playground__output')).toContainText('Parse error', { timeout: 10_000 });
  });
});
