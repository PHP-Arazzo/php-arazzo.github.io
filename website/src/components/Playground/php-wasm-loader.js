/**
 * php.wasm loader — PHP 8.4 runtime for the live playground.
 * Loads the PhpWeb class and extension libraries from the php-wasm CDN at
 * runtime via native browser import() (bypassing the bundler), then exposes
 * runPhp(code, options) and runCli(options) returning
 * Promise<{stdout, stderr, error, exitCode}>.
 *
 * Execution is fully client-side: no code is ever sent to a server.
 */

const PHP_WASM_VERSION = '0.2.0';
const CDN = 'https://cdn.jsdelivr.net/npm';
const PHP_WASM_URL = `${CDN}/php-wasm@${PHP_WASM_VERSION}/PhpWeb.mjs`;
const PHP_EXTENSIONS = ['mbstring', 'libxml', 'dom', 'xml', 'simplexml'];

const NETWORK_PATTERN =
  /(curl error|failed to connect|connection (refused|timed out)|could not resolve host|name or service not known)/i;
const NETWORK_NOTICE =
  'Network unavailable: the browser playground cannot make HTTP requests. ' +
  'Run this example in your local PHP 8.4 environment.';

let php = null;
let initPromise = null;
let vendorPromise = null;
let vendorLoaded = false;

/**
 * Use native browser import() bypassing the bundler (Rspack tries to
 * resolve CDN URLs as local modules and fails).
 */
async function nativeImport(url) {
  const fn = new Function('u', 'return import(u)');
  return fn(url);
}

/**
 * Initialize the PHP 8.4 WASM runtime once, with the extensions the
 * php-arazzo packages declare (dom/libxml/xml/simplexml/mbstring).
 */
async function initPhp() {
  if (php) return php;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const { PhpWeb } = await nativeImport(PHP_WASM_URL);
    const libs = await Promise.all(
      PHP_EXTENSIONS.map(async (name) => {
        const mod = await nativeImport(
          `${CDN}/php-wasm-${name}@${PHP_WASM_VERSION}/index.mjs`,
        );
        return mod.default;
      }),
    );
    php = new PhpWeb({ version: '8.4', sharedLibs: libs });
    return php;
  })().catch((error) => {
    initPromise = null;
    throw error;
  });

  return initPromise;
}

const PACKAGE_NOTICE = `This example uses the php-arazzo Composer package, but the playground could not load its bundle (offline, or the bundle was not built).

Run this example in your local PHP 8.4 environment (see the Installation guide).
`;

const CLI_DRIVER = `
require '/vendor/autoload.php';

// Symfony Console probes the terminal; the embed SAPI has none.
putenv('COLUMNS=80');
putenv('LINES=24');
$_SERVER['PHP_SELF'] = '/vendor/bin/arazzo';
$_SERVER['SCRIPT_NAME'] = $_SERVER['PHP_SELF'];
$_SERVER['argv'] = ['arazzo'];
$_SERVER['argc'] = 1;

$command = trim((string) file_get_contents('/tmp/arazzo-cli-command.txt'));
$output = new \\Symfony\\Component\\Console\\Output\\BufferedOutput();
$app = new \\Alama\\Arazzo\\Cli\\Console\\Application();
$app->setAutoExit(false);
$status = $app->run(
    new \\Symfony\\Component\\Console\\Input\\StringInput($command . ' /tmp/arazzo-cli-document.yaml'),
    $output,
);
echo $output->fetch();
exit($status);
`;

function mkdirp(FS, dir) {
  let current = '';
  for (const part of dir.split('/').filter(Boolean)) {
    current += `/${part}`;
    if (!FS.analyzePath(current).exists) FS.mkdir(current);
  }
}

async function writeFiles(instance, files) {
  const runtime = await instance.binary;
  const dirs = new Set();
  for (const [filePath, content] of Object.entries(files)) {
    const dir = filePath.slice(0, filePath.lastIndexOf('/'));
    if (dir && !dirs.has(dir)) {
      mkdirp(runtime.FS, dir);
      dirs.add(dir);
    }
    runtime.FS.writeFile(filePath, content, { encoding: 'utf8' });
  }
}

