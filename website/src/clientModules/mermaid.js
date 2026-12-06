/**
 * Client module: loads Mermaid from CDN and renders ```mermaid code blocks
 * as diagrams. Uses the global mermaid API (regular script tag, no ESM import)
 * to avoid Rspack HTTPS-import build errors.
 */

import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

if (ExecutionEnvironment.canUseDOM) {
  // Load Mermaid CSS from CDN
  const mermaidCss = document.createElement('link');
  mermaidCss.rel = 'stylesheet';
  mermaidCss.href =
    'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.base.css';
  document.head.appendChild(mermaidCss);

  // Load Mermaid JS from CDN as a regular script tag
  const mermaidScript = document.createElement('script');
  mermaidScript.src =
    'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
  mermaidScript.defer = true;
  mermaidScript.onload = () => {
    const mermaid = window.mermaid;
    if (!mermaid) {
      console.warn('Mermaid global not found after script load');
      return;
    }

    mermaid.initialize({
      startOnLoad: false,
      theme:
        document.documentElement.getAttribute('data-theme') === 'dark'
          ? 'dark'
          : 'default',
      securityLevel: 'loose',
      fontFamily: 'DM Sans, sans-serif',
    });

    renderAllMermaidBlocks(mermaid);

    // Re-render on theme change
    const observer = new MutationObserver(() => {
      const theme = document.documentElement.getAttribute('data-theme');
      mermaid.initialize({
        theme: theme === 'dark' ? 'dark' : 'default',
        startOnLoad: false,
        securityLevel: 'loose',
        fontFamily: 'DM Sans, sans-serif',
      });
      renderAllMermaidBlocks(mermaid);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Re-render on Docusaurus client-side route changes
    const originalPushState = history.pushState;
    history.pushState = function (...args) {
      originalPushState.apply(history, args);
      setTimeout(() => {
        const m = window.mermaid;
        if (m) {
          renderAllMermaidBlocks(m);
        }
      }, 100);
    };
  };
  mermaidScript.onerror = () => {
    console.warn('Mermaid failed to load from CDN');
  };
  document.head.appendChild(mermaidScript);

  function renderAllMermaidBlocks(mermaidInstance) {
    const blocks = document.querySelectorAll('pre.language-mermaid');
    blocks.forEach((block) => {
      const code = block.querySelector('code');
      if (!code || block.dataset.mermaidRendered) return;

      const mermaidText = code.textContent || code.innerText || '';

      // Replace the code block with a mermaid container
      const container = document.createElement('div');
      container.className = 'mermaid';
      container.textContent = mermaidText;
      block.parentNode.replaceChild(container, block);
      container.dataset.mermaidRendered = 'true';

      mermaidInstance.init(undefined, container);
    });
  }
}
