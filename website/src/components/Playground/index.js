import { useState, useRef, useCallback, useEffect } from 'react';
import { runPhp } from './php-wasm-loader';

/**
 * Live PHP playground — client-side PHP 8.4 via php.wasm.
 * Editor + run button + output panel.
 *
 * Accepts ?code=<url-encoded-php> to prefill the editor from docs links.
 */

const DEFAULT_CODE = `<?php
try {
    echo "Hello from php-arazzo!\\n";

    $document = [
        'arazzo' => '1.0.0',
        'info' => [
            'title' => 'User Profile Workflow',
            'version' => '1.0.0',
        ],
        'workflows' => [
            [
                'workflowId' => 'fetch-user',
                'steps' => [
                    ['stepId' => 'getUser', 'operationId' => 'api.getUser'],
                ],
            ],
        ],
    ];

    echo json_encode($document, JSON_PRETTY_PRINT) . "\\n";
} catch (\\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\\n";
}
`;

export default function Playground() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [output, setOutput] = useState('');
  const [error, setError] = useState(null);
  const [running, setRunning] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [initializing, setInitializing] = useState(false);
  const textareaRef = useRef(null);

  const handleRun = useCallback(async (codeToRun = code) => {
    setRunning(true);
    setLoadError(null);
    setError(null);
    setOutput('');

    try {
      const result = await runPhp(codeToRun);
      setOutput(result.stdout || result.stderr || '(no output)');
      if (result.error) {
        setError(result.error);
      }
      setLoaded(true);
    } catch (thrown) {
      setLoadError(
        thrown instanceof Error ? thrown.message : String(thrown)
      );
      setOutput('(failed to run)');
    } finally {
      setRunning(false);
    }
  }, [code]);

  // Prefill editor from ?code= URL param when docs link to an example.
  // URLSearchParams.get() already decodes percent-encoding once.
  // Initialize the runtime lazily: auto-run only when ?code= is present, so
  // users who visit the playground without a snippet don't wait for wasm.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code');
    if (codeParam) {
      setCode(codeParam);
      setInitializing(true);
      handleRun(codeParam);
    } else {
      setLoaded(true);
      setInitializing(false);
    }
  }, []);

  return (
    <section className="playground" aria-labelledby="playground-title">
      <h2 id="playground-title" className="playground__title">
        Live PHP playground (PHP 8.4)
      </h2>
      <p className="playground__intro">
        Run standalone PHP 8.4 snippets directly in the browser via{' '}
        <a
          href="https://github.com/seanmorris/php-wasm"
          target="_blank"
          rel="noopener noreferrer"
        >
          php-wasm
        </a>
        — nothing is sent to a server. (Composer packages like{' '}
        <code>php-arazzo/arazzo-document</code> run locally in your PHP 8.4 environment.)
      </p>

      {!loaded && !loadError && initializing && (
        <div className="playground__loading">
          Initializing PHP 8.4 runtime…
        </div>
      )}

      {loadError && (
        <div className="playground__error">
          Could not load PHP runtime: {loadError}
        </div>
      )}

      {loaded && (
        <>
          <div className="playground__toolbar">
            <label htmlFor="playground-code" className="playground__label">
              PHP code
            </label>
            <button
              className="button button--secondary playground__run-btn"
              onClick={() => handleRun()}
              disabled={running}
              aria-label="Run PHP code"
            >
              {running ? 'Running…' : 'Run'}
            </button>
          </div>

          <textarea
            ref={textareaRef}
            id="playground-code"
            className="playground__editor"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            wrap="soft"
          />

          <div className="playground__output-panel">
            <div className="playground__output-header">
              <span className="playground__output-label">Output</span>
              {error && (
                <span className="playground__output-error">Error</span>
              )}
            </div>
            <pre className="playground__output">{output}</pre>
          </div>
        </>
      )}
    </section>
  );
}
