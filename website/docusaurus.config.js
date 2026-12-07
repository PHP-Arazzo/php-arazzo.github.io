// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'php-arazzo',
  tagline: 'Arazzo workflow descriptions for PHP',
  favicon: 'img/favicon.ico',

  headTags: [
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
  ],

  future: {
    v4: true,
  },

  url: 'https://PHP-Arazzo.github.io',
  baseUrl: '/',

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
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themes: ['@docusaurus/theme-mermaid'],

  clientModules: ['./src/clientModules/d3-transition.js'],

  themeConfig: /** @type {import('@docusaurus/preset-classic').ThemeConfig} */ ({
    image: 'img/social-preview.png',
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
            {label: 'laravel-arazzo (Laravel bridge)', to: '/packages/laravel/quickstart'},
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
          ],
        },
        {
          title: 'Packages',
          items: [
            {
              label: 'core',
              to: '/packages/core/quickstart',
            },
            {
              label: 'document',
              to: '/packages/document/installation',
            },
            {
              label: 'expression',
              to: '/packages/expression/installation',
            },
            {
              label: 'sources',
              to: '/packages/sources/installation',
            },
            {
              label: 'engine',
              to: '/packages/engine/architecture',
            },
            {
              label: 'runner',
              to: '/packages/runner/installation',
            },
            {
              label: 'protocols',
              to: '/packages/protocols/http-how-to',
            },
            {
              label: 'contracts',
              to: '/packages/contracts/dto-and-ports-reference',
            },
            {
              label: 'cli',
              to: '/packages/cli/installation',
            },
            {
              label: 'laravel-arazzo',
              to: '/packages/laravel/quickstart',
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
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} PHP-Arazzo. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['php', 'bash', 'yaml', 'json'],
    },
  }),
};

export default config;
