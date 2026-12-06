import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

export default function Home() {
  return (
    <Layout title="php-arazzo" description="Arazzo workflow descriptions for PHP">
      <header className="hero hero--primary">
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
          <p className="hero__subtitle">Arazzo workflow descriptions for PHP</p>
          <div className="hero__packages">
            <a href="/packages/document/installation" className="package-card">
              <h3>document</h3>
              <p>Arazzo 1.0/1.1 parser and linter — 75 validation rules</p>
              <code>composer require php-arazzo/arazzo-document</code>
            </a>
            <a href="/packages/expression/installation" className="package-card">
              <h3>expression</h3>
              <p>Runtime expressions: JSON Pointer, JSONPath, XPath</p>
              <code>composer require php-arazzo/arazzo-expression</code>
            </a>
            <a href="/packages/sources/installation" className="package-card">
              <h3>sources</h3>
              <p>Fetch and normalize OpenAPI, AsyncAPI and WSDL specs</p>
              <code>composer require php-arazzo/arazzo-sources</code>
            </a>
            <a href="/packages/runner/installation" className="package-card">
              <h3>runner</h3>
              <p>Execute Arazzo workflows step by step</p>
              <code>composer require php-arazzo/arazzo-runner</code>
            </a>
          </div>
          <div className="hero__links">
            <Link href="https://github.com/orgs/PHP-Arazzo/issues" className="button button--primary button--lg">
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
            Arazzo is a specification for describing API workflows — sequences of calls
            to OpenAPI-described APIs with inputs, outputs and conditional steps.
            php-arazzo is an independent PHP implementation: parse, validate and execute
            Arazzo documents in your application.
          </p>
          <div className="margin-vert--l">
            <Link to="/packages/document/installation" className="button button--primary button--lg">
              Start with document → validate Arazzo files
            </Link>
            <Link to="/packages/runner/installation" className="button button--secondary button--lg ml-3">
              Or runner → execute workflows
            </Link>
          </div>
        </section>
      </main>
      <style jsx>{`
        .hero {
          padding: 5rem 0 3rem;
          text-align: center;
        }
        .hero__logo {
          margin-bottom: 1.5rem;
        }
        .hero__logo img {
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .hero__title {
          font-size: 2.5rem;
          margin: 0 0 0.75rem;
          letter-spacing: -0.5px;
        }
        .hero__subtitle {
          font-size: 1.25rem;
          color: var(--ifm-color-content-secondary);
          margin: 0 0 2.5rem;
        }
        .hero__packages {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1.25rem;
          max-width: 900px;
          margin: 0 auto 3rem;
        }
        .package-card {
          border: 1px solid var(--ifm-color-border);
          border-radius: 10px;
          padding: 1.75rem;
          text-decoration: none;
          color: inherit;
          background: var(--ifm-background-surface-color);
          transition: transform 0.15s, border-color 0.15s;
        }
        .package-card:hover {
          transform: translateY(-2px);
          border-color: var(--ifm-color-primary);
        }
        .package-card h3 {
          margin: 0 0 0.75rem;
          font-size: 1.35rem;
        }
        .package-card p {
          margin: 0 0 1.25rem;
          font-size: 0.95rem;
          color: var(--ifm-color-content-secondary);
        }
        .package-card code {
          display: block;
          padding: 0.75rem;
          border-radius: 6px;
          font-size: 0.85rem;
          word-break: break-all;
        }
        .hero__links {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-top: 1rem;
        }
        .ml-3 {
          margin-left: 1rem;
        }
        @media (max-width: 640px) {
          .hero__packages {
            grid-template-columns: 1fr;
          }
          .hero__links {
            flex-direction: column;
            align-items: center;
          }
          .ml-3 {
            margin-left: 0;
            margin-top: 0.75rem;
          }
        }
      `}</style>
    </Layout>
  );
}
