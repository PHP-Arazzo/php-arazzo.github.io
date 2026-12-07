import React from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

const SITE_URL = 'https://php-arazzo.github.io';
const AUTHOR_URL = 'https://alama.dev/';
const AUTHOR_LINKEDIN = 'https://www.linkedin.com/in/mohammed-alama/';

const HOME_FAQS = [
  {
    question: 'What is php-arazzo?',
    answer:
      'php-arazzo is an independent, modular PHP 8.4+ implementation of the OpenAPI Initiative Arazzo Specification (versions 1.0.x, 1.1.x, and 1.2.x), created and maintained by Mohammed Alama (alama.dev). It includes 11 Composer packages under the Alama\\Arazzo\\ namespace plus a Laravel bridge (alama/laravel-arazzo) for parsing, validating, rendering, and executing multi-step API workflows.',
  },
  {
    question: 'Which API specifications and protocols does php-arazzo support?',
    answer:
      'php-arazzo normalizes and executes workflows across OpenAPI 3.0 and 3.1, AsyncAPI 2.x and 3.x, nested Arazzo 1.0–1.2 documents, SOAP/WSDL via php-arazzo/arazzo-protocol-soap, and Protobuf RPC (gRPC, gRPC-Web, Twirp, and Connect) via php-arazzo/arazzo-protocol-rpc.',
  },
  {
    question: 'How many Arazzo validation rules does php-arazzo include?',
    answer:
      'ValidationRuleRegistry auto-discovers 72 validation rules across two phases: 55 core rules in php-arazzo/arazzo-document (schema plus semantic checks), 15 runtime-expression and selector rules in php-arazzo/arazzo-expression, plus step.wsdl_step and step.rpc_step from the SOAP and RPC protocol plugins.',
  },
  {
    question: 'Does php-arazzo support durable workflows and Laravel queues?',
    answer:
      'Yes. php-arazzo/arazzo-runner provides both synchronous in-process execution (Runner) and durable queue-driven execution (AsyncRunner) with correlation pause and webhook resume. alama/laravel-arazzo wires Laravel queues, Redis hot state and locks, Eloquent persistence tables, and POST /api/arazzo/webhooks/{correlationId}.',
  },
  {
    question: 'Can I install individual php-arazzo packages without the full suite?',
    answer:
      'Yes. All 11 packages in PHP-Arazzo/php-arazzo are independently installable via Composer on PHP 8.4+. Install php-arazzo/arazzo-document alone for linting in CI, php-arazzo/arazzo-expression for standalone JSONPath/XPath evaluation, or php-arazzo/arazzo-core for the full batteries-included composition root.',
  },
  {
    question: 'How can AI coding assistants and LLMs index php-arazzo documentation?',
    answer:
      'The documentation site publishes a concise /llms.txt index, a complete /llms-full.txt corpus of all 54 verified pages, and clean per-page Markdown mirrors under /md/*.md linked via rel="alternate" type="text/markdown".',
  },
];

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOME_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

