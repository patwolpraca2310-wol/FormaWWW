/* Measures this very page in the reader's browser. The result stays on the screen: nothing is sent or stored. */
(() => {
  'use strict';
  const box = document.querySelector('[data-measure]'); if (!box || !location.protocol.startsWith('http') || !window.PerformanceObserver) return;
  const put = (name, text) => { box.querySelector(`[data-m="${name}"]`).textContent = text; }, number = (x, digits) => x.toLocaleString('pl-PL', {minimumFractionDigits: digits, maximumFractionDigits: digits});
  let paint = 0;
  const show = () => {
    if (!paint) paint = performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0; if (!paint) return;
    const files = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].filter(x => new URL(x.name).origin === location.origin), size = files.reduce((a, x) => a + (x.encodedBodySize || 0), 0); if (!size) return;
    const cookies = document.cookie ? document.cookie.split(';').length : 0;
    put('paint', number(paint / 1000, 2) + '\u00a0s'); put('weight', number(size / 1024, 0) + '\u00a0KB'); put('cookies', cookies ? cookies + ' (za Twoją zgodą)' : 'brak'); box.hidden = false;
  };
  try { new PerformanceObserver(list => { for (const x of list.getEntries()) paint = x.startTime; }).observe({type: 'largest-contentful-paint', buffered: true}); } catch { /* first paint is enough */ }
  new IntersectionObserver((list, watch) => { if (list.some(x => x.isIntersecting)) { watch.disconnect(); show(); } }, {rootMargin: '900px 0px'}).observe(box.parentElement);
})();
