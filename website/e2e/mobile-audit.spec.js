const { test, expect } = require('@playwright/test');

const VIEWPORTS = {
  'iPhone SE': { width: 375, height: 667 },
  'iPhone 12 Pro': { width: 390, height: 844 },
  'iPad Mini': { width: 768, height: 1024 },
};

const PAGES = [
  '/',
  '/overview',
  '/getting-started',
  '/architecture-and-execution',
  '/packages/core/quickstart',
  '/packages/core/reference',
  '/packages/document/installation',
  '/packages/document/quickstart',
  '/packages/document/usage',
  '/packages/document/arazzo-file-reference',
  '/packages/expression/quickstart',
  '/packages/expression/reference',
  '/packages/expression/expression-syntax',
  '/packages/sources/installation',
  '/packages/engine/architecture',
  '/packages/runner/installation',
  '/packages/protocols/http-how-to',
  '/packages/protocols/soap-how-to',
  '/packages/protocols/rpc-how-to',
  '/packages/contracts/dto-and-ports-reference',
  '/packages/cli/installation',
  '/packages/laravel/quickstart',
  '/packages/document/playground',
];

test.describe('Mobile / Tablet audit — all screens', () => {
  for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
    test.describe(`viewport: ${vpName} (${vp.width}x${vp.height})`, () => {
      test.use({ viewport: vp });

      for (const route of PAGES) {
        test(`${route} — no horizontal overflow, navbar usable, tables/code scrollable`, async ({ page }) => {
          await page.goto(route, { waitUntil: 'domcontentloaded' });

          // 1. No horizontal overflow: document width <= viewport width
          const bodyWidth = await page.evaluate(() => {
            return Math.max(
              document.documentElement.scrollWidth,
              document.body.scrollWidth,
            );
          });
          expect(bodyWidth).toBeLessThanOrEqual(vp.width + 2);

          // 2. Navbar brand + hamburger visible on mobile
          const navbar = page.locator('.navbar');
          await expect(navbar).toBeVisible();

          // 3. Tables (if any) are scrollable / not overflowing
          const tables = page.locator('table');
          const tableCount = await tables.count();
          for (let i = 0; i < tableCount; i++) {
            const table = tables.nth(i);
            const tw = await table.evaluate((el) => el.scrollWidth - el.clientWidth);
            if (tw > 0) {
              // table overflows — check it has a scrollable wrapper or is block-level
              const display = await table.evaluate((el) => getComputedStyle(el).display);
              const overflow = await table.evaluate((el) => getComputedStyle(el).overflowX);
              // allow overflow if it's scrollable
              expect(overflow).toMatch(/(auto|scroll)/);
            }
          }

          // 4. Code blocks (if any) should not force horizontal overflow beyond viewport
          const codeBlocks = page.locator('.theme-code-block, pre[class*="language-"]');
          const cbCount = await codeBlocks.count();
          for (let i = 0; i < cbCount; i++) {
            const cb = codeBlocks.nth(i);
            const cbw = await cb.evaluate((el) => el.scrollWidth - el.clientWidth);
            if (cbw > 0) {
              const overflow = await cb.evaluate((el) => getComputedStyle(el).overflowX);
              expect(overflow).toMatch(/(auto|scroll)/);
            }
          }
        });
      }
    });
  }
});