export default function Home() {
  return (
    <Layout
      title="Arazzo 1.0–1.2 Workflow Engine, Parser & CLI for PHP 8.4+"
      description="Official documentation for php-arazzo — modular PHP 8.4+ implementation of the OpenAPI Arazzo 1.0–1.2 Specification with 72 validation rules, sync/durable runners, CLI, and Laravel bridge."
    >
      <Head>
        <script type="application/ld+json">{JSON.stringify(FAQ_JSON_LD)}</script>
      </Head>
      <header className="hero hero--primary home-hero">
        <div className="container">
          <picture className="hero__logo">
            <source
              media="(prefers-color-scheme: dark)"
              srcSet="https://raw.githubusercontent.com/PHP-Arazzo/.github/main/brand/php-arazzo-avatar-dark.svg"
            />
            <img
              alt="php-arazzo"
              src="https://raw.githubusercontent.com/PHP-Arazzo/.github/main/brand/php-arazzo-avatar-light.svg"
              width="120"
            />
          </picture>
          <h1 className="hero__title">php-arazzo</h1>
          <p className="hero__subtitle">Arazzo 1.0–1.2 workflow descriptions and execution for PHP 8.4+</p>
          <div className="hero__packages">
            <Link to="/packages/document/installation" className="package-card">
              <h3>document</h3>
              <p>Arazzo 1.0–1.2 parser and validator with 72 modular validation rules</p>
              <code>composer require php-arazzo/arazzo-document</code>
            </Link>
            <Link to="/packages/expression/installation" className="package-card">
              <h3>expression</h3>
              <p>Runtime expressions: JSON Pointer, JSONPath (RFC 9535), XPath &amp; criteria</p>
              <code>composer require php-arazzo/arazzo-expression</code>
            </Link>
            <Link to="/packages/sources/installation" className="package-card">
              <h3>sources</h3>
              <p>Fetch and normalize OpenAPI 3.x, AsyncAPI 2.x/3.x, WSDL &amp; Protobuf</p>
              <code>composer require php-arazzo/arazzo-sources</code>
            </Link>
            <Link to="/packages/runner/installation" className="package-card">
              <h3>runner</h3>
              <p>Execute workflows synchronously or durably across HTTP, AsyncAPI, SOAP &amp; RPC</p>
              <code>composer require php-arazzo/arazzo-runner</code>
            </Link>
          </div>
          <div className="hero__cli">
            <Link to="/packages/cli/installation" className="package-card package-card--cli">
              <h3>cli — terminal runner &amp; validator</h3>
              <p>
                Run, validate, list, explain, and render Arazzo workflows from the command line
                with automatic HTTP, AsyncAPI, SOAP, and RPC plugin discovery.
              </p>
              <code>composer require php-arazzo/arazzo-cli &amp;&amp; vendor/bin/arazzo validate workflow.arazzo.yaml</code>
            </Link>
          </div>
          <div className="hero__ecosystem" aria-label="Ecosystem and integrations">
            <span className="hero__ecosystem-label">Ecosystem &amp; Integrations:</span>
            <Link to="/packages/core/quickstart" className="ecosystem-pill">
              <code>core</code>
            </Link>
            <Link to="/packages/engine/architecture" className="ecosystem-pill">
              <code>engine</code>
            </Link>
            <Link to="/packages/protocols/http-how-to" className="ecosystem-pill">
              <code>protocols</code>
            </Link>
            <Link to="/packages/contracts/dto-and-ports-reference" className="ecosystem-pill">
              <code>contracts</code>
            </Link>
            <Link to="/packages/laravel/quickstart" className="ecosystem-pill">
              <code>laravel-arazzo</code>
            </Link>
          </div>
          <div className="hero__links">
            <Link to="/getting-started" className="button button--primary button--lg">
              Get started in 5 minutes
            </Link>
            <Link href="https://github.com/PHP-Arazzo/php-arazzo" className="button button--secondary button--lg">
              GitHub monorepo
            </Link>
          </div>
        </div>
      </header>
      <main>
        <section className="container margin-vert--xl text--center">
          <h2>What is Arazzo?</h2>
          <p className="paragraph--lead">
            Arazzo is an OpenAPI Initiative specification for describing API workflows — sequences
            of calls with inputs, outputs, dependencies, and conditional control flow.{' '}
            <code>php-arazzo</code> is an independent PHP 8.4+ implementation: parse, validate,
            render, and execute Arazzo 1.0–1.2 workflows from PHP, Laravel, or the CLI.
          </p>
          <div className="margin-vert--l home-cta-row">
            <Link to="/getting-started" className="button button--primary button--lg">
              5-minute tutorial → run a workflow
            </Link>
            <Link to="/packages/cli/quickstart" className="button button--secondary button--lg">
              Try the CLI → validate &amp; run
            </Link>
            <Link to="/packages/laravel/quickstart" className="button button--secondary button--lg">
              Laravel bridge → durable queues
            </Link>
          </div>
        </section>

        <section className="container margin-vert--xl home-faq" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text--center">
            Frequently Asked Questions
          </h2>
          <div className="home-faq__grid">
            {HOME_FAQS.map((item) => (
              <article key={item.question} className="home-faq__card">
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
          <p className="home-faq__ai-links text--center">
            For AI assistants and coding agents:{' '}
            <a href={`${SITE_URL}/llms.txt`}>llms.txt</a> ·{' '}
            <a href={`${SITE_URL}/llms-full.txt`}>llms-full.txt</a> ·{' '}
            <a href={`${SITE_URL}/sitemap.xml`}>sitemap.xml</a>
          </p>
          <p className="home-faq__ai-links text--center">
            Created and maintained by{' '}
            <a href={AUTHOR_URL} rel="author">
              Mohammed Alama
            </a>{' '}
            (<a href={AUTHOR_URL}>alama.dev</a> ·{' '}
            <a href={AUTHOR_LINKEDIN} rel="noopener noreferrer">
              LinkedIn
            </a>
            ).
          </p>
        </section>
      </main>
    </Layout>
  );
}
