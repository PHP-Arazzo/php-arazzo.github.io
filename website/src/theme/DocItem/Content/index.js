import React from 'react';
import Head from '@docusaurus/Head';
import Content from '@theme-original/DocItem/Content';
import {useDoc} from '@docusaurus/plugin-content-docs/client';

const SITE_URL = 'https://php-arazzo.github.io';
const AUTHOR_URL = 'https://alama.dev/';
const AUTHOR_LINKEDIN = 'https://www.linkedin.com/in/mohammed-alama/';
const AUTHOR_ID = 'https://alama.dev/#person';

const MODE_META = {
  tutorial: {
    label: 'Tutorial',
    summary: 'Learning-oriented walkthrough',
    schemaType: 'Tutorial',
  },
  'how-to': {
    label: 'How-To Guide',
    summary: 'Task-oriented recipe',
    schemaType: 'How-To Guide',
  },
  reference: {
    label: 'Reference',
    summary: 'Authoritative specification and API lookup',
    schemaType: 'API Reference',
  },
  explanation: {
    label: 'Explanation',
    summary: 'Architecture and design concepts',
    schemaType: 'Architectural Explanation',
  },
  tool: {
    label: 'Interactive Tool',
    summary: 'Live browser sandbox',
    schemaType: 'Interactive Tool',
  },
};

export default function ContentWrapper(props) {
  const {frontMatter, metadata} = useDoc();
  const mode = typeof frontMatter?.diataxis === 'string' ? frontMatter.diataxis.toLowerCase() : null;
  const meta = mode ? MODE_META[mode] : null;

  const permalink = metadata?.permalink || '/';
  const isNext = permalink.startsWith('/next/') || permalink === '/next';
  const cleanPath = permalink.replace(/^\/next(?=\/|$)/, '') || '/';
  const canonicalUrl = `${SITE_URL}${cleanPath}`;
  const mdSlug = cleanPath.replace(/^\/+|\/+$/g, '') || 'overview';
  const markdownUrl = `${SITE_URL}/md/${mdSlug}.md`;

  const techArticleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: metadata?.title || frontMatter?.title || 'php-arazzo Documentation',
    description: metadata?.description || frontMatter?.description || '',
    url: canonicalUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    inLanguage: 'en',
    proficiencyLevel: 'Expert',
    ...(meta ? {learningResourceType: meta.schemaType} : {}),
    author: {
      '@type': 'Person',
      '@id': AUTHOR_ID,
      name: 'Mohammed Alama',
      url: AUTHOR_URL,
      sameAs: [AUTHOR_URL, AUTHOR_LINKEDIN],
    },
    publisher: {
      '@type': 'Organization',
      name: 'PHP-Arazzo',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/img/apple-touch-icon.png`,
      },
    },
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'php-arazzo Documentation',
      url: `${SITE_URL}/`,
    },
    about: [
      {
        '@type': 'Thing',
        name: 'Arazzo Specification',
        sameAs: 'https://spec.openapis.org/arazzo/latest.html',
      },
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${SITE_URL}/#software`,
        name: 'php-arazzo',
      },
    ],
  };

  return (
    <>
      <Head>
        <meta property="og:type" content="article" />
        <meta property="article:author" content={AUTHOR_URL} />
        {!isNext && (
          <link
            rel="alternate"
            type="text/markdown"
            href={markdownUrl}
            title={`${metadata?.title || 'Documentation'} (Markdown for LLMs)`}
          />
        )}
        <script type="application/ld+json">{JSON.stringify(techArticleJsonLd)}</script>
      </Head>
      {meta && (
        <div className={`diataxis-bar diataxis-bar--${mode}`} data-diataxis={mode}>
          <span className="diataxis-pill">{meta.label}</span>
          <span className="diataxis-summary">{meta.summary}</span>
        </div>
      )}
      <Content {...props} />
    </>
  );
}
