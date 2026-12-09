/**
 * php.wasm loader — PHP 8.4 runtime for the live playground.
 * Loads the PhpWeb class from the php-wasm CDN at runtime via native
 * browser import() (bypassing the bundler), then exposes
 * runPhp(code) -> Promise<{stdout, stderr, error, exitCode}>.
 *
 * Execution is fully client-side: no code is ever sent to a server.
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
    const { PhpWeb } = await nativeImport(PHP_WASM_URL);
    php = new PhpWeb();
    return php;
  })();

  return initPromise;
}

/**
 * Run PHP code client-side via php.wasm (PHP 8.4).
 * Uses set_exception_handler() instead of wrapping user code inside a
 * try { ... } block so top-level `use`, `class`, and `declare` statements
 * remain valid PHP syntax.
 */
export async function runPhp(code) {
  const instance = await initPhp();

  const stdout = [];
  const stderr = [];

  const onOutput = (event) => {
    stdout.push(event.detail);
  };
  const onError = (event) => {
    stderr.push(event.detail);
  };

  instance.addEventListener('output', onOutput);
  instance.addEventListener('error', onError);

  try {
    let trimmed = code.replace(/^\s*<\?php\s*/i, '');

    // php.wasm prepends its own bootstrap before user code, so
    // `declare(strict_types=1)` can never be the first statement and always
    // triggers a fatal error. Drop a leading one so snippets still run.
    // (Comments/blank lines before it are allowed and also removed.)
    trimmed = trimmed.replace(
      /^\s*(?:(?:\/\/[^\n]*\n)|(?:\/\*[\s\S]*?\*\/)|\s)*declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/i,
      '',
    );

    const wrapped = `<?php
set_exception_handler(static function (\\Throwable $e): void {
    fwrite(STDERR, "Error: " . $e->getMessage() . "\\n");
});
${trimmed}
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
  } finally {
    instance.removeEventListener('output', onOutput);
    instance.removeEventListener('error', onError);
  }
}
