import { useState, useRef, useCallback, useEffect } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { runPhp, runCli } from './php-wasm-loader';

/**
 * Live PHP playground — client-side PHP 8.4 via php.wasm.
 * Runs standalone PHP snippets or the `arazzo` CLI against an edited document.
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

const DEFAULT_DOCUMENT = `arazzo: 1.0.0
info:
  title: User Lookup
  version: 1.0.0
sourceDescriptions:
  - name: usersApi
    url: https://api.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: get-user
    steps:
      - stepId: fetchUser
        operationId: usersApi.getUser
        successCriteria:
          - condition: $statusCode == 200
`;

export default function Playground() {
  const [mode, setMode] = useState('php');
  const [code, setCode] = useState(DEFAULT_CODE);
  const [document, setDocument] = useState(DEFAULT_DOCUMENT);
  const [cliCommand, setCliCommand] = useState('validate');
  const [output, setOutput] = useState('');
  const [error, setError] = useState(null);
  const [running, setRunning] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [initializing, setInitializing] = useState(false);
  const textareaRef = useRef(null);
  const bundleUrl = useBaseUrl('/playground/arazzo-vendor.json');

  const handleRun = useCallback(async (codeToRun = code) => {
    setRunning(true);
    setLoadError(null);
    setError(null);
    setOutput('');

    try {
      const result =
        mode === 'cli'
          ? await runCli({ command: cliCommand, document, bundleUrl })
          : await runPhp(codeToRun, { bundleUrl });
      setOutput(result.stdout || result.stderr || '(no output)');
      if (result.error) {
        setError(result.error);
        setOutput((current) => `${current}\n${result.error}`);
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
  }, [mode, code, document, cliCommand, bundleUrl]);

  const selectMode = useCallback((next) => {
    setMode(next);
    setOutput('');
    setError(null);
  }, []);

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
        Run PHP 8.4 snippets or the <code>arazzo</code> CLI directly in the
        browser via{' '}
        <a
          href="https://github.com/seanmorris/php-wasm"
          target="_blank"
          rel="noopener noreferrer"
        >
          php-wasm
        </a>
        — nothing is sent to a server. Package examples that make HTTP requests
        cannot run here: the browser sandbox has no network access.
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
          <div className="playground__modes" role="group" aria-label="Playground mode">
            <button
              type="button"
              className={`button button--sm ${
                mode === 'php' ? 'button--primary' : 'button--secondary'
              }`}
              aria-pressed={mode === 'php'}
              onClick={() => selectMode('php')}
            >
              PHP
            </button>
            <button
              type="button"
              className={`button button--sm ${
                mode === 'cli' ? 'button--primary' : 'button--secondary'
              }`}
              aria-pressed={mode === 'cli'}
              onClick={() => selectMode('cli')}
            >
              arazzo CLI
            </button>
          </div>

          {mode === 'cli' && (
            <div className="playground__toolbar">
              <label htmlFor="playground-cli-command" className="playground__label">
                Command
              </label>
              <input
                id="playground-cli-command"
                className="playground__command"
                value={cliCommand}
                onChange={(e) => setCliCommand(e.target.value)}
                spellCheck={false}
                autoComplete="off"
              />
            </div>
          )}

          <div className="playground__toolbar">
            <label htmlFor="playground-code" className="playground__label">
              {mode === 'php' ? 'PHP code' : 'Arazzo document'}
            </label>
            <button
              className="button button--secondary playground__run-btn"
              onClick={() => handleRun()}
              disabled={running}
              aria-label={mode === 'php' ? 'Run PHP code' : 'Run arazzo CLI'}
            >
              {running ? 'Running…' : 'Run'}
            </button>
          </div>

          <textarea
            ref={textareaRef}
            id="playground-code"
            className="playground__editor"
            value={mode === 'php' ? code : document}
            onChange={(e) =>
              mode === 'php'
                ? setCode(e.target.value)
                : setDocument(e.target.value)
            }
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
