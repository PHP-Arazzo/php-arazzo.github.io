/**
 * php.wasm loader — PHP 8.4 runtime for the live playground.
 * Loads the PhpWeb class from the php-wasm CDN at runtime via native
 * browser import() (bypassing the bundler), then exposes
 * runPhp(code) -> Promise<{stdout, stderr, error}>.
 *
 * Execution is fully client-side: no code is ever sent to a server.
 *
 * Defaults to PHP 8.4 (the php-wasm default).
 *
 * shortcut: php.wasm CDN version may need bumping — check
 * cdn.jsdelivr.net/npm/php-wasm before changing.
 */

const PHP_WASM_URL =
  'https://cdn.jsdelivr.net/npm/php-wasm@0.0.8/PhpWeb.mjs';

let php = null;
let initPromise = null;

/**
 * Use native browser import() bypassing the bundler (Rspack tries to
 * resolve CDN URLs as local modules and fails).
 */
async function nativeImport(url) {
  const fn = new Function('u', 'return import(u)');
  return fn(url);
}

/**
 * Initialize the PHP 8.4 WASM runtime once.
 */
async function initPhp() {
  if (php) return php;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // eslint-disable-next-line no-undef
    const { PhpWeb } = await nativeImport(PHP_WASM_URL);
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
    // Strip a leading <?php tag if present (user code may include it),
    // then wrap once in <?php ... try/catch so any thrown \Throwable
    // is caught inside PHP and reported cleanly via stderr/stdout.
    const trimmed = code.replace(/^\s*<\?php\s*/i, '');
    const wrapped = `<?php
try {
${trimmed}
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
