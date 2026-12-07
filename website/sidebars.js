// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docs: [
    {
      type: 'category',
      label: 'Overview',
      items: [
        'overview',
        'getting-started',
        'architecture-and-execution',
        'versioning',
        'contributing',
      ],
    },
    {
      type: 'category',
      label: 'core — composition root',
      items: [
        'packages/core/quickstart',
        'packages/core/reference',
      ],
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
        'packages/expression/reference',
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
      label: 'engine — state machine & runtime',
      items: [
        'packages/engine/architecture',
        'packages/engine/state-stores-and-locks',
        'packages/engine/policies-and-telemetry',
      ],
    },
    {
      type: 'category',
      label: 'runner — execute workflows',
      items: [
        'packages/runner/installation',
        'packages/runner/quickstart',
        'packages/runner/usage',
        'packages/runner/durable-workflows',
        'packages/runner/protocol-setup',
        'packages/runner/step-lifecycle',
        'packages/runner/events-and-exceptions',
        'packages/runner/execution-examples',
      ],
    },
    {
      type: 'category',
      label: 'protocols — transport plugins',
      items: [
        {
          type: 'category',
          label: 'protocol-http (HTTP & AsyncAPI)',
          items: [
            'packages/protocols/http-how-to',
            'packages/protocols/http-reference',
          ],
        },
        {
          type: 'category',
          label: 'protocol-soap (SOAP / WSDL)',
          items: [
            'packages/protocols/soap-how-to',
            'packages/protocols/soap-reference',
          ],
        },
        {
          type: 'category',
          label: 'protocol-rpc (gRPC / Twirp / Connect)',
          items: [
            'packages/protocols/rpc-how-to',
            'packages/protocols/rpc-reference',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'contracts — DTOs & plugin SPI',
      items: [
        'packages/contracts/dto-and-ports-reference',
        'packages/contracts/custom-plugins',
        'packages/contracts/plugin-discovery',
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
    {
      type: 'category',
      label: 'laravel-arazzo — Laravel bridge',
      items: [
        'packages/laravel/installation-and-config',
        'packages/laravel/quickstart',
        'packages/laravel/durable-queues-and-webhooks',
        'packages/laravel/architecture',
      ],
    },
  ],
};

export default sidebars;
