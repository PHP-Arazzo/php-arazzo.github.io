const { test, expect } = require('@playwright/test');

const ALL_DOC_PAGES = [
  '/',
  // Overview
  '/overview',
  '/getting-started',
  '/architecture-and-execution',
  '/versioning',
  '/contributing',
  // Core
  '/packages/core/quickstart',
  '/packages/core/reference',
  // Document
  '/packages/document/installation',
  '/packages/document/quickstart',
  '/packages/document/usage',
  '/packages/document/arazzo-file-reference',
  '/packages/document/validation-rules',
  '/packages/document/ci-integration',
  '/packages/document/examples',
  '/packages/document/playground',
  // Expression
  '/packages/expression/installation',
  '/packages/expression/quickstart',
  '/packages/expression/usage',
  '/packages/expression/expression-syntax',
  '/packages/expression/openapi-interop',
  '/packages/expression/examples',
  '/packages/expression/reference',
  // Sources
  '/packages/sources/installation',
  '/packages/sources/quickstart',
  '/packages/sources/usage',
  '/packages/sources/supported-formats',
  '/packages/sources/operation-resolution',
  '/packages/sources/http-client-setup',
  // Engine
  '/packages/engine/architecture',
  '/packages/engine/state-stores-and-locks',
  '/packages/engine/policies-and-telemetry',
  // Runner
  '/packages/runner/installation',
  '/packages/runner/quickstart',
  '/packages/runner/usage',
  '/packages/runner/durable-workflows',
  '/packages/runner/protocol-setup',
  '/packages/runner/step-lifecycle',
  '/packages/runner/events-and-exceptions',
  '/packages/runner/execution-examples',
  // Protocols
  '/packages/protocols/http-how-to',
  '/packages/protocols/http-reference',
  '/packages/protocols/safe-http-dispatcher',
  '/packages/protocols/soap-how-to',
  '/packages/protocols/soap-reference',
  '/packages/protocols/rpc-how-to',
  '/packages/protocols/rpc-reference',
  // Contracts
  '/packages/contracts/dto-and-ports-reference',
  '/packages/contracts/custom-plugins',
  '/packages/contracts/plugin-discovery',
  // CLI
  '/packages/cli/installation',
  '/packages/cli/quickstart',
  '/packages/cli/commands',
  // Integrations
  '/integrations/overview',
  '/integrations/laravel/installation-and-config',
  '/integrations/laravel/quickstart',
  '/integrations/laravel/durable-queues-and-webhooks',
  '/integrations/laravel/architecture-and-cli',
  '/integrations/drupal/installation-and-config',
  '/integrations/drupal/quickstart',
  '/integrations/drupal/durable-queues-and-webhooks',
  '/integrations/drupal/architecture-and-cli',
  '/integrations/symfony/installation-and-config',
  '/integrations/symfony/quickstart',
  '/integrations/symfony/durable-queues-and-webhooks',
  '/integrations/symfony/architecture-and-cli',
  '/integrations/magento2/installation-and-config',
  '/integrations/magento2/quickstart',
  '/integrations/magento2/durable-queues-and-webhooks',
  '/integrations/magento2/architecture-and-cli',
];

