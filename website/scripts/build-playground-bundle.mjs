#!/usr/bin/env node
/**
 * Builds the playground vendor bundle from the php-arazzo monorepo.
 * Output: static/playground/arazzo-vendor.json — the CLI package plus its
 * dependencies, dereferenced, written into the wasm FS by the playground.
 *
 * A dedicated composer.json keeps the bundle free of the monorepo's dev-only
 * dependencies (Laravel, Pest, static analysis).
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const REF = process.env.ARAZZO_REF || 'd727e8a68bc7a58c8ddff041314b325c648ca03a';
const REPO = process.env.ARAZZO_REPO || 'https://github.com/PHP-Arazzo/php-arazzo.git';
const BUNDLEABLE = new Set([
  '.php', '.json', '.yaml', '.yml', '.xml', '.xsd', '.dist',
  // Symfony Console scans Resources/ for shell completion scripts.
  '.bash', '.fish', '.zsh',
]);
const SKIP_DIRS = new Set(['.git', '.github', 'tests', 'test', 'Tests', 'docs']);
const OUT = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'static',
  'playground',
  'arazzo-vendor.json',
);

const PLAYGROUND_REQUIRE = {
  'php-arazzo/arazzo-cli': '*',
  'php-arazzo/arazzo-document': '*',
  'php-arazzo/arazzo-expression': '*',
};

function sourceDir() {
  if (process.env.ARAZZO_MONOREPO) return process.env.ARAZZO_MONOREPO;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arazzo-bundle-'));
  execFileSync('git', ['init', '-q', tmp]);
  execFileSync('git', ['remote', 'add', 'origin', REPO], {cwd: tmp});
  // --depth 1 works for branches, tags, and reachable commit SHAs.
  execFileSync('git', ['fetch', '-q', '--depth', '1', 'origin', REF], {cwd: tmp, stdio: 'inherit'});
  execFileSync('git', ['checkout', '-q', 'FETCH_HEAD'], {cwd: tmp});
  return tmp;
}

function composerInstall(checkout) {
  const dir = path.join(checkout, 'playground-build');
  const packages = fs.readdirSync(path.join(checkout, 'packages'), {withFileTypes: true})
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(
    path.join(dir, 'composer.json'),
    JSON.stringify(
      {
        require: PLAYGROUND_REQUIRE,
        repositories: packages.map((name) => ({
          type: 'path',
          url: `../packages/${name}`,
        })),
        'minimum-stability': 'dev',
        'prefer-stable': true,
        config: {'allow-plugins': false},
      },
      null,
      1,
    ),
  );

  execFileSync(
    'composer',
    ['install', '--no-dev', '--no-scripts', '--prefer-dist', '--ignore-platform-reqs', '--no-interaction'],
    {cwd: dir, stdio: 'inherit'},
  );
  return path.join(dir, 'vendor');
}

function collect(root) {
  const files = {};
  const pending = [''];
  while (pending.length) {
    const rel = pending.pop();
    for (const entry of fs.readdirSync(path.join(root, rel), {withFileTypes: true})) {
      const childRel = path.join(rel, entry.name);
      const abs = path.join(root, childRel);
      if (entry.isDirectory() || entry.isSymbolicLink()) {
        const real = fs.statSync(abs);
        if (real.isDirectory()) {
          if (!SKIP_DIRS.has(entry.name)) pending.push(childRel);
        } else if (BUNDLEABLE.has(path.extname(entry.name))) {
          files[`/vendor/${childRel}`] = fs.readFileSync(abs, 'utf8');
        }
      } else if (BUNDLEABLE.has(path.extname(entry.name))) {
        files[`/vendor/${childRel}`] = fs.readFileSync(abs, 'utf8');
      }
    }
  }
  return files;
}

const checkout = sourceDir();
const files = collect(composerInstall(checkout));

if (!files['/vendor/autoload.php']) {
  throw new Error('vendor/autoload.php missing — composer install did not produce an autoloader');
}
if (Object.keys(files).length < 100) {
  throw new Error(`only ${Object.keys(files).length} files collected — bundle looks wrong`);
}

fs.mkdirSync(path.dirname(OUT), {recursive: true});
fs.writeFileSync(OUT, JSON.stringify({ref: REF, files}));
const size = fs.statSync(OUT).size;
console.log(`✔ ${Object.keys(files).length} files, ${(size / 1e6).toFixed(1)} MB → ${OUT}`);
