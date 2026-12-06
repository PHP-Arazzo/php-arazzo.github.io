const { test, expect } = require('@playwright/test');

const ALL_DOC_PAGES = [
  '/',
  '/overview',
  '/versioning',
  '/contributing',
  '/packages/document/installation',
  '/packages/document/quickstart',
  '/packages/document/usage',
  '/packages/document/arazzo-file-reference',
  '/packages/document/validation-rules',
  '/packages/document/ci-integration',
  '/packages/document/examples',
  '/packages/document/playground',
  '/packages/expression/installation',
  '/packages/expression/quickstart',
  '/packages/expression/usage',
  '/packages/expression/expression-syntax',
  '/packages/expression/openapi-interop',
  '/packages/expression/examples',
  '/packages/sources/installation',
  '/packages/sources/quickstart',
  '/packages/sources/usage',
  '/packages/sources/supported-formats',
  '/packages/sources/operation-resolution',
  '/packages/sources/http-client-setup',
  '/packages/runner/installation',
  '/packages/runner/quickstart',
  '/packages/runner/usage',
  '/packages/runner/protocol-setup',
  '/packages/runner/step-lifecycle',
  '/packages/runner/execution-examples',
  '/packages/cli/installation',
  '/packages/cli/quickstart',
  '/packages/cli/commands',
];

const MERMAID_PAGES = [
  { path: '/overview', name: 'Overview architecture flowchart' },
  { path: '/packages/document/usage', name: 'Document parsing pipeline' },
  { path: '/packages/sources/usage', name: 'Sources fetch pipeline' },
  { path: '/packages/runner/quickstart', name: 'Runner execution flow' },
  { path: '/packages/runner/step-lifecycle', name: 'Runner step state machine' },
  { path: '/packages/cli/commands', name: 'CLI commands diagram' },
];

const FORBIDDEN_HREF_PATTERNS = [
  'github.com/orgs/PHP-Arazzo/issues',
  'PHP-Arazzo/php-arazzo-docs',
  'spec.arazzo.org',
  'github.com/php/wasm',
  'standalone-packages-analysis.md',
  'github.com/PHP-Arazzo/arazzo-document',
  'github.com/PHP-Arazzo/arazzo-expression',
];

test.describe('Docs Site — Pages & Links', () => {
  for (const path of ALL_DOC_PAGES) {
    test(`page loads cleanly with valid links: ${path}`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('.navbar__title')).toContainText('php-arazzo');

      const hrefs = await page
        .locator('a[href]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href') || ''));

      for (const forbidden of FORBIDDEN_HREF_PATTERNS) {
        const offending = hrefs.filter((h) => h.includes(forbidden));
        expect(offending, `Forbidden URL "${forbidden}" found on ${path}`).toEqual([]);
      }
    });
  }

  test('leftover Docusaurus template /markdown-page returns 404', async ({ page }) => {
    const response = await page.goto('/markdown-page', { waitUntil: 'networkidle' });
    expect(response.status()).toBe(404);
  });

  test('non-existent route shows 404 page', async ({ page }) => {
    const response = await page.goto('/does-not-exist-404', { waitUntil: 'networkidle' });
    expect(response.status()).toBe(404);
  });
});

test.describe('Docs Site — Mermaid Diagrams', () => {
  for (const { path, name } of MERMAID_PAGES) {
    test(`renders Mermaid SVG without syntax or hover errors: ${name}`, async ({ page }) => {
      const pageErrors = [];
      page.on('pageerror', (err) => pageErrors.push(err.message));

      await page.goto(path, { waitUntil: 'networkidle' });

      const mermaidSvg = page.locator('.docusaurus-mermaid-container svg').first();
      await expect(mermaidSvg).toBeVisible({ timeout: 10_000 });

      // Hover and move off a Mermaid node to verify d3-transition tooltips do not throw
      const nodes = mermaidSvg.locator('g.node');
      const nodeCount = await nodes.count();
      if (!path.endsWith('/step-lifecycle')) {
        expect(nodeCount, `Expected flowchart nodes on ${path}`).toBeGreaterThan(0);
      }
      if (nodeCount > 0) {
        await nodes.first().hover();
        await page.mouse.move(0, 0);
        await page.waitForTimeout(200);
      }

      expect(pageErrors, `Uncaught page errors on ${path}`).toEqual([]);

      const bodyText = await page.locator('main').innerText();
      expect(bodyText).not.toContain('Syntax error in text');
      expect(bodyText).not.toContain('flowchart TD');
      expect(bodyText).not.toContain('flowchart LR');
      expect(bodyText).not.toContain('stateDiagram-v2');
    });
  }
});