/**
 * Fetch the Composer vendor bundle once and write it into the wasm FS.
 * Returns true when the filesystem is ready for package code.
 */
async function ensureVendor(instance, bundleUrl) {
  if (vendorLoaded) return true;
  if (!bundleUrl) return false;
  if (vendorPromise) return vendorPromise;

  vendorPromise = (async () => {
    try {
      const response = await fetch(bundleUrl);
      if (!response.ok) return false;
      const bundle = await response.json();
      await writeFiles(instance, bundle.files);
      vendorLoaded = true;
      return true;
    } catch {
      return false;
    }
  })().then((ok) => {
    if (!ok) vendorPromise = null;
    return ok;
  });

  return vendorPromise;
}

/**
 * Run wrapped PHP body through the shared runtime and collect its output.
 */
async function execute(body, files = {}) {
  const instance = await initPhp();
  if (Object.keys(files).length > 0) {
    await writeFiles(instance, files);
  }

  const stdout = [];
  const stderr = [];
  const onOutput = (event) => stdout.push(event.detail);
  const onError = (event) => stderr.push(event.detail);

  instance.addEventListener('output', onOutput);
  instance.addEventListener('error', onError);

  try {
    const wrapped = `<?php
set_exception_handler(static function (\\Throwable $e): void {
    fwrite(STDERR, "Error: " . $e->getMessage() . "\\n");
});
${body}
`;
    const exitCode = await instance.run(wrapped);
    const combined = `${stdout.join('')}${stderr.join('')}`;
    if (NETWORK_PATTERN.test(combined)) {
      stdout.push(`\n${NETWORK_NOTICE}\n`);
    }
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
      error: thrown instanceof Error ? thrown.message : String(thrown),
      exitCode: 1,
    };
  } finally {
    instance.removeEventListener('output', onOutput);
    instance.removeEventListener('error', onError);
  }
}

/**
 * Run PHP code client-side via php.wasm (PHP 8.4).
 * Uses set_exception_handler() instead of wrapping user code inside a
 * try { ... } block so top-level `use`, `class`, and `declare` statements
 * remain valid PHP syntax.
 *
 * Package snippets lazily preload the Composer bundle from bundleUrl.
 */
export async function runPhp(code, { bundleUrl } = {}) {
  let trimmed = code.replace(/^\s*<\?php\s*/i, '');

  // php.wasm prepends its own bootstrap before user code, so
  // `declare(strict_types=1)` can never be the first statement and always
  // triggers a fatal error. Drop a leading one so snippets still run.
  // (Comments/blank lines before it are allowed and also removed.)
  trimmed = trimmed.replace(
    /^\s*(?:(?:\/\/[^\n]*\n)|(?:\/\*[\s\S]*?\*\/)|\s)*declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/i,
    '',
  );

  // Composer autoload requires cannot resolve in the wasm filesystem; the
  // bundle provides the autoloader at /vendor/autoload.php instead.
  trimmed = trimmed.replace(
    /^[ \t]*(?:require|require_once|include|include_once)\b[^;]*autoload\.php[^;]*;[ \t]*$/gim,
    '',
  );

  const usesPackage = /Alama\\Arazzo\\/.test(trimmed);
  let prelude = '';

  if (usesPackage) {
    const instance = await initPhp();
    if (!(await ensureVendor(instance, bundleUrl))) {
      return { stdout: PACKAGE_NOTICE, stderr: '', error: null, exitCode: 0 };
    }
    prelude = `require '/vendor/autoload.php';\n`;
  }

  return execute(`${prelude}${trimmed}`);
}

/**
 * Run the php-arazzo CLI (`arazzo`) against the edited Arazzo document.
 * The command string is read from the filesystem to avoid quoting issues.
 */
export async function runCli({ command, document, bundleUrl } = {}) {
  const instance = await initPhp();
  if (!(await ensureVendor(instance, bundleUrl))) {
    return { stdout: PACKAGE_NOTICE, stderr: '', error: null, exitCode: 0 };
  }

  const args = (command || 'validate').replace(/\s+/g, ' ').trim();
  return execute(CLI_DRIVER, {
    '/tmp/arazzo-cli-command.txt': args || 'validate',
    '/tmp/arazzo-cli-document.yaml': document || '',
  });
}
