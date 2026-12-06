/**
 * Client module: loads Mermaid from CDN and renders ```mermaid code blocks
 * as diagrams. Falls back gracefully if Mermaid fails to load.
 */

import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

if (ExecutionEnvironment.canUseDOM) {
  // Load Mermaid CSS from CDN
  const mermaidCss = document.createElement('link');
  mermaidCss.rel = 'stylesheet';
  mermaidCss.href =
    'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.base.css';
  document.head.appendChild(mermaidCss);

  // Load Mermaid JS from CDN via fetch + eval (avoids Rspack HTTPS import issue)
  fetch('https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs')
    .then((response) => response.text())
    .then((source) => {
      // Create a blob URL so the browser can load it as a module
      const blob = new Blob([source], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      return import(url);
    })
    .then(({ default: mermaid }) => {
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
    })
    .catch((err) => {
      console.warn('Mermaid failed to load:', err);
    });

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

  // Re-render when Docusaurus navigates between pages
  const originalPushState = history.pushState;
  history.pushState = function (...args) {
    originalPushState.apply(history, args);
    setTimeout(() => {
      fetch('https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs')
        .then((response) => response.text())
        .then((source) => {
          const blob = new Blob([source], { type: 'application/javascript' });
          const url = URL.createObjectURL(blob);
          return import(url);
        })
        .then(({ default: m }) => renderAllMermaidBlocks(m));
    }, 100);
  };
}
