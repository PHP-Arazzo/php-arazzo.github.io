// @ts-check

/**
 * Creating a sidebar enables you to:
 * - create an ordered group of docs
 * - render a sidebar for each doc of that group
 * - provide next/previous navigation
 *
 * The sidebars can be generated from the filesystem, or explicitly defined here.
 *
 * Create as many sidebars as you want.
 *
 * @type {import('@docusaurus/plugin-content-docs').SidebarsConfig}
 */
const sidebars = {
  docs: [
    {
      type: 'category',
      label: 'Overview',
      items: ['overview', 'versioning', 'contributing'],
    },
    {
      type: 'category',
      label: 'document — Arazzo parser & linter',
      items: [
        'packages/document/installation',
        'packages/document/quickstart',
        'packages/document/usage',
        'packages/document/arazzo-file-reference',
        'packages/document/validation-rules',
        'packages/document/ci-integration',
        'packages/document/examples',
        'packages/document/document-playground',
      ],
    },
    {
      type: 'category',
      label: 'expression — runtime expressions',
      items: [
        'packages/expression/installation',
        'packages/expression/quickstart',
        'packages/expression/usage',
        'packages/expression/expression-syntax',
        'packages/expression/openapi-interop',
        'packages/expression/examples',
      ],
    },
    {
      type: 'category',
      label: 'sources — fetch & normalize specs',
      items: [
        'packages/sources/installation',
        'packages/sources/quickstart',
        'packages/sources/usage',
        'packages/sources/supported-formats',
        'packages/sources/operation-resolution',
        'packages/sources/http-client-setup',
      ],
    },
    {
      type: 'category',
      label: 'runner — execute workflows',
      items: [
        'packages/runner/installation',
        'packages/runner/quickstart',
        'packages/runner/usage',
        'packages/runner/protocol-setup',
        'packages/runner/step-lifecycle',
        'packages/runner/execution-examples',
      ],
    },
  ],
};

export default sidebars;
