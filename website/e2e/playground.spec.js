// Playwright end-to-end tests for the live PHP playground.
// Requires the Docusaurus dev server running on http://localhost:3000.
// Run with: ./node_modules/.bin/playwright test

import { test, expect } from '@playwright/test';

test.use({ baseURL: 'http://localhost:3000' });

test.describe('Live PHP playground', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/next/packages/document/playground');
    await page.waitForLoadState('networkidle');
  });

  async function initRuntime(page) {
    // Click "Initialize PHP runtime" to load php.wasm
    const initBtn = page.locator('button:has-text("Initialize PHP runtime")');
    await initBtn.click();
    // Wait for the runtime to load and editor to appear
    await expect(page.locator('#playground-code')).toBeVisible({
      timeout: 60000,
    });
  }

  test('playground page loads with init button', async ({ page }) => {
    await expect(page.locator('h2:has-text("Live PHP playground")')).toBeVisible();
    await expect(
      page.locator('button:has-text("Initialize PHP runtime")')
    ).toBeVisible();
  });

  test('running valid PHP with try/catch shows output', async ({ page }) => {
    await initRuntime(page);
    await page.click('button:has-text("Run")');

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Hello from php-arazzo!', {
      timeout: 60000,
    });
  });

  test('running PHP that throws shows error in output panel', async ({ page }) => {
    await initRuntime(page);

    const editor = page.locator('#playground-code');
    await editor.fill(`<?php
try {
    throw new Exception("Test error from playground");
} catch (\Throwable \$e) {
    echo "Caught: " . \$e->getMessage();
}`);

    await page.click('button:has-text("Run")');

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Caught: Test error from playground', {
      timeout: 60000,
    });
  });

  test('invalid PHP shows parse error instead of crashing', async ({ page }) => {
    await initRuntime(page);

    const editor = page.locator('#playground-code');
    await editor.fill('<?php echo ("unclosed');

    await page.click('button:has-text("Run")');

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Parse error', { timeout: 60000 });
  });
});
