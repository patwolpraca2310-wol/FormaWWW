/* Home page: quick estimate and the start of the 3D scene. No network calls of its own, no storage. */
(() => {
  'use strict';
  const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], base = new URL('.', document.currentScript.src);

  /* Three questions instead of ten. The rest of the answers stay at their starting values. */
  const quick = $('[data-quick]'), P = window.FormaPricing;
  if (quick && P) {
    quick.hidden = false; const s = {...P.DEFAULT, content: 'teksty'}, pages = $('input', quick), shown = $('[data-pages]', quick), sum = $('[data-sum]', quick), link = $('[data-quick-link]', quick), note = $('[data-quick-note]', quick);
    if (!P.CONFIG.approved) note.textContent = 'Stawki robocze, przed zatwierdzeniem przez właściciela. ' + note.textContent;
    const draw = () => { s.pages = +pages.value; shown.textContent = s.pages; pages.style.setProperty('--v', (s.pages - 1) / 19 * 100 + '%'); sum.textContent = P.range(P.estimate(s).once); link.search = '?' + new URLSearchParams({mode: s.mode, pages: s.pages, content: s.content}); };
    pages.addEventListener('input', draw);
    for (const b of $$('[data-set]', quick)) b.addEventListener('click', () => { const [k, v] = b.dataset.set.split(':'); s[k] = v; for (const x of $$('[data-set]', quick)) if (x.dataset.set.startsWith(k + ':')) x.setAttribute('aria-pressed', String(x === b)); draw(); });
    quick.addEventListener('submit', e => { e.preventDefault(); location.assign(link.href); });
    draw();
  }

  /* The scene starts after the page is ready. Text never waits for it. */
  const canvas = $('#scene'), still = () => root.classList.add('no-gl');
  const script = file => new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL(file, base); s.onload = ok; s.onerror = no; document.head.append(s); });
  const start = async () => {
    try {
      if (!canvas || !('WebGL2RenderingContext' in window) || navigator.connection?.saveData) return still();
      const d = canvas.dataset; await script(d.engine); await Promise.all([script(d.shapes), script(innerWidth < 761 ? d.mapSmall : d.map), script(d.scene)]);
      if (!await window.FormaScene(canvas)) still();
    } catch { still(); }
  };
  const soon = () => 'requestIdleCallback' in window ? requestIdleCallback(start, {timeout: 1200}) : setTimeout(start, 200);
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, {once: true});
})();
