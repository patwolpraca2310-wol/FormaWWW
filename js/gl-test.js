/* Worker: can this device draw 3D with its graphics card? It runs beside the page, so the check never holds the page up. */
(() => {
  'use strict';
  const context = options => { try { return new OffscreenCanvas(1, 1).getContext('webgl2', options); } catch { return null; } };
  // No context at all may only mean that this browser keeps 3D out of workers: then the page checks it itself.
  postMessage(!!context({failIfMajorPerformanceCaveat: true}) || !context({}));
})();
