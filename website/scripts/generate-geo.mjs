#!/usr/bin/env node
/**
 * Generates Generative Engine Optimization (GEO) artifacts for php-arazzo docs:
 *   1. website/static/llms.txt         — llmstxt.org-compliant documentation index
 *   2. website/static/llms-full.txt    — complete clean Markdown corpus of all docs
 *   3. website/static/md/<slug>.md     — clean per-page Markdown mirrors referenced by
 *                                        <link rel="alternate" type="text/markdown">
 *
 * Usage:
 *   node scripts/generate-geo.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sidebars from '../sidebars.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(WEBSITE_DIR, 'docs');
const STATIC_DIR = path.join(WEBSITE_DIR, 'static');
const MD_OUT_DIR = path.join(STATIC_DIR, 'md');
const SITE_URL = 'https://php-arazzo.github.io';
const ORG_LINKEDIN = 'https://www.linkedin.com/company/php-arazzo/';
const ORG_GUILD = 'https://dev-null.sh/guilds/phparazzo';
const AUTHOR_NAME = 'Mohammed Alama';
const AUTHOR_URL = 'https://alama.dev/';
const AUTHOR_LINKEDIN = 'https://www.linkedin.com/in/mohammed-alama/';

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: content };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.+?)\s*$/);
    if (kv) data[kv[1]] = kv[2].replace(/^['"]|['"]$/g, '');
  }
  return { data, body: content.slice(match[0].length) };
}

function buildDocLookup(rootDir, base = rootDir, map = new Map()) {
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      buildDocLookup(full, base, map);
    } else if (entry.isFile() && /\.(md|mdx)$/.test(entry.name)) {
      const rel = path.relative(base, full).replace(/\\/g, '/');
      const noExt = rel.replace(/\.(md|mdx)$/, '');
      const raw = fs.readFileSync(full, 'utf8');
      const { data, body } = parseFrontmatter(raw);
      const dir = path.posix.dirname(noExt);
      const docId = data.id ? (dir === '.' ? data.id : `${dir}/${data.id}`) : noExt;
      const slug = (data.slug || `/${noExt}`).replace(/^\/+|\/+$/g, '');
      const record = {
        docId,
        rel,
        slug,
        url: `${SITE_URL}/${slug}`,
        mdUrl: `${SITE_URL}/md/${slug}.md`,
        title: data.title || path.posix.basename(noExt),
        description: data.description || '',
        diataxis: data.diataxis || 'reference',
        body,
      };
      map.set(docId, record);
      map.set(noExt, record);
    }
  }
  return map;
}

function cleanMarkdownForLlm(body) {
  const normalized = body
    // Remove MDX component imports and interactive JSX tags
    .replace(/^import\s+.*$/gm, '')
    .replace(/^<Playground\s*\/>\s*$/gm, '_Interactive PHP 8.4 WebAssembly playground available on the web page._')
    // Convert Docusaurus admonitions to plain blockquotes
    .replace(/^:::(\w+)(?:\s+([^\n]+))?\r?\n([\s\S]*?)^:::\s*$/gm, (_, kind, title, inner) => {
      const label = title ? `${kind.toUpperCase()} — ${title.trim()}` : kind.toUpperCase();
      const quoted = inner
        .trim()
        .split(/\r?\n/)
        .map((l) => `> ${l}`)
        .join('\n');
      return `> **${label}**\n${quoted}`;
    })
    // Keep image alt text as concise caption lines without binary GIF links cluttering tokens
    .replace(/^!\[([^\]]+)\]\(\/img\/demos\/[^)]+\)\s*$/gm, '_Verified live terminal demo: $1._');

  // Rewrite root-relative doc links outside fenced code blocks to absolute canonical URLs
  const lines = normalized.split(/\r?\n/);
  let inFence = false;
  let fenceChar = '';
  for (let i = 0; i < lines.length; i++) {
    const fence = lines[i].match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (!inFence) {
        inFence = true;
        fenceChar = fence[1][0];
      } else if (fence[1][0] === fenceChar) {
        inFence = false;
        fenceChar = '';
      }
      continue;
    }
    if (!inFence) {
      lines[i] = lines[i].replace(/(\[[^\]]+\]\()(\/(?!\/)[^)\s]+)(\))/g, `$1${SITE_URL}$2$3`);
    }
  }

  return lines
    .join('\n')
    // Collapse excess blank lines
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function collectCategories(items, lookup, prefix = '') {
  const sections = [];
  for (const item of items) {
    if (typeof item === 'string') {
      const doc = lookup.get(item);
      if (!doc) throw new Error(`Sidebar doc id not found: ${item}`);
      sections.push({ label: prefix || 'Documentation', docs: [doc] });
      continue;
    }
    if (item.type === 'category') {
      const heading = prefix ? `${prefix} / ${item.label}` : item.label;
      const directDocs = [];
      const subSections = [];
      for (const child of item.items) {
        if (typeof child === 'string') {
          const doc = lookup.get(child);
          if (!doc) throw new Error(`Sidebar doc id not found: ${child}`);
          directDocs.push(doc);
        } else if (child.type === 'category') {
          subSections.push(...collectCategories([child], lookup, item.label));
        }
      }
      if (directDocs.length > 0) {
        sections.push({ label: heading, docs: directDocs });
      }
      sections.push(...subSections);
    }
  }
  return sections;
}

const lookup = buildDocLookup(DOCS_DIR);
const sections = collectCategories(sidebars.docs, lookup);
const allDocs = sections.flatMap((s) => s.docs);

// 1. Write clean per-page Markdown mirrors under website/static/md/
fs.rmSync(MD_OUT_DIR, { recursive: true, force: true });
for (const doc of allDocs) {
  const outPath = path.join(MD_OUT_DIR, `${doc.slug}.md`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const cleaned = cleanMarkdownForLlm(doc.body);
  const content = [
    `<!-- Canonical URL: ${doc.url} -->`,
    `<!-- Diátaxis mode: ${doc.diataxis} -->`,
    '',
    cleaned,
    '',
    '---',
    `Canonical page: ${doc.url}`,
    `Author: ${AUTHOR_NAME} (${AUTHOR_URL})`,
    `Full LLM index: ${SITE_URL}/llms.txt`,
    '',
  ].join('\n');
  fs.writeFileSync(outPath, content, 'utf8');
}

// 2. Write website/static/llms.txt (llmstxt.org specification)
const llmsLines = [
  '# php-arazzo',
  '',
  '> Independent, modular PHP 8.4+ implementation of the OpenAPI Initiative Arazzo Specification (versions 1.0.x, 1.1.x, and 1.2.x). Includes 11 Composer packages under `Alama\\Arazzo\\` (`php-arazzo/arazzo-*`) plus the Laravel bridge (`alama/laravel-arazzo`) for parsing, 72-rule validation, runtime expressions (JSON Pointer, RFC 9535 JSONPath, XPath), spec normalization (OpenAPI 3.0/3.1, AsyncAPI 2.x/3.x, WSDL, Protobuf), synchronous and durable workflow execution, and the `vendor/bin/arazzo` CLI.',
  '',
  `- Author: ${AUTHOR_NAME} (${AUTHOR_URL} · ${AUTHOR_LINKEDIN})`,
  '- Repository: https://github.com/PHP-Arazzo/php-arazzo',
  '- Laravel Bridge: https://github.com/PHP-Arazzo/laravel-arazzo',
  `- LinkedIn: ${ORG_LINKEDIN}`,
  `- Community Guild: ${ORG_GUILD}`,
  '- Specification: https://spec.openapis.org/arazzo/latest.html',
  `- Full Markdown Corpus: ${SITE_URL}/llms-full.txt`,
  `- Sitemap: ${SITE_URL}/sitemap.xml`,
  '',
];

for (const section of sections) {
  llmsLines.push(`## ${section.label}`);
  llmsLines.push('');
  for (const doc of section.docs) {
    const desc = doc.description ? `: [${doc.diataxis}] ${doc.description}` : `: [${doc.diataxis}]`;
    llmsLines.push(`- [${doc.title}](${doc.mdUrl}) ([web](${doc.url}))${desc}`);
  }
  llmsLines.push('');
}

fs.writeFileSync(path.join(STATIC_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8');

// 3. Write website/static/llms-full.txt (complete corpus)
const fullParts = [
  '# php-arazzo — Complete Official Documentation (PHP 8.4+, Arazzo 1.0–1.2)',
  '',
  `Author: ${AUTHOR_NAME} (${AUTHOR_URL} · ${AUTHOR_LINKEDIN})`,
  `Index: ${SITE_URL}/llms.txt`,
  `Website: ${SITE_URL}/`,
  `Monorepo: https://github.com/PHP-Arazzo/php-arazzo`,
  `Laravel Bridge: https://github.com/PHP-Arazzo/laravel-arazzo`,
  `Pages: ${allDocs.length}`,
  '',
  '---',
  '',
];

for (const section of sections) {
  for (const doc of section.docs) {
    fullParts.push(`## ${section.label} — ${doc.title}`);
    fullParts.push(`URL: ${doc.url}`);
    fullParts.push(`Markdown: ${doc.mdUrl}`);
    fullParts.push(`Diátaxis: ${doc.diataxis}`);
    if (doc.description) fullParts.push(`Summary: ${doc.description}`);
    fullParts.push('');
    fullParts.push(cleanMarkdownForLlm(doc.body));
    fullParts.push('');
    fullParts.push('---');
    fullParts.push('');
  }
}

const fullText = fullParts.join('\n');
fs.writeFileSync(path.join(STATIC_DIR, 'llms-full.txt'), fullText, 'utf8');

const llmsKb = (Buffer.byteLength(llmsLines.join('\n'), 'utf8') / 1024).toFixed(1);
const fullKb = (Buffer.byteLength(fullText, 'utf8') / 1024).toFixed(1);
console.log(
  `✔ Generated GEO assets: llms.txt (${llmsKb} KB), llms-full.txt (${fullKb} KB), and ${allDocs.length} Markdown mirrors in website/static/md/.`,
);
