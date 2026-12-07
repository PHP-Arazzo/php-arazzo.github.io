#!/usr/bin/env node
/**
 * Programmatic live-execution GIF generator for php-arazzo docs.
 *
 * 1. Executes real PHP / CLI commands against the php-arazzo source repo
 * 2. Renders a branded php-arazzo terminal window in headless Chromium (Playwright)
 * 3. Encodes crisp, looping 2-pass palette GIFs via ffmpeg into static/img/demos/
 *
 * Usage:
 *   node scripts/generate-demos.mjs
 *   node scripts/generate-demos.mjs --only=cli-workflow
 *   node scripts/generate-demos.mjs --repo=/path/to/php-arazzo
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { DEMOS } from './demos/manifest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(WEBSITE_DIR, 'static', 'img', 'demos');
const DEFAULT_REPO = path.join(os.homedir(), 'Code/Me/php-arazzo');
const DEFAULT_LARAVEL_REPO = path.join(os.homedir(), 'Code/PHPArazzo/laravel-arazzo');

const FPS = 15;
const CONCURRENCY = 3;

function parseArgs(argv) {
  const opts = {
    only: null,
    repo: process.env.PHP_ARAZZO_REPO || DEFAULT_REPO,
    laravelRepo: process.env.LARAVEL_ARAZZO_REPO || DEFAULT_LARAVEL_REPO,
    php: process.env.PHP_BIN || 'php',
    ffmpeg: process.env.FFMPEG_BIN || 'ffmpeg',
  };
  for (const arg of argv) {
    if (arg.startsWith('--only=')) opts.only = arg.slice('--only='.length);
    else if (arg.startsWith('--repo=')) opts.repo = arg.slice('--repo='.length);
    else if (arg.startsWith('--laravel=')) opts.laravelRepo = arg.slice('--laravel='.length);
    else if (arg.startsWith('--php=')) opts.php = arg.slice('--php='.length);
  }
  return opts;
}

function stripAnsi(text) {
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}

function sanitizeOutput(raw, repoPath) {
  return stripAnsi(raw)
    .replaceAll(`${repoPath}/`, '')
    .replaceAll(repoPath, '.')
    .replace(/\r\n/g, '\n')
    .trimEnd();
}

function executeStep(step, opts) {
  if (step.phpCode) {
    const tmpFile = path.join(os.tmpdir(), `arazzo-demo-${Date.now()}-${Math.random().toString(36).slice(2)}.php`);
    const baseDir = step.useLaravelCwd ? opts.laravelRepo : opts.repo;
    fs.writeFileSync(tmpFile, step.phpCode({ repo: opts.repo, laravelRepo: opts.laravelRepo }), 'utf8');
    try {
      const res = spawnSync(opts.php, [tmpFile], { encoding: 'utf8', timeout: 30_000, cwd: baseDir });
      const combined = (res.stdout || '') + (res.stderr || '');
      if (
        (!step.allowNonZeroExit && res.status !== 0) ||
        /^(Warning|Notice|Deprecated|Fatal error|Parse error):/m.test(combined)
      ) {
        throw new Error(`PHP demo step "${step.displayCommand}" failed (exit ${res.status}):\n${res.stderr || res.stdout}`);
      }
      return { output: sanitizeOutput(res.stdout || res.stderr, baseDir), exitCode: res.status ?? 0 };
    } finally {
      fs.rmSync(tmpFile, { force: true });
    }
  }

  const { cmd, args } = step.run({ php: opts.php, repo: opts.repo });
  const res = spawnSync(cmd, args, { encoding: 'utf8', timeout: 30_000 });
  if (!step.allowNonZeroExit && res.status !== 0) {
    throw new Error(`CLI demo step "${step.displayCommand}" failed (exit ${res.status}):\n${res.stderr || res.stdout}`);
  }
  if (step.allowNonZeroExit && res.status === 0) {
    throw new Error(`Expected non-zero exit for "${step.displayCommand}" but got exit 0.`);
  }
  const combined = [res.stdout, res.stderr].filter(Boolean).join('\n');
  let clean = sanitizeOutput(combined, opts.repo);
  if (step.maxLines) {
    const lines = clean.split('\n');
    if (lines.length > step.maxLines) {
      clean = [...lines.slice(0, step.maxLines), `... (${lines.length - step.maxLines} more lines)`].join('\n');
    }
  }
  if (step.showExitCode) {
    clean += `\n→ exit code: ${res.status}`;
  }
  return { output: clean, exitCode: res.status ?? 0 };
}

function buildTerminalHtml(title, width, height) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: #121030;
    font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Monaco, Consolas, monospace;
    color: #F4F3FA;
    -webkit-font-smoothing: antialiased;
  }
  .frame {
    width: 100%;
    height: 100%;
    padding: 16px;
    background: radial-gradient(circle at top right, #27245c 0%, #141233 70%);
    display: flex;
  }
  .window {
    width: 100%;
    height: 100%;
    background: #1B1942;
    border: 1px solid #3A375E;
    border-radius: 12px;
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .titlebar {
    height: 38px;
    background: #151336;
    border-bottom: 1px solid #2E2B57;
    display: flex;
    align-items: center;
    padding: 0 14px;
    gap: 8px;
    flex-shrink: 0;
  }
  .dot { width: 11px; height: 11px; border-radius: 50%; }
  .dot--red { background: #ff5f56; }
  .dot--amber { background: #F5A524; }
  .dot--green { background: #27c93f; }
  .title {
    margin-left: 10px;
    font-size: 13px;
    color: #B9BEF2;
    letter-spacing: 0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .badge {
    margin-left: auto;
    font-size: 11px;
    font-weight: 600;
    color: #1B1942;
    background: #F5A524;
    padding: 2px 8px;
    border-radius: 999px;
  }
  .body {
    flex: 1;
    padding: 16px 20px;
    font-size: 13.5px;
    line-height: 1.5;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .code-box {
    background: #22204F;
    border-left: 3px solid #777BB4;
    border-radius: 6px;
    padding: 9px 14px;
    color: #B9BEF2;
    font-size: 12.5px;
    line-height: 1.48;
    margin-bottom: 4px;
    white-space: pre;
    overflow: hidden;
  }
  .cmd-line {
    display: flex;
    align-items: baseline;
    gap: 8px;
    white-space: pre-wrap;
    word-break: break-all;
  }
  .prompt { color: #F5A524; font-weight: 700; }
  .cmd-text { color: #F4F3FA; font-weight: 600; }
  .cursor {
    display: inline-block;
    width: 8px;
    height: 15px;
    background: #F5A524;
    vertical-align: middle;
    margin-left: 2px;
  }
  .output {
    color: #D9DCFA;
    white-space: pre-wrap;
    word-break: break-word;
    margin-bottom: 4px;
  }
  .line-ok { color: #6CE5A8; font-weight: 600; }
  .line-err { color: #FF7B89; font-weight: 600; }
  .line-key { color: #F5A524; }
  .line-muted { color: #9AA3E8; }
</style>
</head>
<body>
  <div class="frame">
    <div class="window">
      <div class="titlebar">
        <span class="dot dot--red"></span>
        <span class="dot dot--amber"></span>
        <span class="dot dot--green"></span>
        <span class="title">${title}</span>
        <span class="badge">PHP 8.4</span>
      </div>
      <div class="body" id="terminal"></div>
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function formatOutputLine(line) {
  const esc = escapeHtml(line);
  const trimmed = line.trimStart();
  if (trimmed.startsWith('✔')) {
    return `<span class="line-ok">${esc}</span>`;
  }
  if (trimmed.startsWith('✖') || trimmed.startsWith('✗') || trimmed.startsWith('ERROR') || trimmed.startsWith('→ exit code: 1')) {
    return `<span class="line-err">${esc}</span>`;
  }
  if (/^\s*([A-Za-z][A-Za-z0-9 _-]+:|workflow |execution order)/.test(line) && !trimmed.startsWith('http')) {
    return esc.replace(/^(\s*[^:]+:)/, '<span class="line-key">$1</span>');
  }
  if (/^\s*(flowchart|subgraph|end|\d+\.|- |\[|\.\.\.)/.test(line)) {
    return `<span class="line-muted">${esc}</span>`;
  }
  return esc;
}

async function renderDemoGif(browser, demo, opts) {
  const executedSteps = demo.steps.map((step) => {
    const { output, exitCode } = executeStep(step, opts);
    return { ...step, output, exitCode };
  });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `arazzo-gif-${demo.id}-`));
  const page = await browser.newPage({
    viewport: { width: demo.width ?? 900, height: demo.height ?? 480 },
    deviceScaleFactor: 1,
  });

  await page.setContent(buildTerminalHtml(demo.title, demo.width ?? 900, demo.height ?? 480));

  let frameIndex = 0;
  const capture = async (repeatFrames = 1) => {
    const firstPath = path.join(tmpDir, `frame_${String(frameIndex).padStart(5, '0')}.png`);
    await page.screenshot({ path: firstPath });
    frameIndex++;
    for (let i = 1; i < repeatFrames; i++) {
      const dupPath = path.join(tmpDir, `frame_${String(frameIndex).padStart(5, '0')}.png`);
      fs.linkSync(firstPath, dupPath);
      frameIndex++;
    }
  };

  const setTerminalHtml = async (html) => {
    await page.evaluate((markup) => {
      const el = document.getElementById('terminal');
      el.innerHTML = markup;
      el.scrollTop = el.scrollHeight;
    }, html);
  };

  let accumulatedHtml = '';

  await setTerminalHtml(`<div class="cmd-line"><span class="prompt">❯</span><span class="cursor"></span></div>`);
  await capture(5);

  for (const step of executedSteps) {
    if (step.codePreview) {
      accumulatedHtml += `<div class="code-box">${step.codePreview.map(escapeHtml).join('\n')}</div>`;
      await setTerminalHtml(
        accumulatedHtml + `<div class="cmd-line"><span class="prompt">❯</span><span class="cursor"></span></div>`,
      );
      await capture(7);
    }

    const cmd = step.displayCommand;
    const stepChars = cmd.length > 65 ? 5 : 3;
    for (let len = stepChars; len <= cmd.length; len += stepChars) {
      const slice = cmd.slice(0, Math.min(len, cmd.length));
      await setTerminalHtml(
        accumulatedHtml +
          `<div class="cmd-line"><span class="prompt">❯</span><span class="cmd-text">${escapeHtml(slice)}</span><span class="cursor"></span></div>`,
      );
      await capture(1);
    }
    accumulatedHtml += `<div class="cmd-line"><span class="prompt">❯</span><span class="cmd-text">${escapeHtml(cmd)}</span></div>`;
    await setTerminalHtml(accumulatedHtml);
    await capture(3);

    const lines = step.output.split('\n');
    const stepLines = lines.length > 10 ? 3 : 2;
    for (let i = 0; i < lines.length; i += stepLines) {
      const shown = lines.slice(0, Math.min(i + stepLines, lines.length));
      const outHtml = `<div class="output">${shown.map(formatOutputLine).join('\n')}</div>`;
      await setTerminalHtml(accumulatedHtml + outHtml);
      await capture(2);
    }

    accumulatedHtml += `<div class="output">${lines.map(formatOutputLine).join('\n')}</div>`;
    await setTerminalHtml(
      accumulatedHtml + `<div class="cmd-line"><span class="prompt">❯</span><span class="cursor"></span></div>`,
    );

    const holdFrames = Math.max(4, Math.round(((step.holdMs ?? 1800) / 1000) * FPS));
    await capture(holdFrames);
  }

  await page.close();

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const outGif = path.join(OUTPUT_DIR, `${demo.id}.gif`);
  const palettePath = path.join(tmpDir, 'palette.png');
  const framePattern = path.join(tmpDir, 'frame_%05d.png');

  const p1 = spawnSync(
    opts.ffmpeg,
    ['-y', '-framerate', String(FPS), '-i', framePattern, '-vf', 'palettegen=stats_mode=diff', palettePath],
    { encoding: 'utf8' },
  );
  if (p1.status !== 0) {
    throw new Error(`ffmpeg palettegen failed for "${demo.id}":\n${p1.stderr}`);
  }

  const p2 = spawnSync(
    opts.ffmpeg,
    [
      '-y',
      '-framerate',
      String(FPS),
      '-i',
      framePattern,
      '-i',
      palettePath,
      '-lavfi',
      'paletteuse=dither=sierra2_4a',
      '-loop',
      '0',
      outGif,
    ],
    { encoding: 'utf8' },
  );
  if (p2.status !== 0) {
    throw new Error(`ffmpeg paletteuse failed for "${demo.id}":\n${p2.stderr}`);
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });

  const sizeKb = (fs.statSync(outGif).size / 1024).toFixed(1);
  console.log(`  ✔ ${demo.id.padEnd(34)} ${String(frameIndex).padStart(3)} frames  ${sizeKb.padStart(5)} KB`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(path.join(opts.repo, 'vendor', 'autoload.php'))) {
    console.error(`Error: php-arazzo vendor/autoload.php not found at: ${opts.repo}`);
    console.error('Pass --repo=/path/to/php-arazzo or set PHP_ARAZZO_REPO.');
    process.exit(1);
  }

  const onlyList = opts.only ? opts.only.split(',').map((s) => s.trim()).filter(Boolean) : null;
  const selected = onlyList ? DEMOS.filter((d) => onlyList.includes(d.id)) : DEMOS;
  if (selected.length === 0) {
    console.error(`Unknown demo id "${opts.only}". Available:\n  ${DEMOS.map((d) => d.id).join('\n  ')}`);
    process.exit(1);
  }

  console.log(`Generating ${selected.length} live execution GIF(s) against:\n  ${opts.repo}\n`);

  const browser = await chromium.launch();
  try {
    const queue = [...selected];
    const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
      while (queue.length > 0) {
        const demo = queue.shift();
        await renderDemoGif(browser, demo, opts);
      }
    });
    await Promise.all(workers);
  } finally {
    await browser.close();
  }

  console.log(`\nDone! Generated ${selected.length} live demo GIF(s) in website/static/img/demos/.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
