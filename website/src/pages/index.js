import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

export default function Home() {
  return (
    <Layout title="php-arazzo" description="Arazzo workflow descriptions for PHP">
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
          <p className="hero__subtitle">Arazzo workflow descriptions for PHP 8.4+</p>
          <div className="hero__packages">
            <Link to="/packages/document/installation" className="package-card">
              <h3>document</h3>
              <p>Arazzo 1.0–1.2 parser and validator — 72 modular validation rules</p>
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
          <div className="hero__links">
            <Link href="https://github.com/PHP-Arazzo/php-arazzo/issues" className="button button--primary button--lg">
              Report an issue
            </Link>
            <Link href="https://github.com/PHP-Arazzo" className="button button--secondary button--lg">
              GitHub organisation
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
            <code>php-arazzo</code> is an independent PHP 8.4 implementation: parse, validate,
            render, and execute Arazzo 1.0–1.2 workflows from PHP or the CLI.
          </p>
          <div className="margin-vert--l home-cta-row">
            <Link to="/packages/document/installation" className="button button--primary button--lg">
              Start with document → validate Arazzo files
            </Link>
            <Link to="/packages/cli/quickstart" className="button button--secondary button--lg">
              Try the CLI → validate &amp; run
            </Link>
            <Link to="/packages/runner/installation" className="button button--secondary button--lg">
              Or runner → execute workflows in PHP
            </Link>
          </div>
        </section>
      </main>
    </Layout>
  );
}
