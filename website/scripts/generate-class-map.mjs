#!/usr/bin/env node
/**
 * Generates website/src/data/class-source-map.json from tracked PHP files on `main`
 * in PHP-Arazzo/php-arazzo and PHP-Arazzo/laravel-arazzo.
 *
 * Every entry maps a verified FQCN, unambiguous short class name, attribute token,
 * or namespace directory to its exact GitHub `main` blob/tree path.
 *
 * Usage:
 *   node scripts/generate-class-map.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, '..');
const OUT_FILE = path.join(WEBSITE_DIR, 'src', 'data', 'class-source-map.json');

const MONOREPO_DIR = process.env.PHP_ARAZZO_REPO || '/Users/mohammedalama/Code/Me/php-arazzo';
const LARAVEL_DIR = process.env.LARAVEL_ARAZZO_REPO || '/Users/mohammedalama/Code/PHPArazzo/laravel-arazzo';

const REPOS = {
  m: {
    dir: MONOREPO_DIR,
    baseUrl: 'https://github.com/PHP-Arazzo/php-arazzo',
    pathFilter: (rel) => /^packages\/[^/]+\/src\/.*\.php$/.test(rel),
  },
  l: {
    dir: LARAVEL_DIR,
    baseUrl: 'https://github.com/PHP-Arazzo/laravel-arazzo',
    pathFilter: (rel) => /^src\/.*\.php$/.test(rel),
  },
};

function scanRepo(repoKey, config) {
  const raw = execFileSync('git', ['-C', config.dir, 'ls-tree', '-r', '--name-only', 'HEAD'], {
    encoding: 'utf8',
  });
  const phpFiles = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((rel) => rel && config.pathFilter(rel));

  const entries = [];
  for (const rel of phpFiles) {
    const abs = path.join(config.dir, rel);
    if (!fs.existsSync(abs)) continue;
    const src = fs.readFileSync(abs, 'utf8');
    const nsMatch = src.match(/^\s*namespace\s+([A-Za-z0-9_\\]+)\s*;/m);
    const symMatch = src.match(
      /^\s*(?:(?:final|abstract|readonly)\s+)*(?:class|interface|trait|enum)\s+([A-Za-z_][A-Za-z0-9_]*)\b/m,
    );
    if (!nsMatch || !symMatch) continue;
    const namespace = nsMatch[1];
    const shortName = symMatch[1];
    const fqcn = `${namespace}\\${shortName}`;
    entries.push({
      repoKey,
      rel,
      dirRel: path.posix.dirname(rel),
      namespace,
      shortName,
      fqcn,
    });
  }
  return entries;
}

const allEntries = [
  ...scanRepo('m', REPOS.m),
  ...scanRepo('l', REPOS.l),
];

const fqcnMap = {};
const shortCounts = new Map();
const nsDirs = new Map();

for (const e of allEntries) {
  fqcnMap[e.fqcn] = `${e.repoKey}:${e.rel}`;
  if (!shortCounts.has(e.shortName)) shortCounts.set(e.shortName, []);
  shortCounts.get(e.shortName).push(e);

  if (!nsDirs.has(e.namespace)) nsDirs.set(e.namespace, new Set());
  nsDirs.get(e.namespace).add(`${e.repoKey}:${e.dirRel}`);
}

// Only include unambiguous short names (appearing once across both repos),
// plus explicit facade disambiguation for primary entry-point classes.
const PREFERRED_SHORT_OVERRIDES = {
  Expression: 'Alama\\Arazzo\\Expression\\Expression',
};

const shortMap = {};
for (const [shortName, list] of shortCounts.entries()) {
  if (list.length === 1) {
    shortMap[shortName] = list[0].fqcn;
  } else if (PREFERRED_SHORT_OVERRIDES[shortName] && fqcnMap[PREFERRED_SHORT_OVERRIDES[shortName]]) {
    shortMap[shortName] = PREFERRED_SHORT_OVERRIDES[shortName];
  }
}

// Namespace wildcard directories (unambiguous single directory)
const dirMap = {};
for (const [ns, dirs] of nsDirs.entries()) {
  if (dirs.size === 1) {
    dirMap[ns] = [...dirs][0];
  }
}

// Sort keys for deterministic git diffs
const sortObj = (obj) =>
  Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));

const payload = {
  repos: {
    m: REPOS.m.baseUrl,
    l: REPOS.l.baseUrl,
  },
  fqcn: sortObj(fqcnMap),
  short: sortObj(shortMap),
  dirs: sortObj(dirMap),
};

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');

const kb = (Buffer.byteLength(JSON.stringify(payload), 'utf8') / 1024).toFixed(1);
console.log(
  `✔ Generated class-source-map.json (${kb} KB): ${Object.keys(fqcnMap).length} FQCNs, ${Object.keys(shortMap).length} unique short names, ${Object.keys(dirMap).length} namespace dirs.`,
);