test.describe('Docs Site — Navigation, Landing Page & Live GIFs', () => {
  test('landing page renders 2x2 library cards, CLI card, and valid links', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('h1')).toHaveText('php-arazzo');
    await expect(page.locator('.hero__subtitle')).toContainText('Arazzo workflow descriptions for PHP');

    const cards = page.locator('.package-card');
    await expect(cards).toHaveCount(5);

    for (const pkg of ['document', 'expression', 'sources', 'runner']) {
      await expect(page.locator('.hero__packages')).toContainText(`composer require php-arazzo/arazzo-${pkg}`);
    }
    await expect(page.locator('.hero__cli')).toContainText('composer require php-arazzo/arazzo-cli');

    const issueLink = page.locator('.hero__links a', { hasText: 'Report an issue' });
    await expect(issueLink).toHaveAttribute('href', 'https://github.com/PHP-Arazzo/php-arazzo/issues');
  });

  test('navbar Packages dropdown includes all 5 packages including cli', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const dropdown = page.locator('.navbar__item.dropdown', { hasText: 'Packages' });
    await dropdown.hover();

    for (const pkg of ['document', 'expression', 'sources', 'runner', 'cli']) {
      await expect(dropdown.locator('.dropdown__menu a', { hasText: pkg })).toBeVisible();
    }

    await dropdown.locator('.dropdown__menu a', { hasText: 'cli' }).click();
    await page.waitForURL(/\/packages\/cli\/installation/);
    await expect(page.locator('h1')).toContainText('arazzo-cli');
  });

  test('navbar Issues and GitHub links point to valid repos', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const issuesLink = page.locator('.navbar a', { hasText: 'Issues' });
    await expect(issuesLink).toHaveAttribute('href', 'https://github.com/PHP-Arazzo/php-arazzo/issues');

    const githubLink = page.locator('.navbar a', { hasText: 'GitHub' });
    await expect(githubLink).toHaveAttribute('href', 'https://github.com/PHP-Arazzo');
  });

  test('version dropdown is visible and shows 1.0.0-alpha.1', async ({ page }) => {
    await page.goto('/overview', { waitUntil: 'networkidle' });

    const badge = page.locator('.theme-doc-version-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('1.0.0-alpha.1');
  });

  test('Try in playground link exists on default version quickstart and prefills editor', async ({ page }) => {
    await page.goto('/packages/document/quickstart', { waitUntil: 'networkidle' });

    const tryLink = page.locator('a', { hasText: /Try.*playground/i });
    await expect(tryLink).toBeVisible();
    await tryLink.click();

    await page.waitForURL(/\/packages\/document\/playground\?code=/);
    await page.getByRole('button', { name: 'Initialize PHP runtime' }).click();

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Title: User Lookup', { timeout: 30_000 });
    await expect(output).toContainText('Workflows: 1');
  });

  test('embedded live execution demo GIFs load cleanly', async ({ page }) => {
    const gifPages = [
      // Overview
      { path: '/overview', id: 'overview-arazzo-core' },
      // Document
      { path: '/packages/document/quickstart', id: 'document-validate' },
      { path: '/packages/document/quickstart', id: 'document-validate-inputs' },
      { path: '/packages/document/usage', id: 'document-decode-policy' },
      { path: '/packages/document/usage', id: 'document-inspect-model' },
      { path: '/packages/document/validation-rules', id: 'document-validation-rules' },
      { path: '/packages/document/ci-integration', id: 'document-ci-lint' },
      { path: '/packages/document/arazzo-file-reference', id: 'document-arazzo-versions' },
      // Expression
      { path: '/packages/expression/quickstart', id: 'expression-evaluate' },
      { path: '/packages/expression/usage', id: 'expression-parse-inspect' },
      { path: '/packages/expression/usage', id: 'expression-criteria' },
      { path: '/packages/expression/usage', id: 'expression-replace-payload' },
      { path: '/packages/expression/usage', id: 'expression-selectors' },
      { path: '/packages/expression/expression-syntax', id: 'expression-parse-inspect' },
      // Sources
      { path: '/packages/sources/quickstart', id: 'sources-resolve' },
      { path: '/packages/sources/usage', id: 'sources-resolve' },
      { path: '/packages/sources/usage', id: 'sources-inspect-policy' },
      { path: '/packages/sources/supported-formats', id: 'sources-formats-normalize' },
      { path: '/packages/sources/operation-resolution', id: 'sources-operation-resolution' },
      { path: '/packages/sources/http-client-setup', id: 'sources-http-client' },
      // Runner
      { path: '/packages/runner/quickstart', id: 'runner-execute-workflow' },
      { path: '/packages/runner/usage', id: 'runner-step-and-preflight' },
      { path: '/packages/runner/usage', id: 'runner-error-recovery' },
      { path: '/packages/runner/usage', id: 'runner-idempotency-key' },
      { path: '/packages/runner/protocol-setup', id: 'runner-protocols-soap-rpc' },
      { path: '/packages/runner/step-lifecycle', id: 'runner-step-lifecycle' },
      // CLI
      { path: '/packages/cli/quickstart', id: 'cli-workflow' },
      { path: '/packages/cli/quickstart', id: 'cli-run' },
      { path: '/packages/cli/commands', id: 'cli-render-mermaid' },
      { path: '/packages/cli/commands', id: 'cli-validate-errors-and-protocols' },
      { path: '/packages/cli/commands', id: 'cli-render-markdown' },
    ];

    for (const { path, id } of gifPages) {
      await page.goto(path, { waitUntil: 'networkidle' });
      const img = page.locator(`main img[src*="${id}"][src$=".gif"]`).first();
      await img.scrollIntoViewIfNeeded();
      await expect(img, `Missing GIF "${id}" on ${path}`).toBeVisible();
      await expect
        .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0), `GIF "${id}" on ${path} did not decode`)
        .toBe(true);
    }
  });
});
