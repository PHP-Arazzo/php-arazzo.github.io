/**
 * Click-to-pause for animated GIF demo images.
 *
 * Problem: canvas.drawImage() of an animated GIF always yields frame 0 in
 * Chromium, so a canvas "poster" resets to the first frame — useless for
 * reading the run result. Instead we decode the GIF with ImageDecoder and pick
 * the frame corresponding to the elapsed playback time at the moment of pause.
 *
 * State lives outside the DOM:
 *   pausedSet    — GIF src URLs currently paused (survives React re-renders)
 *   postersBySrc — frozen frame (data URL) captured for the current pause
 *   startBySrc   — playback sync point (ms) after a resume; first play uses
 *                  the resource-timing responseEnd as the sync point
 *   decoderCache — decoded frame durations per GIF URL (decoded once, lazily)
 *
 * Document-level event delegation handles clicks on existing and future imgs.
 * Runs after window.load so React hydration completes first. A MutationObserver
 * re-marks and re-applies pause state on SPA route changes.
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const pausedSet = new Set();
  const postersBySrc = new Map();
  const startBySrc = new Map();
  const decoderCache = new Map();

  function resourceStart(src) {
    try {
      const entries = performance.getEntriesByName(src, 'resource');
      const last = entries[entries.length - 1];
      if (last && last.responseEnd > 0) return last.responseEnd;
    } catch {
      /* no resource timing */
    }
    return performance.now();
  }

  function elapsedUs(src) {
    const start = startBySrc.has(src) ? startBySrc.get(src) : resourceStart(src);
    return Math.max(0, (performance.now() - start) * 1000);
  }

  function getMeta(src) {
    if (!decoderCache.has(src)) {
      decoderCache.set(
        src,
        (async () => {
          const res = await fetch(src);
          const data = await res.arrayBuffer();
          const decoder = new ImageDecoder({ data, type: 'image/gif' });
          await decoder.tracks.ready;
          await decoder.completed;
          const count = decoder.tracks.selectedTrack.frameCount;
          const durations = [];
          for (let i = 0; i < count; i++) {
            const { image } = await decoder.decode({ frameIndex: i });
            durations.push(image.duration || 100000); // default 100ms
            image.close();
          }
          const total = durations.reduce((a, b) => a + b, 0);
          return { decoder, durations, total };
        })(),
      );
    }
    return decoderCache.get(src);
  }

  function frameIndexAt(meta, us) {
    const { durations, total } = meta;
    if (!total) return 0;
    let t = ((us % total) + total) % total;
    let acc = 0;
    for (let i = 0; i < durations.length; i++) {
      acc += durations[i];
      if (t < acc) return i;
    }
    return durations.length - 1;
  }

  async function renderFrame(src, us) {
    const meta = await getMeta(src);
    const { image } = await meta.decoder.decode({
      frameIndex: frameIndexAt(meta, us),
    });
    const canvas = document.createElement('canvas');
    canvas.width = image.displayWidth;
    canvas.height = image.displayHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    image.close();
    return canvas.toDataURL('image/png');
  }

  // Fallback when ImageDecoder is unavailable: frame 0 via canvas.
  function captureFrame0(img, onPoster) {
    if (!img.complete || img.naturalWidth === 0) {
      img.addEventListener('load', () => captureFrame0(img, onPoster), {
        once: true,
      });
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    onPoster(canvas.toDataURL('image/png'));
  }

  function markPausedAttrs(img) {
    img.dataset.gifPaused = 'true';
    img.setAttribute('aria-pressed', 'true');
    img.title = 'Click to resume animation';
    img.setAttribute('aria-label', 'Resume animation');
  }

  function applyPause(img) {
    const src = img.dataset.gifSrc || img.src;
    if (!pausedSet.has(src)) return;

    const cached = postersBySrc.get(src);
    if (cached) {
      img.src = cached;
    } else if ('ImageDecoder' in window) {
      renderFrame(src, elapsedUs(src))
        .then((dataUrl) => {
          postersBySrc.set(src, dataUrl);
          if (pausedSet.has(src)) img.src = dataUrl;
        })
        .catch(() => {});
    } else {
      captureFrame0(img, (dataUrl) => {
        postersBySrc.set(src, dataUrl);
        img.src = dataUrl;
      });
    }
    markPausedAttrs(img);
  }

  function toggleGif(img) {
    if (!img.dataset.gifSrc) {
      img.dataset.gifSrc = img.src;
    }
    const src = img.dataset.gifSrc; // stable key (original GIF URL)

    if (pausedSet.has(src)) {
      // Resume: restore the animated GIF from the start and reset the sync point.
      pausedSet.delete(src);
      postersBySrc.delete(src);
      startBySrc.set(src, performance.now());
      img.src = src;
      img.dataset.gifPaused = 'false';
      img.setAttribute('aria-pressed', 'false');
      img.title = 'Click to pause animation';
      img.setAttribute('aria-label', 'Pause animation');
    } else {
      // Pause: freeze the frame at the current playback position.
      pausedSet.add(src);
      postersBySrc.delete(src); // recompute for this pause moment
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
    if (img.dataset.gifSrc) {
      img.src = img.dataset.gifSrc; // ensure original animated src on first mark
    }
    const src = img.dataset.gifSrc || img.src;
    if (pausedSet.has(src)) {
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
  // re-applying the stored frozen frame if that GIF URL is paused.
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
