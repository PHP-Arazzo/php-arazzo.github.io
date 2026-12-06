/**
 * php.wasm loader — PHP 8.4 runtime for the live playground.
 * Loads the PhpWeb class from the php-wasm CDN on first use (lazy),
 * then exposes runPhp(code) -> Promise<{stdout, stderr, error}>.
 *
 * Execution is fully client-side: no code is ever sent to a server.
 *
 * Defaults to PHP 8.4 (the php-wasm default).
 *
 * shortcut: php.wasm CDN version may need bumping — check
 * cdn.jsdelivr.net/npm/php-wasm before changing.
 */

// Build the URL at runtime so the bundler doesn't try to resolve
// the CDN address as a module dependency.
const PHP_WASM_HOST = 'https://cdn.jsdelivr.net';
const PHP_WASM_PATH =
  '/npm/php-wasm@0.0.8/PhpWeb.mjs';
const PHP_WASM_ESM_URL = PHP_WASM_HOST + PHP_WASM_PATH;

let php = null;
let initPromise = null;

/**
 * Initialize the PHP 8.4 WASM runtime once.
 */
async function initPhp() {
  if (php) return php;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // eslint-disable-next-line no-undef
    const { PhpWeb } = await import(PHP_WASM_ESM_URL);
    php = new PhpWeb();
    return php;
  })();

  return initPromise;
}

/**
 * Run PHP code client-side via php.wasm (PHP 8.4).
 * Wraps user code in try/catch so syntax/execution errors are reported
 * instead of crashing the playground.
 */
export async function runPhp(code) {
  const instance = await initPhp();

  const stdout = [];
  const stderr = [];

  instance.addEventListener('output', (event) => {
    stdout.push(event.detail);
  });
  instance.addEventListener('error', (event) => {
    stderr.push(event.detail);
  });

  try {
    // Wrap user code in try/catch so any thrown \Throwable is caught
    // inside PHP and reported cleanly via stderr/stdout.
    const wrapped = `<?php
try {
${code}
} catch (\\Throwable \$e) {
    fwrite(STDERR, "Error: " . \$e->getMessage() . "\\n");
}
`;

    const exitCode = await instance.run(wrapped);
    return {
      stdout: stdout.join(''),
      stderr: stderr.join(''),
      error: null,
      exitCode,
    };
  } catch (thrown) {
    return {
      stdout: stdout.join(''),
      stderr: stderr.join(''),
      error:
        thrown instanceof Error ? thrown.message : String(thrown),
      exitCode: 1,
    };
  }
}
