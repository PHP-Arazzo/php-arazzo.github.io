// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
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
    {
      type: 'category',
      label: 'cli — command-line tool',
      items: [
        'packages/cli/installation',
        'packages/cli/quickstart',
        'packages/cli/commands',
      ],
    },
  ],
};

export default sidebars;
