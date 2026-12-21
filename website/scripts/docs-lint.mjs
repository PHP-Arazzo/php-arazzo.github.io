#!/usr/bin/env node
/**
 * Self-contained documentation quality gate for php-arazzo docs.
 *
 * Enforces:
 *   1. Valid Diátaxis frontmatter (`diataxis: tutorial | how-to | reference | explanation | tool`) on every doc page
 *   2. Exact 1:1 file and content parity between `website/docs/` and `website/versioned_docs/version-1.0.0-alpha.1/`
 *   3. Every embedded `/img/demos/*.gif` exists in `website/static/img/demos/`
 *   4. ASD-STE100 prose clarity rules (0 hard + 0 advisory: no semicolons, phrasal verbs,
 *      marketing adjectives, nominalizations, passive voice, present perfect, >25-word sentences,
 *      or verb synonym rotation)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(WEBSITE_DIR, 'docs');
const versions = JSON.parse(fs.readFileSync(path.join(WEBSITE_DIR, 'versions.json'), 'utf8'));
const LATEST_VERSION = versions[0];
const VERSIONED_DIR = path.join(WEBSITE_DIR, 'versioned_docs', `version-${LATEST_VERSION}`);
const STATIC_DIR = path.join(WEBSITE_DIR, 'static');

const ALLOWED_MODES = new Set(['tutorial', 'how-to', 'reference', 'explanation', 'tool']);

const PASSIVE_PARTICIPLES = 'given|taken|made|done|found|seen|known|shown|written|built|sent|set|run|read|kept|held|left|put';
const IRREGULAR_PARTICIPLES =
  'given|taken|made|done|found|seen|known|shown|written|built|sent|set|run|read|kept|held|left|put|cut|hit|let|shut|split|spread|begun|become|come|gone|got|gotten|lost|met|paid|said|sold|told|thought|brought|bought|caught|taught|won|worn|torn|born|drawn|grown|thrown|flown|driven|risen|chosen|broken|spoken|frozen|hidden|ridden|forgotten|fallen|eaten|beaten|understood|stood|struck|stuck|swung|hung|led|fed|bled|fled|sped|bound|wound|dug|spun|slid|bit|lit|quit';

const STE_RULES = [
  {
    name: 'semicolon',
    regex: /;/g,
    message: 'STE bans semicolons in prose. Split into separate sentences.',
  },
  {
    name: 'phrasal-verb',
    regex: /\b(spin(?:ning|s)? up|spun up|reach(?:ing|es|ed)? out|div(?:e|es|ing|ed) into|dove into|kick(?:ing|s|ed)? off|circl(?:e|es|ing|ed) back|touch(?:ing|es|ed)? base)\b/gi,
    message: 'Replace soft phrasal verb with a single plain verb.',
  },
  {
    name: 'marketing-adjective',
    regex: /\b(seamless(?:ly)?|robust(?:ly)?|cutting-edge|effortless(?:ly)?|blazing[- ]fast|world-class|state-of-the-art|game-chang(?:ing|er))\b/gi,
    message: 'Remove marketing adjective.',
  },
  {
    name: 'nominalization',
    regex: /\b(perform|performs|performed|conduct|conducts|conducted|carry out|carries out|carried out)\s+(?:a|an|the)\s+\w+(?:tion|sion|ment|ance|ence|ysis)\b/gi,
    message: 'Use the direct verb instead of a nominalized phrase.',
  },
  {
    name: 'passive-voice',
    regex: new RegExp(`\\b(is|are|was|were|been|being)\\s+(\\w+ed|${PASSIVE_PARTICIPLES})\\b(?!\\s+(?:to|for|by)\\s+\\w+ing)`, 'gi'),
    message: 'Use active voice and name the actor.',
  },
  {
    name: 'present-perfect',
    regex: new RegExp(
      `(?<!\\bmay )(?<!\\bmight )(?<!\\bcould )(?<!\\bshould )(?<!\\bwould )(?<!\\bmust )\\b(has|have|had)\\s+(?:been\\s+)?(?:\\w+(?:ed|en)|${IRREGULAR_PARTICIPLES})\\b`,
      'gi',
    ),
    message: 'Use simple present or simple past tense.',
  },
];

const SYNONYM_GROUPS = [
  ['check', 'verify', 'confirm', 'validate'],
  ['delete', 'remove', 'erase'],
  ['start', 'launch', 'begin', 'initiate'],
  ['stop', 'halt', 'terminate'],
  ['show', 'display'],
  ['use', 'utilize', 'employ'],
  ['fix', 'repair', 'correct'],
  ['send', 'transmit'],
  ['get', 'retrieve', 'fetch', 'obtain'],
  ['change', 'modify', 'alter'],
];

const MAX_WORDS = 25;

function walkDocs(rootDir, base = rootDir) {
  const files = [];
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkDocs(full, base));
    } else if (entry.isFile() && /\.(md|mdx)$/.test(entry.name)) {
      files.push(path.relative(base, full));
    }
  }
  return files.sort();
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: content, bodyStartLine: 1 };
  const raw = match[1];
  const data = {};
  for (const line of raw.split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.+?)\s*$/);
    if (kv) data[kv[1]] = kv[2].replace(/^['"]|['"]$/g, '');
  }
  const bodyStartLine = match[0].split(/\r?\n/).length;
  return { data, body: content.slice(match[0].length), bodyStartLine };
}

function maskInlineMarkup(line) {
  return line
    .replace(/`[^`]*`/g, ' CODE ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<https?:\/\/[^>]+>/g, ' URL ')
    .replace(/&[A-Za-z0-9#]+;/g, ' ')
    .replace(/<[A-Za-z/][^>]*>/g, ' ')
    .replace(/\b[\w./:-]+\.(?:php|md|mdx|yaml|yml|json|mjs|js|css|gif|png|svg|wsdl|proto|mmd|xml)\b/gi, ' FILE ');
}

function extractProseLines(body, startLine) {
  const lines = body.split(/\r?\n/);
  const prose = [];
  let inFence = false;
  let fenceChar = '';
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const lineNo = startLine + i;
    const fence = raw.match(/^\s*(`{3,}|~{3,})/);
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
    if (inFence) continue;
    if (/^\s*(import |export |<Playground|:::|#{1,6}\s|\|?\s*:?-+:?\s*\|)/.test(raw)) continue;
    if (raw.trim() === '') continue;

    // Strip table pipes and bullet markers while preserving sentences
    const cleaned = maskInlineMarkup(raw)
      .replace(/^\s*[-*+]\s+/, '')
      .replace(/^\s*\d+[.)]\s+/, '')
      .replace(/^\s*>\s?/, '');

    if (/^\s*\|.*\|\s*$/.test(raw)) {
      const cells = raw
        .trim()
        .slice(1, -1)
        .split('|')
        .map((c) => maskInlineMarkup(c).trim())
        .filter(Boolean);
      for (const cell of cells) {
        prose.push({ lineNo, text: cell, isTableCell: true });
      }
    } else {
      prose.push({ lineNo, text: cleaned.trim(), isTableCell: false });
    }
  }
  return prose;
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function countWords(sentence) {
  return sentence
    .split(/\s+/)
    .filter((tok) => /[A-Za-z0-9]/.test(tok)).length;
}

const errors = [];

const docsFiles = walkDocs(DOCS_DIR);
const versionedFiles = walkDocs(VERSIONED_DIR);

// 1. Check 1:1 parity between docs/ and versioned_docs/version-1.0.0-alpha.1/
const docsSet = new Set(docsFiles);
const verSet = new Set(versionedFiles);
for (const f of docsFiles) {
  if (!verSet.has(f)) errors.push(`[version-sync] Missing in version-1.0.0-alpha.1: ${f}`);
}
for (const f of versionedFiles) {
  if (!docsSet.has(f)) errors.push(`[version-sync] Extra file in version-1.0.0-alpha.1 not in docs/: ${f}`);
}
for (const f of docsFiles) {
  if (!verSet.has(f)) continue;
  const a = fs.readFileSync(path.join(DOCS_DIR, f), 'utf8');
  const b = fs.readFileSync(path.join(VERSIONED_DIR, f), 'utf8');
  if (a !== b) {
    errors.push(`[version-sync] Content mismatch between docs/${f} and version-1.0.0-alpha.1/${f}`);
  }
}

// 2. Validate Diátaxis frontmatter, SEO metadata, demo GIF paths, and STE100 clarity on every doc
const expectedSlugs = [];
for (const rel of docsFiles) {
  const abs = path.join(DOCS_DIR, rel);
  const content = fs.readFileSync(abs, 'utf8');
  const { data, body, bodyStartLine } = parseFrontmatter(content);

  // Diátaxis mode check
  if (!data.diataxis || !ALLOWED_MODES.has(data.diataxis.toLowerCase())) {
    errors.push(`[diataxis] docs/${rel}: missing or invalid 'diataxis' frontmatter (got ${JSON.stringify(data.diataxis ?? null)})`);
  }

  // SEO frontmatter checks (title + 50..160 char description)
  if (!data.title || data.title.trim().length < 2) {
    errors.push(`[seo-meta] docs/${rel}: missing or empty 'title' frontmatter`);
  }
  const descLen = (data.description || '').trim().length;
  if (descLen < 50 || descLen > 160) {
    errors.push(`[seo-meta] docs/${rel}: 'description' must be 50–160 characters for optimal SEO/GEO snippets (got ${descLen})`);
  }
  const noExt = rel.replace(/\\/g, '/').replace(/\.(md|mdx)$/, '');
  expectedSlugs.push((data.slug || `/${noExt}`).replace(/^\/+|\/+$/g, ''));

  // Embedded GIF existence check
  for (const match of body.matchAll(/\/img\/demos\/([A-Za-z0-9._-]+\.gif)/g)) {
    const gifFile = path.join(STATIC_DIR, 'img', 'demos', match[1]);
    if (!fs.existsSync(gifFile)) {
      errors.push(`[missing-gif] docs/${rel}: referenced GIF /img/demos/${match[1]} does not exist`);
    }
  }

  // STE100 prose checks
  const proseItems = extractProseLines(body, bodyStartLine);
  const fullText = proseItems.map((p) => p.text).join('\n');

  for (const item of proseItems) {
    for (const rule of STE_RULES) {
      rule.regex.lastIndex = 0;
      const m = rule.regex.exec(item.text);
      if (m) {
        errors.push(`[ste:${rule.name}] docs/${rel}:${item.lineNo}: ${rule.message} [${m[0]}]`);
      }
    }
    if (!item.isTableCell) {
      for (const sentence of splitSentences(item.text)) {
        const wc = countWords(sentence);
        if (wc > MAX_WORDS) {
          errors.push(`[ste:sentence-length] docs/${rel}:${item.lineNo}: sentence has ${wc} words (max ${MAX_WORDS}): "${sentence.slice(0, 80)}..."`);
        }
      }
    }
  }

  // Synonym rotation per document
  for (const group of SYNONYM_GROUPS) {
    const found = group.filter((verb) => new RegExp(`\\b${verb}(?:s|es|ed|d|ing)?\\b`, 'i').test(fullText));
    if (found.length > 1) {
      errors.push(`[ste:synonym-rotation] docs/${rel}: mixed synonyms (${found.join(', ')}) — pick one consistently.`);
    }
  }
}

if (errors.length > 0) {
  console.error(`docs:lint failed with ${errors.length} issue(s):\n`);
  for (const e of errors) console.error(`  ✖ ${e}`);
  process.exit(1);
}

// 3. Check required SEO & GEO static artifacts exist, stay non-empty, and match all doc slugs
for (const asset of ['robots.txt', 'llms.txt', 'llms-full.txt']) {
  const full = path.join(STATIC_DIR, asset);
  if (!fs.existsSync(full) || fs.statSync(full).size < 100) {
    errors.push(`[seo-geo] Missing or empty static/${asset} — run 'npm run docs:geo'.`);
  }
}
const robotsPath = path.join(STATIC_DIR, 'robots.txt');
if (fs.existsSync(robotsPath)) {
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  if (!robotsTxt.includes('Sitemap: https://php-arazzo.github.io/sitemap.xml')) {
    errors.push('[seo-geo] static/robots.txt is missing the Sitemap directive.');
  }
  if (!robotsTxt.includes('Disallow: /next/')) {
    errors.push('[seo-geo] static/robots.txt must disallow /next/ pre-release mirror routes.');
  }
}
const llmsPath = path.join(STATIC_DIR, 'llms.txt');
const llmsFullPath = path.join(STATIC_DIR, 'llms-full.txt');
const llmsTxt = fs.existsSync(llmsPath) ? fs.readFileSync(llmsPath, 'utf8') : '';
const llmsFullTxt = fs.existsSync(llmsFullPath) ? fs.readFileSync(llmsFullPath, 'utf8') : '';

const mdDir = path.join(STATIC_DIR, 'md');
if (!fs.existsSync(mdDir)) {
  errors.push(`[seo-geo] Missing static/md/ directory — run 'npm run docs:geo'.`);
} else {
  const mdMirrors = walkDocs(mdDir);
  if (mdMirrors.length !== docsFiles.length) {
    errors.push(`[seo-geo] static/md/ has ${mdMirrors.length} mirrors but docs/ has ${docsFiles.length} pages — run 'npm run docs:geo'.`);
  }
  for (const slug of expectedSlugs) {
    const mirrorFile = path.join(mdDir, `${slug}.md`);
    if (!fs.existsSync(mirrorFile)) {
      errors.push(`[seo-geo] Missing Markdown mirror static/md/${slug}.md — run 'npm run docs:geo'.`);
    }
    const expectedMdUrl = `https://php-arazzo.github.io/md/${slug}.md`;
    if (llmsTxt && !llmsTxt.includes(expectedMdUrl)) {
      errors.push(`[seo-geo] static/llms.txt does not list ${expectedMdUrl} — run 'npm run docs:geo'.`);
    }
    const expectedCanonLine = `URL: https://php-arazzo.github.io/${slug}`;
    if (llmsFullTxt && !llmsFullTxt.includes(expectedCanonLine)) {
      errors.push(`[seo-geo] static/llms-full.txt is missing ${expectedCanonLine} — run 'npm run docs:geo'.`);
    }
  }
}

if (errors.length > 0) {
  console.error(`docs:lint failed with ${errors.length} SEO/GEO issue(s):\n`);
  for (const e of errors) console.error(`  ✖ ${e}`);
  process.exit(1);
}

console.log(`✔ docs:lint passed: ${docsFiles.length} docs pages verified (Diátaxis frontmatter, 1.0.0-alpha.1 parity, demo GIFs, ASD-STE100, SEO/GEO assets).`);
