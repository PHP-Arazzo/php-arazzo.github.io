/**
 * Click-to-pause for animated GIF demo images.
 *
 * State lives outside the DOM in a Set keyed by GIF src URL, so the pause
 * state survives React re-rendering (which recreates  elements and
 * wipes any attributes we set on them).
 *
 * Document-level event delegation handles clicks on existing and future imgs.
 * The paused frame is captured client-side via canvas — no extra assets or
 * dependencies.
 *
 * Runs after window.load so React hydration completes first. A
 * MutationObserver re-marks and re-applies pause state to imgs added by
 * Docusaurus SPA route changes / client re-renders.
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // GIF src URLs that are currently paused. Survives React re-renders.
  const pausedSet = new Set();

  function capturePoster(img, onPoster) {
    if (!img.complete || img.naturalWidth === 0) {
      img.addEventListener(
        'load',
        () => capturePoster(img, onPoster),
        { once: true },
      );
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    onPoster(canvas.toDataURL('image/png'));
  }

  function applyPause(img) {
    if (!img.dataset.gifSrc) {
      img.dataset.gifSrc = img.src;
    }
    if (!pausedSet.has(img.dataset.gifSrc)) return; // not paused — nothing to apply

    if (img.dataset.gifPoster) {
      img.src = img.dataset.gifPoster;
    } else {
      capturePoster(img, (dataUrl) => {
        img.dataset.gifPoster = dataUrl;
        img.src = dataUrl;
      });
    }
    img.dataset.gifPaused = 'true';
    img.setAttribute('aria-pressed', 'true');
    img.title = 'Click to resume animation';
    img.setAttribute('aria-label', 'Resume animation');
  }

  function toggleGif(img) {
    if (!img.dataset.gifSrc) {
      img.dataset.gifSrc = img.src;
    }
    const src = img.dataset.gifSrc; // stable key (original GIF URL)
    const currentlyPaused = pausedSet.has(src);

    if (currentlyPaused) {
      // Resume: restore the animated GIF.
      pausedSet.delete(src);
      img.src = src;
      img.dataset.gifPaused = 'false';
      img.setAttribute('aria-pressed', 'false');
      img.title = 'Click to pause animation';
      img.setAttribute('aria-label', 'Pause animation');
    } else {
      // Pause: capture first frame + record paused state.
      pausedSet.add(src);
      applyPause(img);
    }
  }

  // Document-level click delegation — covers existing and future imgs.
  document.addEventListener('click', (e) => {
    const img = e.target.closest('img[data-gif-marked="true"]');
    if (!img) return;
    e.preventDefault();
    toggleGif(img);
  });

  // Keyboard activation for focused imgs.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const img = e.target.closest('img[data-gif-marked="true"]');
    if (!img) return;
    e.preventDefault();
    toggleGif(img);
  });

  // Mark a GIF img as a focusable button and (re)apply pause state.
  function markGif(img) {
    if (img.dataset.gifMarked === 'true') return;
    img.dataset.gifMarked = 'true';
    img.style.cursor = 'pointer';
    img.setAttribute('role', 'button');
    img.tabIndex = 0;
    if (pausedSet.has(img.dataset.gifSrc || img.src)) {
      applyPause(img);
    } else {
      img.dataset.gifPaused = 'false';
      img.setAttribute('aria-pressed', 'false');
      img.title = 'Click to pause animation';
      img.setAttribute('aria-label', 'Pause animation');
    }
  }

  function init() {
    document.querySelectorAll('img[src$=".gif"]').forEach(markGif);
  }

  // Run after window.load so React hydration completes first.
  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
  }

  // Re-mark GIFs added by Docusaurus SPA route changes / client re-renders,
  // re-applying pause state if that GIF URL is paused.
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches && node.matches('img[src$=".gif"]')) {
          markGif(node);
        }
        if (node.querySelectorAll) {
          node.querySelectorAll('img[src$=".gif"]').forEach(markGif);
        }
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
