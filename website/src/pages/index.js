import React from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

export default function Home() {
  return (
    <Layout
      title="php-arazzo"
      description="Arazzo workflow descriptions for PHP"
    >
      <header className={clsx('hero', 'hero--primary')}>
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
          <p className="hero__subtitle">
            Arazzo workflow descriptions for PHP
          </p>
          <div className="hero__packages">
            <a
              href="/packages/document/installation"
              className={clsx('package-card', 'package-card--document')}
            >
              <h3>document</h3>
              <p>Arazzo 1.0/1.1 parser and linter — 75 validation rules</p>
              <code>composer require php-arazzo/arazzo-document</code>
            </a>
            <a
              href="/packages/expression/installation"
              className={clsx('package-card', 'package-card--expression')}
            >
              <h3>expression</h3>
              <p>Runtime expressions: JSON Pointer, JSONPath, XPath</p>
              <code>composer require php-arazzo/arazzo-expression</code>
            </a>
            <a
              href="/packages/sources/installation"
              className={clsx('package-card', 'package-card--sources')}
            >
              <h3>sources</h3>
              <p>Fetch and normalize OpenAPI, AsyncAPI and WSDL specs</p>
              <code>composer require php-arazzo/arazzo-sources</code>
            </a>
            <a
              href="/packages/runner/installation"
              className={clsx('package-card', 'package-card--runner')}
            >
              <h3>runner</h3>
              <p>Execute Arazzo workflows step by step</p>
              <code>composer require php-arazzo/arazzo-runner</code>
            </a>
          </div>
          <div className="hero__links">
            <Link href="https://github.com/orgs/PHP-Arazzo/issues" className="button button--primary">
              Report an issue
            </Link>
            <Link href="https://github.com/PHP-Arazzo" className="button button--secondary">
              GitHub organisation
            </Link>
          </div>
        </div>
      </header>
      <main>
        <section className="container margin-vert--xl">
          <h2>What is Arazzo?</h2>
          <p>
            Arazzo is a specification for describing API workflows — sequences of
            calls to OpenAPI-described APIs with inputs, outputs and conditional
            steps. php-arazzo is an independent PHP implementation: parse, validate
            and execute Arazzo documents in your application.
          </p>
          <p>
            Start with <Link to="/packages/document/installation">document</Link> to validate
            Arazzo files, or <Link to="/packages/runner/installation">runner</Link> to execute
            them.
          </p>
        </section>
      </main>
      <style jsx>{`
        .hero {
          padding: 4rem 0 2rem;
          text-align: center;
        }
        .hero__logo {
          margin-bottom: 1rem;
        }
        .hero__title {
          font-size: 2rem;
          margin: 0 0 0.5rem;
          letter-spacing: -0.5px;
        }
        .hero__subtitle {
          font-size: 1.125rem;
          color: var(--ifm-color-secondary);
          margin: 0 0 2rem;
        }
        .hero__packages {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1rem;
          max-width: 800px;
          margin: 0 auto 3rem;
        }
        .package-card {
          border: 1px solid var(--ifm-color-border);
          border-radius: 8px;
          padding: 1.5rem;
          text-decoration: none;
          color: inherit;
          transition: border-color 0.2s;
        }
        .package-card:hover {
          border-color: var(--ifm-color-primary);
        }
        .package-card h3 {
          margin: 0 0 0.5rem;
          font-size: 1.25rem;
        }
        .package-card p {
          margin: 0 0 1rem;
          font-size: 0.95rem;
          color: var(--ifm-color-secondary);
        }
        .package-card code {
          display: block;
          margin-top: 0.5rem;
          padding: 0.5rem;
          background: var(--ifm-code-background);
          border-radius: 4px;
          font-size: 0.875rem;
          word-break: break-all;
        }
        .hero__links {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-top: 1rem;
        }
        .button--secondary {
          background: transparent;
          border: 1px solid var(--ifm-color-border);
          color: var(--ifm-color-primary);
        }
        @media (max-width: 640px) {
          .hero__packages {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </Layout>
  );
}
