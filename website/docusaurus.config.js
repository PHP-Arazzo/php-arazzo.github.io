// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'php-arazzo',
  tagline: 'Arazzo workflow descriptions for PHP',
  favicon: 'img/favicon.ico',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true,
  },

  // Set the production url of your site here
  url: 'https://PHP-Arazzo.github.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment of a user/org page repo, baseUrl is '/'
  baseUrl: '/',

  // GitHub pages deployment config.
  organizationName: 'PHP-Arazzo',
  projectName: 'php-arazzo.github.io',

  onBrokenLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang.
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
          editUrl: 'https://github.com/PHP-Arazzo/php-arazzo-docs/tree/main/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themes: ['@docusaurus/theme-mermaid'],

  clientModules: [
    require.resolve('./src/clientModules/mermaid.js'),
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/social-preview.png',
      colorMode: {
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'php-arazzo',
        logo: {
          alt: 'php-arazzo',
          src: 'https://raw.githubusercontent.com/PHP-Arazzo/.github/main/brand/php-arazzo-avatar-light.svg',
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
              {label: 'document', to: '/packages/document/installation'},
              {label: 'expression', to: '/packages/expression/installation'},
              {label: 'sources', to: '/packages/sources/installation'},
              {label: 'runner', to: '/packages/runner/installation'},
            ],
          },
          {
            href: 'https://github.com/orgs/PHP-Arazzo/issues',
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
                label: 'Versioning',
                to: '/versioning',
              },
              {
                label: 'Contributing',
                to: '/contributing',
              },
            ],
          },
          {
            title: 'Packages',
            items: [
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
                label: 'runner',
                to: '/packages/runner/installation',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'Issues',
                href: 'https://github.com/orgs/PHP-Arazzo/issues',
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
      mermaid: {
        theme: { light: 'default', dark: 'dark' },
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
