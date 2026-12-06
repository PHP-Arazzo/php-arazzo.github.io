/**
 * php.wasm loader — PHP 8.4 runtime for the live playground.
 * Loads the PHP 8.4 WebAssembly build from a CDN on first use (lazy),
 * then exposes runPhp(code) -> Promise<{stdout, stderr, error}>.
 *
 * Execution is fully client-side: no code is ever sent to a server.
 *
 * shortcut: php.wasm 8.4 CDN URL may need updating when a new PHP 8.4
 * WASM release lands — check cdn.jsdelivr.net/gh/php/wasm before changing.
 */

const PHP_WASM_JS_URL =
  'https://cdn.jsdelivr.net/gh/php/wasm@php-8.4/dist/php.js';

let phpModule = null;
let initPromise = null;

// Output buffers shared between the WASM print/printErr callbacks and runPhp.
let stdoutBuffer = '';
let stderrBuffer = '';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve(existing);
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(script);
    script.onerror = () => reject(new Error(`Failed to load php.wasm: ${src}`));
    document.head.appendChild(script);
  });
}

async function initPhp() {
  if (phpModule) return phpModule;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    await loadScript(PHP_WASM_JS_URL);
    // php.wasm Emscripten glue exposes a global `Module` factory.
    // eslint-disable-next-line no-undef
    phpModule = await Module({
      print: (text) => {
        stdoutBuffer += text;
      },
      printErr: (text) => {
        stderrBuffer += text;
      },
    });
    return phpModule;
  })();

  return initPromise;
}

/**
 * Run PHP code client-side via php.wasm (PHP 8.4).
 * Wraps user code in try/catch so syntax/execution errors are reported
 * instead of crashing the playground.
 */
export async function runPhp(code) {
  const module = await initPhp();

  // Reset output buffers for this run.
  stdoutBuffer = '';
  stderrBuffer = '';

  try {
    // eslint-disable-next-line no-undef
    const exitCode = module.callMain(['-r', code]);
    return {
      stdout: stdoutBuffer,
      stderr: stderrBuffer,
      error: null,
      exitCode,
    };
  } catch (thrown) {
    return {
      stdout: stdoutBuffer,
      stderr: stderrBuffer,
      error:
        thrown instanceof Error ? thrown.message : String(thrown),
      exitCode: 1,
    };
  }
}
