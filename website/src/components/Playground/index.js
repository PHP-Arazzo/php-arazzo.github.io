import { useState, useRef, useCallback, useEffect } from 'react';
import { runPhp } from './php-wasm-loader';

/**
 * Live PHP playground — client-side PHP 8.4 via php.wasm.
 * Editor + run button + output panel. All example code uses try/catch.
 *
 * Accepts ?code=<url-encoded-php> to prefill the editor from docs links.
 *
 * shortcut: swap <textarea> for Monaco editor if syntax highlighting
 * becomes a must-have; keep everything else the same.
 */

const DEFAULT_CODE = `<?php
try {
    echo "Hello from php-arazzo!\n";
    
    $workflow = [
        'step' => 'validate',
        'status' => 'ok',
    ];
    
    echo json_encode($workflow, JSON_PRETTY_PRINT);
} catch (\\Throwable $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
`;

export default function Playground() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [output, setOutput] = useState('');
  const [error, setError] = useState(null);
  const [running, setRunning] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const textareaRef = useRef(null);

  // Prefill editor from ?code= URL param when docs link to an example.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code');
    if (codeParam) {
      try {
        setCode(decodeURIComponent(codeParam));
      } catch {
        // ignore malformed param, fall back to default
      }
    }
  }, []);

  const handleRun = useCallback(async () => {
    setRunning(true);
    setLoadError(null);
    setError(null);
    setOutput('');

    try {
      const result = await runPhp(code);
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

  return (
    <section className="playground" aria-labelledby="playground-title">
      <h2 id="playground-title" className="playground__title">
        Live PHP playground (PHP 8.4)
      </h2>
      <p className="playground__intro">
        Run package code examples directly in the browser. PHP runs via{' '}
        <a href="https://github.com/php/wasm" target="_blank" rel="noopener noreferrer">
          php.wasm
        </a>
        — nothing is sent to a server.
      </p>

      {!loaded && !loadError && (
        <button
          className="button button--primary button--lg playground__load-btn"
          onClick={handleRun}
          disabled={running}
        >
          {running ? 'Initializing PHP 8.4…' : 'Initialize PHP runtime'}
        </button>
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
              onClick={handleRun}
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
            wrap="off"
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
