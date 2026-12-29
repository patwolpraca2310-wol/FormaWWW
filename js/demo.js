/* Interactive demonstrations: one page on every screen, before and after, crossing words out. No network calls, no storage. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = p => p * p * p * (p * (p * 6 - 15) + 10);
  const onceVisible = (el, run, threshold = .6) => {
    if (calm.matches || !('IntersectionObserver' in window)) return;
    const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); run(); } }, {threshold}); o.observe(el);
  };
  // Short animation of one number. Returns a function that stops it.
  const tween = (ms, draw, done) => {
    let id, start; const step = t => { start ??= t; const p = clamp((t - start) / ms); draw(p); if (p < 1) id = requestAnimationFrame(step); else done?.(); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  };
  // Each demonstration is prepared when the reader comes near it or takes the keyboard, at the latest when the browser is idle.
  const jobs = new Set(), idle = window.requestIdleCallback ?? setTimeout;
  const later = (selector, run) => {
    const el = $(selector); if (!el) return; let near;
    const go = () => { if (jobs.delete(go)) { near?.disconnect(); run(el); } }; jobs.add(go);
    if (!('IntersectionObserver' in window)) return go();
    near = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) go(); }, {rootMargin: '150% 0px'}); near.observe(el);
  };
  addEventListener('keydown', () => jobs.forEach(go => go()), {once: true, capture: true});
  addEventListener('load', () => setTimeout(() => jobs.forEach(go => idle(go)), 4000), {once: true});

  /* One page, every screen */
  later('[data-fit]', fit => {
    const stage = $('.fit-stage', fit), sheet = $('.fit-sheet', fit), grip = $('.fit-grip', fit), size = $('.fit-size', fit), buttons = $$('[data-width]', fit), why = $('[data-why]', fit);
    const WHY = {komputer: why.textContent, tablet: 'Na tablecie nagłówek dostaje całą szerokość, a zdjęcie schodzi pod tekst.', telefon: 'Na telefonie menu mieści się pod jedną ikoną, a przycisk jest na dole, w zasięgu kciuka.'};
    const wide = matchMedia('(min-width: 901px)'); let width = 1240, stop = () => {}, told;
    const room = () => stage.clientWidth - (wide.matches ? 58 : 0), most = () => Math.max(1240, room()), onPhone = () => !wide.matches && room() < 560; let full = 0; // The full height of the stage.
    const name = w => w < 561 ? 'telefon' : w < 1001 ? 'tablet' : 'komputer';
    const tell = () => { const n = name(width); if (n !== told) { told = n; why.textContent = WHY[n]; } };
    const draw = () => {
      width = clamp(width, 340, most());
      if (!full) { stage.style.height = ''; full = stage.clientHeight; }
      const k = Math.min(1, room() / width), high = wide.matches ? full : clamp(full * ((room() > 560 ? 1.43 : 1.16) - width / 1900), 230, full), named = wide.matches ? room() - width * k > stage.clientWidth * .3 : width > 700;
      if (onPhone()) stage.style.height = Math.min(full, high + (named ? 96 : 0)) + 'px'; // No empty space under a small picture.
      sheet.style.width = width + 'px'; sheet.style.height = high / k + 'px'; sheet.style.transform = k < 1 ? `scale(${k})` : '';
      grip.style.transform = `translateX(${Math.min(width * k, stage.clientWidth - grip.offsetWidth)}px)`; grip.setAttribute('aria-valuemax', most()); grip.setAttribute('aria-valuenow', Math.round(width)); grip.setAttribute('aria-valuetext', `${Math.round(width)} pikseli, ${name(width)}`);
      $('b', size).textContent = Math.round(width); $('span', size).textContent = name(width);
      size.classList.toggle('on', named);
      buttons.forEach(b => b.setAttribute('aria-pressed', String(name(width) === name(+b.dataset.width))));
    };
    const go = (to, ms = 620) => { stop(); if (calm.matches) { width = to; draw(); return tell(); } const a = width; stop = tween(ms, p => { width = a + (to - a) * smooth(p); draw(); }, tell); };
    buttons.forEach(b => b.addEventListener('click', () => go(+b.dataset.width > 1000 ? most() : +b.dataset.width < 500 && onPhone() ? room() : +b.dataset.width)));
    grip.hidden = false; let hold = 0;
    grip.addEventListener('pointerdown', e => { stop(); grip.setPointerCapture(e.pointerId); hold = e.clientX - Math.min(width, room()); document.body.classList.add('dragging'); });
    grip.addEventListener('pointermove', e => { if (grip.hasPointerCapture(e.pointerId)) { const x = e.clientX - hold; width = x >= room() ? most() : x; draw(); } });
    grip.addEventListener('lostpointercapture', () => { document.body.classList.remove('dragging'); tell(); });
    grip.addEventListener('keydown', e => {
      const d = {ArrowLeft: -40, ArrowDown: -40, ArrowRight: 40, ArrowUp: 40, PageDown: -200, PageUp: 200}[e.key];
      if (d) { stop(); width = Math.min(width, room()) + d; if (width >= room()) width = most(); } else if (e.key === 'Home') width = 340; else if (e.key === 'End') width = most(); else return;
      e.preventDefault(); draw(); tell();
    });
    addEventListener('resize', () => { full = 0; if (name(width) === 'komputer') width = most(); draw(); });
    width = onPhone() ? room() : most(); told = 'komputer'; draw(); tell(); // On a phone the reader first sees the page the way a phone shows it.
    onceVisible(stage, () => { if (!wide.matches || width < most()) return; const a = Math.min(width, room()); stop = tween(1500, p => { width = a - Math.sin(p * Math.PI) ** 2 * a * .26; draw(); }, () => { width = most(); draw(); }); });
  });

  /* Before, crossed out, after */
  later('.edit', edit => {
    const text = $('.edit-text', edit), group = $('.switch', edit), steps = $$('button', group), note = $('[data-edit-note]', edit), full = text.textContent;
    const says = [note.textContent, 'Zostaje tylko to, czego klient naprawdę szuka.', 'Trzy odpowiedzi od razu: co, gdzie i jaki jest następny krok.']; let n = 0;
    group.hidden = false;
    for (const w of [...text.childNodes]) {
      if (w.nodeType === 3) w.replaceWith(...w.data.split(/(?<=(?:\S\S|^)\s)/).filter(Boolean).map(x => { const e = document.createElement('span'); e.textContent = x; e.style.setProperty('--i', n++); return e; }));
      else if (w.classList.contains('keep')) {
        const words = w.textContent.split(/(?<=\S\S\s)/).flatMap(x => /^we\s$/.test(x) ? [] : x === 'Wrocławiu' ? ['we ' + x] : x);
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
    if ('IntersectionObserver' in window) {
      const warm = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; warm.disconnect(); const w = text.cloneNode(true); w.className = 'edit-text edit-warm'; w.dataset.stage = 2; text.after(w); setTimeout(() => w.remove(), 1500); }, {rootMargin: '120% 0px'}); warm.observe(edit);
    }
    const track = () => edit.offsetHeight - innerHeight, free = () => track() < innerHeight * .5; let picked = false; // On a low screen the text does not stay in place, so the buttons change it directly.
    const read = () => { if (free()) { if (!picked) show(0); return; } const p = clamp(-edit.getBoundingClientRect().top / track()); show(p < .22 ? 0 : p < .54 ? 1 : 2); };
    steps.forEach((b, i) => b.addEventListener('click', () => { if (free()) { picked = true; show(i); } else scrollTo({top: scrollY + edit.getBoundingClientRect().top + track() * [.06, .38, .78][i], behavior: 'instant'}); }));
    addEventListener('scroll', read, {passive: true}); read();
  });

  /* Before and after */
  later('[data-compare]', compare => {
    const range = $('input', compare), rest = innerWidth < 761 ? 24 : 42; range.hidden = false; let stop = () => {};
    const set = v => { compare.style.setProperty('--cut', v + '%'); range.setAttribute('aria-valuetext', `${Math.round(v)}% starej strony`); };
    range.addEventListener('input', () => { stop(); set(+range.value); }); range.addEventListener('pointerdown', () => stop());
    onceVisible(compare, () => { stop = tween(3000, p => { const v = p < .7 ? 100 * (1 - smooth(clamp(p / .5))) : rest * smooth((p - .7) / .3); range.value = v; set(v); }); }, .45); range.value = rest; set(rest);
  });
})();
