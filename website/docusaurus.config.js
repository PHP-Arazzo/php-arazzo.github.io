// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';

const SITE_URL = 'https://php-arazzo.github.io';
const ORG_LINKEDIN = 'https://www.linkedin.com/company/php-arazzo/';
const ORG_GUILD = 'https://dev-null.sh/guilds/phparazzo';
const AUTHOR_URL = 'https://alama.dev/';
const AUTHOR_LINKEDIN = 'https://www.linkedin.com/in/mohammed-alama/';
const AUTHOR_ID = 'https://alama.dev/#person';

const SITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': AUTHOR_ID,
      name: 'Mohammed Alama',
      url: AUTHOR_URL,
      sameAs: [AUTHOR_URL, AUTHOR_LINKEDIN],
      knowsAbout: [
        'PHP',
        'Arazzo Specification',
        'OpenAPI',
        'AsyncAPI',
        'API Workflow Orchestration',
        'Laravel',
        'Drupal',
        'Symfony',
        'Magento 2',
      ],
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'PHP-Arazzo',
      url: SITE_URL,
      founder: {'@id': AUTHOR_ID},
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/img/apple-touch-icon.png`,
        width: 180,
        height: 180,
      },
      sameAs: [
        'https://github.com/PHP-Arazzo',
        'https://github.com/PHP-Arazzo/php-arazzo',
        'https://github.com/PHP-Arazzo/laravel-arazzo',
        'https://github.com/PHP-Arazzo/drupal-arazzo',
        'https://github.com/PHP-Arazzo/symfony-arazzo',
        'https://github.com/PHP-Arazzo/magento2-arazzo',
        ORG_LINKEDIN,
        ORG_GUILD,
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'php-arazzo Documentation',
      description:
        'Official documentation for php-arazzo — an independent PHP 8.4+ implementation of the OpenAPI Initiative Arazzo 1.0–1.2 Specification with 72 validation rules, sync/durable runners, CLI, and framework bridges for Laravel, Drupal, Symfony, and Magento 2.',
      inLanguage: 'en',
      author: {'@id': AUTHOR_ID},
      publisher: {'@id': `${SITE_URL}/#organization`},
    },
    {
      '@type': 'SoftwareSourceCode',
      '@id': `${SITE_URL}/#software`,
      name: 'php-arazzo',
      description:
        'Modular PHP 8.4+ parser, 72-rule validator, expression engine, spec normalizer, sync/durable workflow runner, protocol plugins (HTTP/OpenAPI, AsyncAPI, SOAP/WSDL, Protobuf RPC), and CLI for the Arazzo 1.0–1.2 Specification.',
      url: SITE_URL,
      codeRepository: 'https://github.com/PHP-Arazzo/php-arazzo',
      license: 'https://opensource.org/licenses/MIT',
      programmingLanguage: {
        '@type': 'ComputerLanguage',
        name: 'PHP',
      },
      runtimePlatform: 'PHP 8.4+',
      version: '1.0.0-alpha.1',
      author: {'@id': AUTHOR_ID},
      creator: {'@id': AUTHOR_ID},
      maintainer: {'@id': `${SITE_URL}/#organization`},
      keywords: [
        'Arazzo Specification',
        'PHP 8.4',
        'OpenAPI',
        'AsyncAPI',
        'API workflow orchestration',
        'JSONPath RFC 9535',
        'SOAP WSDL',
        'Protobuf gRPC',
        'Laravel workflows',
        'Drupal workflows',
        'Symfony workflows',
        'Magento 2 workflows',
      ],
    },
  ],
};

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'php-arazzo',
  tagline: 'Arazzo 1.0–1.2 workflow descriptions, validation, and execution for PHP 8.4+',
  favicon: 'img/favicon.ico',

  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'theme-color',
        content: '#1B1942',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/img/favicon.svg',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/img/apple-touch-icon.png',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'author',
        href: AUTHOR_URL,
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'alternate',
        type: 'text/plain',
        href: `${SITE_URL}/llms.txt`,
        title: 'LLMs.txt documentation index for AI assistants',
      },
    },
    {
      tagName: 'script',
      attributes: {
        type: 'application/ld+json',
      },
      innerHTML: JSON.stringify(SITE_JSON_LD),
    },
    // Google Tag Manager — dataLayer must be defined before the container script loads
    {
      tagName: 'script',
      attributes: {},
      innerHTML:
        'window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag(\'js\', new Date());',
    },
    {
      tagName: 'script',
      attributes: {
        async: true,
        src: 'https://www.googletagmanager.com/gtm.js?id=GTM-K76V55J6',
      },
    },
  ],

  future: {
    v4: true,
  },

  url: SITE_URL,
  baseUrl: '/',
  trailingSlash: false,

  organizationName: 'PHP-Arazzo',
  projectName: 'php-arazzo.github.io',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  markdown: {
    mermaid: true,
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          routeBasePath: '/',
          editUrl: 'https://github.com/PHP-Arazzo/php-arazzo.github.io/tree/main/website/',
          versions: {
            current: {
              noIndex: true,
            },
            '1.0.0-alpha.1': {
              noIndex: true,
            },
          },
        },
        blog: false,
        sitemap: {
          lastmod: 'date',
          changefreq: 'weekly',
          priority: 0.7,
          ignorePatterns: ['/next/**', '/next', '/1.0.0-alpha.1/**', '/1.0.0-alpha.1', '/packages/laravel/**'],
          createSitemapItems: async (params) => {
            const {defaultCreateSitemapItems, ...rest} = params;
            const items = await defaultCreateSitemapItems(rest);
            return items
              .filter(
                (item) =>
                  !item.url.includes('/next/') &&
                  !item.url.endsWith('/next') &&
                  !item.url.includes('/1.0.0-alpha.1/') &&
                  !item.url.endsWith('/1.0.0-alpha.1') &&
                  !item.url.includes('/packages/laravel/'),
              )
              .map((item) => {
                const pathname = new URL(item.url).pathname;
                if (pathname === '/') {
                  return {...item, priority: 1.0, changefreq: 'weekly'};
                }
                if (
                  pathname === '/overview' ||
                  pathname === '/getting-started' ||
                  pathname === '/architecture-and-execution'
                ) {
                  return {...item, priority: 0.9, changefreq: 'weekly'};
                }
                if (pathname === '/versioning' || pathname === '/contributing') {
                  return {...item, priority: 0.5, changefreq: 'monthly'};
                }
                return {...item, priority: 0.8, changefreq: 'weekly'};
              });
          },
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themes: ['@docusaurus/theme-mermaid'],

  plugins: [
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          {
            from: '/packages/laravel/installation-and-config',
            to: '/integrations/laravel/installation-and-config',
          },
          {
            from: '/packages/laravel/quickstart',
            to: '/integrations/laravel/quickstart',
          },
          {
            from: '/packages/laravel/durable-queues-and-webhooks',
            to: '/integrations/laravel/durable-queues-and-webhooks',
          },
          {
            from: '/packages/laravel/architecture',
            to: '/integrations/laravel/architecture-and-cli',
          },
        ],
      },
    ],
  ],

  clientModules: [
    './src/clientModules/d3-transition.js',
    './src/clientModules/gtm-noscript.js',
    './src/clientModules/gif-controller.js',
  ],

  themeConfig: /** @type {import('@docusaurus/preset-classic').ThemeConfig} */ ({
    image: 'img/social-preview.png',
    metadata: [
      {
        name: 'keywords',
        content:
          'php-arazzo, Arazzo Specification, Arazzo 1.0, Arazzo 1.1, Arazzo 1.2, PHP 8.4, OpenAPI workflows, AsyncAPI, SOAP WSDL, Protobuf gRPC, API workflow runner, JSONPath RFC 9535, Laravel workflows, PSR-18',
      },
      {name: 'author', content: 'Mohammed Alama'},
      {name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1'},
      {property: 'og:site_name', content: 'php-arazzo'},
      {property: 'og:type', content: 'website'},
      {property: 'og:image:width', content: '1280'},
      {property: 'og:image:height', content: '640'},
      {
        property: 'og:image:alt',
        content: 'php-arazzo — Modular Arazzo 1.0–1.2 workflow engine, parser, and CLI for PHP 8.4+',
      },
      {name: 'twitter:card', content: 'summary_large_image'},
    ],
    colorMode: {
      respectPrefersColorScheme: true,
    },
    mermaid: {
      theme: {light: 'default', dark: 'dark'},
    },
    navbar: {
      title: 'php-arazzo',
      logo: {
        alt: 'php-arazzo',
        src: 'https://raw.githubusercontent.com/PHP-Arazzo/.github/main/brand/php-arazzo-avatar-light.svg',
        srcDark: 'https://raw.githubusercontent.com/PHP-Arazzo/.github/main/brand/php-arazzo-avatar-dark.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docs',
          position: 'left',
          label: 'Docs',
        },
        {
          type: 'dropdown',
          label: 'Packages',
          position: 'left',
          items: [
            {label: 'core (composition root)', to: '/packages/core/quickstart'},
            {label: 'document (parser & linter)', to: '/packages/document/installation'},
            {label: 'expression (runtime expressions)', to: '/packages/expression/installation'},
            {label: 'sources (spec normalization)', to: '/packages/sources/installation'},
            {label: 'engine (state machine & stores)', to: '/packages/engine/architecture'},
            {label: 'runner (sync & durable execution)', to: '/packages/runner/installation'},
            {label: 'protocols (HTTP, SOAP, RPC)', to: '/packages/protocols/http-how-to'},
            {label: 'contracts (DTOs & plugins)', to: '/packages/contracts/dto-and-ports-reference'},
            {label: 'cli (vendor/bin/arazzo)', to: '/packages/cli/installation'},
          ],
        },
        {
          type: 'dropdown',
          label: 'Integrations',
          position: 'left',
          items: [
            {label: 'Bridge Parity & Milestones', to: '/integrations/overview'},
            {label: 'Laravel (laravel-arazzo)', to: '/integrations/laravel/quickstart'},
            {label: 'Drupal (drupal-arazzo)', to: '/integrations/drupal/quickstart'},
            {label: 'Symfony (symfony-arazzo — Planned)', to: '/integrations/symfony/installation-and-config'},
            {label: 'Magento 2 (magento2-arazzo — Planned)', to: '/integrations/magento2/installation-and-config'},
          ],
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
        },
        {
          href: 'https://github.com/PHP-Arazzo/php-arazzo/issues',
          label: 'Issues',
          position: 'right',
        },
        {
          href: 'https://github.com/PHP-Arazzo',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Overview',
              to: '/overview',
            },
            {
              label: 'Getting Started',
              to: '/getting-started',
            },
            {
              label: 'Architecture',
              to: '/architecture-and-execution',
            },
            {
              label: 'Versioning',
              to: '/versioning',
            },
            {
              label: 'Contributing',
              to: '/contributing',
            },
            {
              label: 'Playground',
              to: '/packages/document/playground',
            },
            {
              label: 'LLMs.txt (AI Index)',
              href: `${SITE_URL}/llms.txt`,
            },
          ],
        },
        {
          title: 'Packages',
          items: [
            {
              label: 'php-arazzo/arazzo-document',
              to: '/packages/document/installation',
            },
            {
              label: 'php-arazzo/arazzo-expression',
              to: '/packages/expression/installation',
            },
            {
              label: 'php-arazzo/arazzo-sources',
              to: '/packages/sources/installation',
            },
            {
              label: 'php-arazzo/arazzo-runner',
              to: '/packages/runner/installation',
            },
            {
              label: 'php-arazzo/arazzo-cli',
              to: '/packages/cli/installation',
            },
            {
              label: 'php-arazzo/laravel-arazzo',
              to: '/integrations/laravel/quickstart',
            },
            {
              label: 'php-arazzo/drupal-arazzo',
              to: '/integrations/drupal/quickstart',
            },
            {
              label: 'php-arazzo/symfony-arazzo',
              to: '/integrations/symfony/installation-and-config',
            },
            {
              label: 'php-arazzo/magento2-arazzo',
              to: '/integrations/magento2/installation-and-config',
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Package Issues',
              href: 'https://github.com/PHP-Arazzo/php-arazzo/issues',
            },
            {
              label: 'Docs Issues',
              href: 'https://github.com/PHP-Arazzo/php-arazzo.github.io/issues',
            },
            {
              label: 'Monorepo',
              href: 'https://github.com/PHP-Arazzo/php-arazzo',
            },
            {
              label: 'Organisation',
              href: 'https://github.com/PHP-Arazzo',
            },
            {
              label: 'LinkedIn (PHP-Arazzo)',
              href: ORG_LINKEDIN,
            },
            {
              label: 'Community Guild (dev-null.sh)',
              href: ORG_GUILD,
            },
            {
              label: 'llms-full.txt',
              href: `${SITE_URL}/llms-full.txt`,
            },
          ],
        },
        {
          title: 'Author',
          items: [
            {
              html: '<p class="footer__author-bio"><strong>Mohammed Alama</strong> — PHP &amp; API workflow architect, creator and maintainer of <code>php-arazzo</code>.</p>',
            },
            {
              label: 'Website (alama.dev)',
              href: AUTHOR_URL,
            },
            {
              label: 'LinkedIn',
              href: AUTHOR_LINKEDIN,
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} PHP-Arazzo · Crafted by <a href="${AUTHOR_URL}" rel="author">Mohammed Alama</a> (<a href="${AUTHOR_LINKEDIN}" rel="noopener noreferrer">LinkedIn</a>).`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['php', 'bash', 'yaml', 'json'],
    },
  }),
};

export default config;
