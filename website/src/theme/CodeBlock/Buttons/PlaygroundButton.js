/**
 * Adds a "Try in playground" button to Docusaurus's native code-block button
 * group (next to the built-in Wrap + Copy buttons).
 *
 * The code comes from the code-block context (metadata.code), which keeps the
 * original newlines/indentation — unlike DOM textContent, which flattens the
 * Prism token-line rows and produces invalid code when sent to the playground.
 */
import React from 'react';
import {useCodeBlockContext} from '@docusaurus/theme-common/internal';

export default function PlaygroundButton() {
  const {metadata} = useCodeBlockContext();

  function openInPlayground() {
    const url =
      '/packages/document/playground?code=' +
      encodeURIComponent(metadata.code ?? '');
    // Navigate client-side so the already-loaded php.wasm runtime stays warm
    // across repeated "try" clicks (a full reload re-downloads and re-inits it).
    window.history.pushState({}, '', url);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  return (
    <button
      type="button"
      aria-label="Try in playground"
      title="Try in playground"
      onClick={openInPlayground}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
        <path fill="currentColor" d="M8 5v14l11-7z" />
      </svg>
    </button>
  );
}
