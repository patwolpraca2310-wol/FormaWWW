/* Home page: menu, demonstrations and the start of the 3D scene. No network calls, no storage. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const onceVisible = (el, run, threshold = .6) => {
    if (calm.matches || !('IntersectionObserver' in window)) return;
    const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); run(); } }, {threshold}); o.observe(el);
  };
  // Short animation of one number. Returns a function that stops it.
  const tween = (ms, draw, done) => {
    let id, start; const step = t => { start ??= t; const p = clamp((t - start) / ms); draw(p); if (p < 1) id = requestAnimationFrame(step); else done?.(); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  };
  const smooth = p => p * p * p * (p * (p * 6 - 15) + 10);

  /* Header: leaves when reading down, returns when scrolling up. */
  const header = $('.header'), menu = $('.menu-toggle'), nav = $('#navigation');
  menu.hidden = false;
  const close = focus => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); if (focus) menu.focus(); };
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) close(true); });
  document.addEventListener('click', e => { if (!e.target.closest('.header')) close(); });
  nav.addEventListener('focusout', e => { if (e.relatedTarget && !header.contains(e.relatedTarget)) close(); });
  matchMedia('(max-width: 760px)').addEventListener('change', () => close());
  let from = 0;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - from) < 8 && y > 40) return;
    header.classList.toggle('solid', y > innerHeight * .12); header.classList.toggle('away', y > from && y > innerHeight * .5 && !nav.classList.contains('open')); from = y;
  }, {passive: true});

  // Each demonstration is prepared when the reader comes near it or takes the keyboard, at the latest when the browser is idle.
  const jobs = new Set(), idle = window.requestIdleCallback ?? setTimeout;
  const later = (selector, run) => {
    const el = $(selector); if (!el) return; let near;
    const go = () => { if (jobs.delete(go)) { near?.disconnect(); run(); } }; jobs.add(go);
    if (!('IntersectionObserver' in window)) return go();
    near = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) go(); }, {rootMargin: '150% 0px'}); near.observe(el);
  };
  addEventListener('keydown', () => jobs.forEach(go => go()), {once: true, capture: true});
  addEventListener('load', () => setTimeout(() => jobs.forEach(go => idle(go)), 4000), {once: true});

  /* One page, every screen */
  later('[data-fit]', () => {
    const fit = $('[data-fit]');
    if (fit) {
      const stage = $('.fit-stage', fit), sheet = $('.fit-sheet', fit), grip = $('.fit-grip', fit), size = $('.fit-size', fit), buttons = $$('[data-width]', fit);
      const wide = matchMedia('(min-width: 901px)'); let width = 1240, stop = () => {};
      const room = () => stage.clientWidth - (wide.matches ? 58 : 0), most = () => Math.max(1240, room());
      const name = w => w < 561 ? 'telefon' : w < 1001 ? 'tablet' : 'komputer';
      const draw = () => {
        width = clamp(width, 340, most());
        const k = Math.min(1, room() / width), high = wide.matches ? stage.clientHeight : clamp(stage.clientHeight * (1.16 - width / 1900), 230, stage.clientHeight);
        sheet.style.width = width + 'px'; sheet.style.height = high / k + 'px'; sheet.style.transform = k < 1 ? `scale(${k})` : '';
        grip.style.transform = `translateX(${width * k}px)`; grip.setAttribute('aria-valuemax', most()); grip.setAttribute('aria-valuenow', Math.round(width)); grip.setAttribute('aria-valuetext', `${Math.round(width)} pikseli, ${name(width)}`);
        $('b', size).textContent = Math.round(width); $('span', size).textContent = name(width);
        size.classList.toggle('on', wide.matches ? room() - width * k > stage.clientWidth * .3 : width > 700);
        buttons.forEach(b => b.setAttribute('aria-pressed', String(name(width) === name(+b.dataset.width))));
      };
      const go = (to, ms = 620) => { stop(); if (calm.matches) { width = to; draw(); return; } const a = width; stop = tween(ms, p => { width = a + (to - a) * smooth(p); draw(); }); };
      buttons.forEach(b => b.addEventListener('click', () => go(+b.dataset.width > 1000 ? most() : +b.dataset.width < 500 && !wide.matches && room() < 560 ? room() : +b.dataset.width)));
      grip.hidden = false; let hold = 0;
      grip.addEventListener('pointerdown', e => { stop(); grip.setPointerCapture(e.pointerId); hold = e.clientX - Math.min(width, room()); document.body.classList.add('dragging'); });
      grip.addEventListener('pointermove', e => { if (grip.hasPointerCapture(e.pointerId)) { const x = e.clientX - hold; width = x >= room() ? most() : x; draw(); } });
      grip.addEventListener('lostpointercapture', () => document.body.classList.remove('dragging'));
      grip.addEventListener('keydown', e => {
        const d = {ArrowLeft: -40, ArrowDown: -40, ArrowRight: 40, ArrowUp: 40, PageDown: -200, PageUp: 200}[e.key];
        if (d) { stop(); width = Math.min(width, room()) + d; if (width >= room()) width = most(); } else if (e.key === 'Home') width = 340; else if (e.key === 'End') width = most(); else return;
        e.preventDefault(); draw();
      });
      addEventListener('resize', () => { if (name(width) === 'komputer') width = most(); draw(); });
      width = most(); draw();
      onceVisible(stage, () => { if (!wide.matches || width < most()) return; const a = Math.min(width, room()); stop = tween(1500, p => { width = a - Math.sin(p * Math.PI) ** 2 * a * .24; draw(); }, () => { width = most(); draw(); }); });
    }
  });

  /* Before, crossed out, after */
  later('.edit', () => {
    const edit = $('.edit');
    if (edit) {
      const text = $('.edit-text', edit), group = $('.switch', edit), steps = $$('button', group), note = $('[data-edit-note]', edit), full = text.textContent;
      const says = [note.textContent, 'Zostaje tylko to, czego klient naprawdę szuka.', 'Trzy odpowiedzi od razu: co, gdzie i jaki jest następny krok.']; let n = 0;
      group.hidden = false;
      for (const w of [...text.childNodes]) {
        if (w.nodeType === 3) w.replaceWith(...w.data.split(/(?<=(?:\S\S|^)\s)/).filter(Boolean).map(x => { const e = document.createElement('span'); e.textContent = x; e.style.setProperty('--i', n++); return e; }));
        else if (w.classList.contains('keep')) {
          const words = w.textContent.split(/(?<=\S\S\s)/).flatMap(x => x === 'we ' ? [] : x === 'Wrocławiu' ? ['we ' + x] : x);
          w.replaceWith(...words.map((x, i) => { const e = document.createElement('b'); e.className = 'keep'; e.textContent = x; if (i === words.length - 1) { e.dataset.bare = x; e.dataset.done = x + (w.dataset.end || ' '); } return e; }));
        }
      }
      const first = $('.keep', text), act = $('.act', text), turn = document.createElement('i'), reader = document.createElement('p'); turn.className = 'turn'; act.before(turn);
      reader.className = 'sr'; text.before(reader); text.setAttribute('aria-hidden', 'true');
      const kept = $$('b', text); let stage = -1;
      const show = s => {
        if (s === stage) return; const jump = stage >= 0 && (stage === 2 || s === 2), before = jump && !calm.matches ? kept.map(x => x.getBoundingClientRect()) : null; stage = s;
        text.dataset.stage = s; const done = s === 2; first.textContent = done ? 'Montaż ' : 'montaż '; act.textContent = done ? 'Bezpłatna wycena' : 'bezpłatna wycena';
        for (const x of kept) if (x.dataset.bare) x.textContent = done ? x.dataset.done : x.dataset.bare;
        reader.textContent = done ? 'Montaż okien i drzwi we Wrocławiu. Bezpłatna wycena.' : full; note.textContent = says[s];
        steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s)));
        if (before) kept.forEach((x, i) => { const r = x.getBoundingClientRect(), q = before[i]; x.animate([{transform: `translate(${q.left - r.left}px,${q.top - r.top}px) scale(${q.width / r.width},${q.height / r.height})`}, {transform: 'none'}], {duration: 620, delay: i * 22, easing: 'cubic-bezier(.65,0,.15,1)', fill: 'backwards'}); });
      };
      // Builds the large letters before they are needed, so the change does not stop the page.
      const warm = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; warm.disconnect(); const w = text.cloneNode(true); w.className = 'edit-text edit-warm'; w.dataset.stage = 2; text.after(w); setTimeout(() => w.remove(), 1500); }, {rootMargin: '120% 0px'});
      warm.observe(edit);
      const read = () => { const r = edit.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)); show(p < .22 ? 0 : p < .54 ? 1 : 2); };
      steps.forEach((b, i) => b.addEventListener('click', () => scrollTo({top: scrollY + edit.getBoundingClientRect().top + (edit.offsetHeight - innerHeight) * [.06, .38, .78][i], behavior: 'instant'})));
      addEventListener('scroll', read, {passive: true}); read();
    }
  });

  /* Before and after */
  later('[data-compare]', () => {
    const compare = $('[data-compare]');
    if (compare) {
      const range = $('input', compare), rest = innerWidth < 761 ? 24 : 42; range.hidden = false; let stop = () => {};
      const set = v => { compare.style.setProperty('--cut', v + '%'); range.setAttribute('aria-valuetext', `${Math.round(v)}% starej strony`); };
      range.addEventListener('input', () => { stop(); set(+range.value); }); range.addEventListener('pointerdown', () => stop());
      onceVisible(compare, () => { stop = tween(3000, p => { const v = p < .7 ? 100 * (1 - smooth(clamp(p / .5))) : rest * smooth((p - .7) / .3); range.value = v; set(v); }); }, .45); range.value = rest; set(rest);
    }
  });

  /* The 3D scene starts after the page is ready. Text never waits for it. */
  const canvas = $('#scene');
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const still = () => root.classList.add('no-gl');
  const start = async () => {
    try {
      if (!canvas || !('WebGL2RenderingContext' in window) || navigator.connection?.saveData) return still();
      await Promise.all([script('js/home-scene.js?v=1'), script(innerWidth < 761 ? 'js/home-map-small.js?v=1' : 'js/home-map.js?v=1')]);
      if (!await window.FormaScene(canvas)) still();
    } catch { still(); }
  };
  const soon = () => 'requestIdleCallback' in window ? requestIdleCallback(start, {timeout: 1200}) : setTimeout(start, 200);
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, {once: true});
})();
