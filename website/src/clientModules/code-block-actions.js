/**
 * Code block action buttons — Copy + Try in Playground.
 *
 * Adds a small toolbar to every Docusaurus code block with two buttons:
 *   • Copy — copies the code to the clipboard
 *   • Try in playground — opens /packages/document/playground?code=<urlencoded>
 *
 * Runs after window.load so React hydration completes first. A
 * MutationObserver covers code blocks added by Docusaurus SPA route changes.
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const PLAYGROUND_PATH = '/packages/document/playground';

  function codeText(block) {
    const codeEl = block.querySelector('code');
    return codeEl ? codeEl.textContent || '' : '';
  }

  function hasActions(block) {
    return block.dataset.codeActions === 'true';
  }

  function addActions(block) {
    if (hasActions(block)) return;
    block.dataset.codeActions = 'true';

    const text = codeText(block);
    if (!text.trim()) return;

    const toolbar = document.createElement('div');
    toolbar.className = 'code-actions';

    // Copy button
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.title = 'Copy code to clipboard';
    copyBtn.setAttribute('aria-label', 'Copy code to clipboard');
    copyBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 5h6V4H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H9"/></svg>';
    copyBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      navigator.clipboard.writeText(text).then(() => {
        const orig = copyBtn.title;
        copyBtn.title = 'Copied!';
        copyBtn.setAttribute('aria-label', 'Copied!');
        setTimeout(() => {
          copyBtn.title = orig;
          copyBtn.setAttribute('aria-label', orig);
        }, 1200);
      });
    });

    // Try in playground button
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.title = 'Try in playground';
    playBtn.setAttribute('aria-label', 'Try in playground');
    playBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    playBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const url =
        PLAYGROUND_PATH + '?code=' + encodeURIComponent(text);
      // Navigate client-side so the already-loaded php.wasm runtime stays warm
      // across repeated "try" clicks (a full reload re-downloads and re-inits it).
      window.history.pushState({}, '', url);
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    toolbar.appendChild(copyBtn);
    toolbar.appendChild(playBtn);
    block.appendChild(toolbar);
  }

  function init() {
    document.querySelectorAll('.theme-code-block').forEach(addActions);
  }

  // Run after window.load so React hydration completes first.
  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
  }

  // Re-scan for code blocks added by Docusaurus SPA route changes.
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches && node.matches('.theme-code-block')) {
          addActions(node);
        }
        if (node.querySelectorAll) {
          node.querySelectorAll('.theme-code-block').forEach(addActions);
        }
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