const MERMAID_PAGES = [
  { path: '/overview', name: 'Overview C4 architecture flowchart' },
  { path: '/architecture-and-execution', name: 'C4 component pipeline' },
  { path: '/packages/expression/openapi-interop', name: 'OpenAPI interop data flow' },
  { path: '/packages/sources/operation-resolution', name: 'Sources normalization pipeline' },
  { path: '/packages/engine/architecture', name: 'Engine component topology' },
  { path: '/packages/runner/step-lifecycle', name: 'Runner step state machine' },
  { path: '/packages/contracts/plugin-discovery', name: 'Plugin discovery flow' },
  { path: '/integrations/laravel/architecture-and-cli', name: 'Laravel bridge container topology' },
  { path: '/integrations/drupal/architecture-and-cli', name: 'Drupal bridge wiring topology' },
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

test.describe('Docs Site — Pages, Diátaxis Badges & Links', () => {
  for (const path of ALL_DOC_PAGES) {
    test(`page loads cleanly with valid links: ${path}`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('.navbar__title')).toContainText('php-arazzo');

      if (path !== '/') {
        const badge = page.locator('[data-diataxis]');
        await expect(badge, `Missing Diátaxis badge on ${path}`).toBeVisible();
      }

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
  test('landing page renders 2x2 library cards, CLI card, ecosystem pills, and valid links', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('h1')).toHaveText('php-arazzo');
    await expect(page.locator('.hero__subtitle')).toContainText('Arazzo 1.0–1.2 workflow descriptions');

    const cards = page.locator('.package-card');
    await expect(cards).toHaveCount(5);

    for (const pkg of ['document', 'expression', 'sources', 'runner']) {
      await expect(page.locator('.hero__packages')).toContainText(`composer require php-arazzo/arazzo-${pkg}`);
    }
    await expect(page.locator('.hero__cli')).toContainText('composer require php-arazzo/arazzo-cli');

    const ecosystemPills = page.locator('.hero__ecosystem .ecosystem-pill');
    await expect(ecosystemPills).toHaveCount(8);
    for (const item of ['core', 'engine', 'protocols', 'contracts', 'laravel-arazzo', 'drupal-arazzo', 'symfony-arazzo', 'magento2-arazzo']) {
      await expect(page.locator('.hero__ecosystem')).toContainText(item);
    }

    const startCta = page.locator('.hero__links a', { hasText: 'Get started in 5 minutes' });
    await expect(startCta).toHaveAttribute('href', '/getting-started');

    const footer = page.locator('footer.footer');
    await expect(footer).not.toContainText('Built with Docusaurus');
    await expect(footer).toContainText('Mohammed Alama');
    await expect(footer.locator('a[href="https://alama.dev/"]').first()).toBeVisible();
    await expect(footer.locator('a[href="https://www.linkedin.com/in/mohammed-alama/"]').first()).toBeVisible();
    await expect(footer.locator('a[href="https://www.linkedin.com/company/php-arazzo/"]').first()).toBeVisible();
    await expect(footer.locator('a[href="https://dev-null.sh/guilds/phparazzo"]').first()).toBeVisible();
    await expect(footer.locator('svg[class*="iconExternalLink"]')).toHaveCount(0);

    const footerPackagesCol = footer.locator('.footer__col', { hasText: 'Packages' });
    const footerPkgLinks = await footerPackagesCol.locator('.footer__link-item').allInnerTexts();
    expect(footerPkgLinks).toEqual([
      'php-arazzo/arazzo-document',
      'php-arazzo/arazzo-expression',
      'php-arazzo/arazzo-sources',
      'php-arazzo/arazzo-runner',
      'php-arazzo/arazzo-cli',
      'php-arazzo/laravel-arazzo',
      'php-arazzo/drupal-arazzo',
      'php-arazzo/symfony-arazzo',
      'php-arazzo/magento2-arazzo',
    ]);
  });

  test('navbar Packages and Integrations dropdowns include core packages and all 4 bridges', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const dropdown = page.locator('.navbar__item.dropdown', { hasText: 'Packages' });
    await dropdown.hover();

    for (const pkg of ['core', 'document', 'expression', 'sources', 'engine', 'runner', 'protocols', 'contracts', 'cli']) {
      await expect(dropdown.locator('.dropdown__menu a', { hasText: pkg }).first()).toBeVisible();
    }

    const integrations = page.locator('.navbar__item.dropdown', { hasText: 'Integrations' });
    await integrations.hover();
    for (const item of ['Bridge Parity', 'Laravel', 'Drupal', 'Symfony', 'Magento 2']) {
      await expect(integrations.locator('.dropdown__menu a', { hasText: item }).first()).toBeVisible();
    }

    await dropdown.hover();
    await dropdown.locator('.dropdown__menu a', { hasText: 'cli' }).first().click();
    await page.waitForURL(/\/packages\/cli\/installation/);
    await expect(page.locator('h1')).toContainText('Installation');
  });

  test('legacy /packages/laravel/quickstart redirects to /integrations/laravel/quickstart', async ({ page }) => {
    await page.goto('/packages/laravel/quickstart', { waitUntil: 'networkidle' });
    await page.waitForURL(/\/integrations\/laravel\/quickstart/);
    await expect(page.locator('h1')).toContainText('Laravel Quickstart');
  });

  test('navbar Issues and GitHub links point to valid repos', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const issuesLink = page.locator('.navbar a', { hasText: 'Issues' });
    await expect(issuesLink).toHaveAttribute('href', 'https://github.com/PHP-Arazzo/php-arazzo/issues');

    const githubLink = page.locator('.navbar a', { hasText: 'GitHub' });
    await expect(githubLink).toHaveAttribute('href', 'https://github.com/PHP-Arazzo');
  });

  test('version dropdown is visible and shows 1.0.0-alpha.2', async ({ page }) => {
    await page.goto('/overview', { waitUntil: 'networkidle' });

    const badge = page.locator('.theme-doc-version-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('1.0.0-alpha.2');
  });

  test('Try in playground link exists on default version quickstart and prefills editor', async ({ page }) => {
    await page.goto('/packages/document/quickstart', { waitUntil: 'networkidle' });

    const tryLink = page.locator('a', { hasText: /Try.*playground/i });
    await expect(tryLink).toBeVisible();
    await tryLink.click();

    await page.waitForURL(/\/packages\/document\/playground\?code=/);

    // Runtime auto-initializes on mount — no manual init button
    await expect(page.locator('.playground__load-btn')).toHaveCount(0);

    // Wait for editor (auto-init complete)
    await expect(page.locator('#playground-code')).toBeVisible({ timeout: 30_000 });

    const output = page.locator('.playground__output');
    await expect(output).toContainText('Title: User Lookup', { timeout: 30_000 });
    await expect(output).toContainText('Workflows: 1');
  });

  test('all 51 embedded live execution demo GIFs load cleanly', async ({ page }) => {
    const gifPages = [
      // Overview
      { path: '/overview', id: 'overview-arazzo-core' },
      { path: '/getting-started', id: 'getting-started' },
      { path: '/architecture-and-execution', id: 'architecture-and-execution' },
      // Core
      { path: '/packages/core/quickstart', id: 'core-quickstart' },
      { path: '/packages/core/reference', id: 'core-reference' },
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
      // Engine
      { path: '/packages/engine/architecture', id: 'engine-architecture' },
      { path: '/packages/engine/state-stores-and-locks', id: 'engine-state-stores-and-locks' },
      { path: '/packages/engine/policies-and-telemetry', id: 'engine-policies-and-telemetry' },
      // Runner
      { path: '/packages/runner/quickstart', id: 'runner-execute-workflow' },
      { path: '/packages/runner/usage', id: 'runner-step-and-preflight' },
      { path: '/packages/runner/usage', id: 'runner-error-recovery' },
      { path: '/packages/runner/usage', id: 'runner-idempotency-key' },
      { path: '/packages/runner/durable-workflows', id: 'runner-durable-workflows' },
      { path: '/packages/runner/protocol-setup', id: 'runner-protocols-soap-rpc' },
      { path: '/packages/runner/step-lifecycle', id: 'runner-step-lifecycle' },
      { path: '/packages/runner/events-and-exceptions', id: 'runner-events-and-exceptions' },
      // Protocols
      { path: '/packages/protocols/http-how-to', id: 'protocol-http-how-to' },
      { path: '/packages/protocols/http-reference', id: 'protocol-http-reference' },
      { path: '/packages/protocols/soap-how-to', id: 'protocol-soap-how-to' },
      { path: '/packages/protocols/soap-reference', id: 'protocol-soap-reference' },
      { path: '/packages/protocols/rpc-how-to', id: 'protocol-rpc-how-to' },
      { path: '/packages/protocols/rpc-reference', id: 'protocol-rpc-reference' },
      // Contracts
      { path: '/packages/contracts/dto-and-ports-reference', id: 'contracts-dto-and-ports' },
      { path: '/packages/contracts/custom-plugins', id: 'contracts-custom-plugins' },
      { path: '/packages/contracts/plugin-discovery', id: 'contracts-plugin-discovery' },
      // CLI
      { path: '/packages/cli/quickstart', id: 'cli-workflow' },
      { path: '/packages/cli/quickstart', id: 'cli-run' },
      { path: '/packages/cli/commands', id: 'cli-render-mermaid' },
      { path: '/packages/cli/commands', id: 'cli-validate-errors-and-protocols' },
      { path: '/packages/cli/commands', id: 'cli-render-markdown' },
      // Laravel
      { path: '/integrations/laravel/installation-and-config', id: 'laravel-installation-and-config' },
      { path: '/integrations/laravel/quickstart', id: 'laravel-quickstart' },
      { path: '/integrations/laravel/durable-queues-and-webhooks', id: 'laravel-durable-queues-and-webhooks' },
      { path: '/integrations/laravel/architecture-and-cli', id: 'laravel-architecture' },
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

test.describe('Docs Site — WCAG 2.1 AA Contrast (Light & Dark)', () => {
  const CONTRAST_ROUTES = [
    '/',
    '/overview',
    '/getting-started',
    '/packages/document/validation-rules',
    '/packages/document/playground',
    '/packages/sources/supported-formats',
    '/packages/cli/commands',
    '/integrations/overview',
    '/integrations/laravel/quickstart',
    '/integrations/drupal/quickstart',
  ];

  for (const theme of ['light', 'dark']) {
    test(`all visible text passes WCAG AA contrast in ${theme} mode`, async ({ browser }) => {
      const context = await browser.newContext({
        colorScheme: theme,
        viewport: { width: 1280, height: 900 },
      });
      const page = await context.newPage();
      const violations = [];

      try {
        for (const route of CONTRAST_ROUTES) {
          await page.goto(route, { waitUntil: 'networkidle' });
          await page.evaluate((t) => {
            document.documentElement.setAttribute('data-theme', t);
            localStorage.setItem('theme', t);
          }, theme);
          await page.waitForTimeout(100);

          if (route === '/') {
            await page.locator('.navbar__item.dropdown', { hasText: 'Packages' }).hover();
            await page.waitForTimeout(80);
          }

          const routeViolations = await page.evaluate(() => {
            function parseRgba(str) {
              if (!str || str === 'transparent') return [0, 0, 0, 0];
              const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
              if (!m) return null;
              return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
            }
            function blend(fg, bg) {
              const a = fg[3];
              return [
                fg[0] * a + bg[0] * (1 - a),
                fg[1] * a + bg[1] * (1 - a),
                fg[2] * a + bg[2] * (1 - a),
                1,
              ];
            }
            function getEffectiveBg(el) {
              const layers = [];
              let cur = el;
              while (cur && cur.nodeType === 1) {
                const style = getComputedStyle(cur);
                const bg = parseRgba(style.backgroundColor);
                if (bg && bg[3] > 0) {
                  layers.push(bg);
                  if (bg[3] >= 0.999) break;
                }
                cur = cur.parentElement;
              }
              let acc = [255, 255, 255, 1];
              for (let i = layers.length - 1; i >= 0; i--) {
                acc = blend(layers[i], acc);
              }
              return acc;
            }
            function relLum([r, g, b]) {
              const [rs, gs, bs] = [r, g, b].map((c) => {
                const s = c / 255;
                return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
              });
              return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
            }
            function contrast(c1, c2) {
              const l1 = relLum(c1);
              const l2 = relLum(c2);
              return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
            }
            function rgbHex([r, g, b]) {
              return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
            }

            const found = [];
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) {
              const text = node.textContent.trim();
              if (!text) continue;
              const el = node.parentElement;
              if (!el || el.closest('svg, script, style, .prism-code, pre, [aria-hidden="true"]')) continue;
              const style = getComputedStyle(el);
              if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) < 0.05) continue;
              const rect = el.getBoundingClientRect();
              if (rect.width < 1 || rect.height < 1) continue;

              const fgRaw = parseRgba(style.color);
              if (!fgRaw) continue;
              const bg = getEffectiveBg(el);
              const fg = blend([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * parseFloat(style.opacity)], bg);
              const ratio = contrast(fg, bg);

              const fontSize = parseFloat(style.fontSize);
              const fontWeight = parseInt(style.fontWeight, 10) || 400;
              const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
              const threshold = isLarge ? 3.0 : 4.5;

              if (ratio < threshold) {
                found.push(
                  `${el.tagName.toLowerCase()}.${(el.className || '').toString().trim().split(/\s+/).join('.')} ratio=${ratio.toFixed(2)} (<${threshold}) fg=${rgbHex(fg)} bg=${rgbHex(bg)} "${text.slice(0, 35)}"`,
                );
              }
            }
            return found;
          });

          for (const v of routeViolations) {
            violations.push(`[${theme} ${route}] ${v}`);
          }
        }
      } finally {
        await context.close();
      }

      expect(violations, `WCAG AA contrast violations in ${theme} mode`).toEqual([]);
    });
  }
});

test.describe('Docs Site — SEO & GEO (Structured Data, Sitemap, Robots & LLMs.txt)', () => {
  test('robots.txt welcomes search & AI crawlers on canonical routes and blocks /next/', async ({ request }) => {
    const res = await request.get('/robots.txt');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain('Allow: /');
    expect(body).toContain('Disallow: /next/');
    expect(body).toContain('Sitemap: https://php-arazzo.github.io/sitemap.xml');
    for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
      expect(body).toContain(`User-agent: ${bot}`);
    }
  });

  test('sitemap.xml lists all canonical URLs and excludes /next and older alpha snapshots', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    const xml = await res.text();
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBe(ALL_DOC_PAGES.length);
    expect(locs.filter((u) => u.includes('/next'))).toEqual([]);
    expect(locs).toContain('https://php-arazzo.github.io/');
    expect(locs).toContain('https://php-arazzo.github.io/overview');
    expect(locs).toContain('https://php-arazzo.github.io/integrations/overview');
    expect(locs).toContain('https://php-arazzo.github.io/integrations/laravel/quickstart');
    expect(locs).toContain('https://php-arazzo.github.io/integrations/drupal/quickstart');
  });

  test('Google Tag Manager container + dataLayer present on every page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Container script present in head
    const gtmScript = page.locator('head script[src*="googletagmanager.com/gtm.js"]');
    await expect(gtmScript).toHaveCount(1);
    const gtmSrc = await gtmScript.getAttribute('src');
    expect(gtmSrc).toContain('GTM-K76V55J6');
    expect(await gtmScript.getAttribute('async')).toBe('');

    // dataLayer initialized before container loads
    const dataLayer = await page.evaluate(() => window.dataLayer);
    expect(Array.isArray(dataLayer)).toBe(true);

    // GTM noscript iframe present in page HTML (for non-JS visitors;
    // not queryable as DOM when scripts are enabled, so check HTML source)
    const html = await page.content();
    expect(html).toContain('googletagmanager.com/ns.html?id=GTM-K76V55J6');
  });

  test('llms.txt, llms-full.txt, and clean Markdown mirrors serve valid LLM-ready content', async ({ request }) => {
    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.status()).toBe(200);
    const llmsTxt = await llmsRes.text();
    expect(llmsTxt).toContain('# php-arazzo');
    expect(llmsTxt).toContain('Mohammed Alama');
    expect(llmsTxt).toContain('https://alama.dev/');
    expect(llmsTxt).toContain('https://www.linkedin.com/in/mohammed-alama/');
    expect(llmsTxt).toContain('https://www.linkedin.com/company/php-arazzo/');
    expect(llmsTxt).toContain('https://dev-null.sh/guilds/phparazzo');
    expect(llmsTxt).toContain('https://php-arazzo.github.io/llms-full.txt');

    const mdUrls = [...llmsTxt.matchAll(/https:\/\/php-arazzo\.github\.io(\/md\/[^\s)]+\.md)/g)].map((m) => m[1]);
    expect(mdUrls.length).toBe(ALL_DOC_PAGES.length - 1);

    const fullRes = await request.get('/llms-full.txt');
    expect(fullRes.status()).toBe(200);
    const fullTxt = await fullRes.text();
    expect(fullTxt).toContain('Author: Mohammed Alama (https://alama.dev/');
    expect(fullTxt).toContain(`Pages: ${ALL_DOC_PAGES.length - 1}`);
    expect(fullTxt.length).toBeGreaterThan(100_000);

    for (const sampleMd of ['/md/overview.md', '/md/getting-started.md', '/md/packages/document/playground.md']) {
      const mdRes = await request.get(sampleMd);
      expect(mdRes.status(), `Expected 200 for ${sampleMd}`).toBe(200);
      const mdBody = await mdRes.text();
      expect(mdBody).toContain('Canonical page: https://php-arazzo.github.io/');
      expect(mdBody).toContain('Author: Mohammed Alama (https://alama.dev/)');
      expect(mdBody).not.toContain('import Playground');
      expect(mdBody).not.toContain('<Playground');
    }
  });

  test('homepage emits Organization, WebSite, SoftwareSourceCode, and FAQPage JSON-LD without duplicate llms.txt links', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe('https://php-arazzo.github.io/');

    expect(await page.locator('link[rel="author"]').getAttribute('href')).toBe('https://alama.dev/');
    expect(await page.locator('meta[name="author"]').getAttribute('content')).toBe('Mohammed Alama');

    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('index, follow');

    const llmsLinks = await page.locator('link[rel="alternate"][type="text/plain"]').count();
    expect(llmsLinks).toBe(1);

    const faqCards = page.locator('.home-faq__card');
    await expect(faqCards).toHaveCount(6);

    const jsonLdScripts = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((els) => els.map((el) => JSON.parse(el.textContent || '{}')));

    const graphNodes = jsonLdScripts.flatMap((doc) => (Array.isArray(doc['@graph']) ? doc['@graph'] : [doc]));
    const graphTypes = graphNodes.map((n) => n['@type']);
    expect(graphTypes).toContain('Person');
    expect(graphTypes).toContain('Organization');
    expect(graphTypes).toContain('WebSite');
    expect(graphTypes).toContain('SoftwareSourceCode');
    expect(graphTypes).toContain('FAQPage');

    const personSchema = graphNodes.find((n) => n['@type'] === 'Person');
    expect(personSchema.name).toBe('Mohammed Alama');
    expect(personSchema.url).toBe('https://alama.dev/');
    expect(personSchema.sameAs).toContain('https://www.linkedin.com/in/mohammed-alama/');

    const orgSchema = graphNodes.find((n) => n['@type'] === 'Organization');
    expect(orgSchema.sameAs).toContain('https://www.linkedin.com/company/php-arazzo/');
    expect(orgSchema.sameAs).toContain('https://dev-null.sh/guilds/phparazzo');

    const faqSchema = jsonLdScripts.find((doc) => doc['@type'] === 'FAQPage');
    expect(faqSchema.mainEntity).toHaveLength(6);
  });

  test('doc pages emit TechArticle + BreadcrumbList JSON-LD and Markdown alternate link', async ({ page }) => {
    await page.goto('/overview', { waitUntil: 'networkidle' });

    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe('https://php-arazzo.github.io/overview');
    expect(await page.locator('meta[property="og:type"]').getAttribute('content')).toBe('article');
    expect(await page.locator('meta[property="article:author"]').getAttribute('content')).toBe('https://alama.dev/');
    expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('index, follow');
    expect(await page.locator('link[rel="alternate"][type="text/markdown"]').getAttribute('href')).toBe(
      'https://php-arazzo.github.io/md/overview.md',
    );

    const jsonLdScripts = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((els) => els.map((el) => JSON.parse(el.textContent || '{}')));

    const types = jsonLdScripts.flatMap((doc) =>
      Array.isArray(doc['@graph']) ? doc['@graph'].map((n) => n['@type']) : [doc['@type']],
    );
    expect(types).toContain('TechArticle');
    expect(types).toContain('BreadcrumbList');

    const article = jsonLdScripts.find((doc) => doc['@type'] === 'TechArticle');
    expect(article.url).toBe('https://php-arazzo.github.io/overview');
    expect(article.learningResourceType).toBe('Architectural Explanation');
    expect(article.author['@type']).toBe('Person');
    expect(article.author.name).toBe('Mohammed Alama');
    expect(article.author.url).toBe('https://alama.dev/');
    expect(article.author.sameAs).toContain('https://www.linkedin.com/in/mohammed-alama/');
  });

  test('pre-release /next/ pages set noindex and omit Markdown alternate links', async ({ page }) => {
    await page.goto('/next/overview', { waitUntil: 'networkidle' });

    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('noindex');
    await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveCount(0);
  });

  test('right-hand TOC uses concise names and inline PHP classes link subtly to GitHub main', async ({ page }) => {
    await page.goto('/packages/engine/policies-and-telemetry', { waitUntil: 'networkidle' });
    const tocText = await page.locator('.table-of-contents').innerText();
    expect(tocText).toContain('Runtime::RetryPolicy');
    expect(tocText).toContain('Engine::IdempotencyKeyInjector');
    expect(tocText).not.toContain('Alama\\Arazzo\\');

    const retryLink = page.locator('a.class-source-link', { hasText: 'Alama\\Arazzo\\Runtime\\Policy\\RetryPolicy' }).first();
    await expect(retryLink).toBeVisible();
    await expect(retryLink).toHaveAttribute(
      'href',
      'https://github.com/PHP-Arazzo/php-arazzo/blob/main/packages/engine/src/Runtime/Policy/RetryPolicy.php',
    );
    const shortHeadingLink = page.locator('h2 a.class-source-link', { hasText: 'Runtime::RetryPolicy' }).first();
    await expect(shortHeadingLink).toHaveAttribute(
      'href',
      'https://github.com/PHP-Arazzo/php-arazzo/blob/main/packages/engine/src/Runtime/Policy/RetryPolicy.php',
    );
    const dirLink = page.locator('a.class-source-link', { hasText: 'Alama\\Arazzo\\Runtime\\Telemetry\\*' }).first();
    await expect(dirLink).toHaveAttribute(
      'href',
      'https://github.com/PHP-Arazzo/php-arazzo/tree/main/packages/engine/src/Runtime/Telemetry',
    );

    const nestedAnchors = await page.locator('a a').count();
    expect(nestedAnchors).toBe(0);
  });

  test('fenced PHP code blocks link use imports and class usages subtly to GitHub main', async ({ page }) => {
    await page.goto('/packages/sources/quickstart', { waitUntil: 'networkidle' });

    const docUseLink = page
      .locator('.prism-code a.code-class-link', { hasText: 'Alama\\Arazzo\\Document\\Document' })
      .first();
    await expect(docUseLink).toBeVisible();
    await expect(docUseLink).toHaveAttribute(
      'href',
      'https://github.com/PHP-Arazzo/php-arazzo/blob/main/packages/document/src/Document.php',
    );

    const srcUseLink = page
      .locator('.prism-code a.code-class-link', { hasText: 'Alama\\Arazzo\\Sources\\Sources' })
      .first();
    await expect(srcUseLink).toHaveAttribute(
      'href',
      'https://github.com/PHP-Arazzo/php-arazzo/blob/main/packages/sources/src/Sources.php',
    );

    const docStaticLink = page
      .locator('.prism-code a.code-class-link')
      .filter({ hasText: /^Document$/ })
      .first();
    await expect(docStaticLink).toHaveAttribute(
      'href',
      'https://github.com/PHP-Arazzo/php-arazzo/blob/main/packages/document/src/Document.php',
    );

    const srcStaticLink = page
      .locator('.prism-code a.code-class-link')
      .filter({ hasText: /^Sources$/ })
      .first();
    await expect(srcStaticLink).toHaveAttribute(
      'href',
      'https://github.com/PHP-Arazzo/php-arazzo/blob/main/packages/sources/src/Sources.php',
    );

    // Non-class tokens like strings or variables must never be wrapped as class links
    await expect(page.locator('.prism-code a.code-class-link', { hasText: 'petstore' })).toHaveCount(0);
    await expect(page.locator('.prism-code a.code-class-link', { hasText: '$document' })).toHaveCount(0);
  });

  test('animated GIF demos freeze on the paused frame and resume', async ({ page }) => {
    await page.goto('/packages/cli/quickstart', { waitUntil: 'networkidle' });

    const firstGif = page.locator('img[data-gif-marked="true"]').first();
    await expect(firstGif).toBeVisible();
    const gifSrc = await firstGif.getAttribute('src');
    expect(gifSrc).toContain('.gif');

    // Frame 0 (what canvas.drawImage always returns) — used to prove the frozen
    // frame is NOT simply the first frame.
    const frame0 = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await new Promise((r) => (img.complete ? r() : (img.onload = r)));
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/png');
    }, gifSrc);

    // Let the animation advance so the paused frame is not frame 0.
    await page.waitForTimeout(1500);

    await firstGif.click();
    await expect(firstGif).toHaveAttribute('data-gif-paused', 'true');
    await expect
      .poll(async () => (await firstGif.getAttribute('src')) || '')
      .toMatch(/^data:image/);

    const pausedSrc = await firstGif.getAttribute('src');
    expect(pausedSrc).toMatch(/^data:image/);
    // The frozen frame must differ from frame 0 — this is the actual fix.
    expect(pausedSrc).not.toBe(frame0);

    // Click again to resume the animated GIF.
    await firstGif.click();
    await expect(firstGif).toHaveAttribute('data-gif-paused', 'false');
    const resumedSrc = await firstGif.getAttribute('src');
    expect(resumedSrc).not.toMatch(/^data:image/);
    expect(resumedSrc).toMatch(/\.gif$/);
    expect(new URL(resumedSrc).pathname).toBe(new URL(gifSrc, page.url()).pathname);
  });

  test('code blocks have native copy/wrap plus a try-in-playground button', async ({
    page,
  }) => {
    await page.goto('/packages/expression/quickstart', { waitUntil: 'networkidle' });

    const codeBlock = page.locator('.theme-code-block').first();
    await expect(codeBlock).toBeVisible();

    // Native Docusaurus buttons are preserved; ours is added to the same group.
    await expect(
      codeBlock.getByRole('button', { name: 'Copy code to clipboard' }),
    ).toHaveCount(1);
    const playBtn = codeBlock.getByRole('button', { name: 'Try in playground' });
    await expect(playBtn).toHaveCount(1);

    // Revealed on hover.
    await playBtn.hover();
    await expect(playBtn).toHaveCSS('opacity', '1');
  });

  test('copy button preserves code newlines', async ({ page }) => {
    await page.goto('/packages/expression/quickstart', { waitUntil: 'networkidle' });

    // Grant clipboard permissions (required in headless Chrome)
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);

    // Pick a multi-line PHP block so newline preservation is actually tested.
    const codeBlock = page.locator('.theme-code-block', { hasText: '<?php' }).first();
    const source = await codeBlock
      .locator('.token-line')
      .evaluateAll((els) => els.map((e) => e.textContent).join('\n'));

    await codeBlock.hover();
    await codeBlock.getByRole('button', { name: 'Copy code to clipboard' }).click();

    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard.trim()).toBe(source.trim());
    expect(clipboard).toContain('\n'); // not flattened into one line
  });

  test('try-in-playground button sends formatted code to the playground', async ({
    page,
  }) => {
    await page.goto('/packages/expression/quickstart', { waitUntil: 'networkidle' });

    const codeBlock = page.locator('.theme-code-block', { hasText: '<?php' }).first();
    const source = await codeBlock
      .locator('.token-line')
      .evaluateAll((els) => els.map((e) => e.textContent).join('\n'));

    await codeBlock.hover();
    await codeBlock.getByRole('button', { name: 'Try in playground' }).click();

    await page.waitForURL(/\/packages\/document\/playground\?code=/);

    // Client-side navigation renders the playground and prefills the editor
    // with correctly formatted (multi-line) code, keeping the runtime warm.
    const editor = page.locator('#playground-code');
    await expect(editor).toBeVisible({ timeout: 30_000 });
    await expect
      .poll(async () => (await editor.inputValue()).trim(), { timeout: 30_000 })
      .toBe(source.trim());
    expect(await editor.inputValue()).toContain('\n');
  });

  test('playground auto-initializes PHP runtime and prefills code from ?code=', async ({ page }) => {
    const sampleCode = '<?php echo "hello world";';
    await page.goto(
      '/packages/document/playground?code=' + encodeURIComponent(sampleCode),
      { waitUntil: 'networkidle' },
    );

    // No manual init button — runtime auto-initializes on mount
    await expect(page.locator('.playground__load-btn')).toHaveCount(0);

    // Editor is prefilled with the ?code= value
    const editor = page.locator('#playground-code');
    await expect(editor).toHaveValue(sampleCode);

    // Wait for runtime to finish loading
    await page.waitForFunction(() => {
      const el = document.querySelector('.playground__loading');
      return !el || el.offsetParent === null;
    }, { timeout: 30000 });
  });
});
