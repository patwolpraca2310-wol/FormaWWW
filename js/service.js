/* Small tools on the service pages. Everything happens in the browser: no network calls, no storage. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Four layers: the description under the pointer or closest to the middle of the screen lights up its sheet. */
  const layers = $('[data-layers]');
  if (layers) {
    const items = $$('[data-layer]', layers), set = el => { items.forEach(x => x.classList.toggle('now', x === el)); if (el) layers.dataset.active = el.dataset.layer; else delete layers.dataset.active; };
    for (const x of items) { x.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') set(x); }); x.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') set(null); }); x.addEventListener('click', () => set(x.classList.contains('now') ? null : x)); }
  }

  /* Repair or rebuild: a few symptoms and a hint. */
  const check = $('[data-check]');
  if (check) {
    const result = $('[data-result]', check), why = $('[data-why]', check), next = $('[data-next]', check), empty = [result.textContent, why.textContent];
    const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' i ' + a.at(-1);
    check.addEventListener('change', () => {
      const on = $$('input:checked', check), score = on.reduce((n, x) => n + +x.dataset.weight, 0), topics = list(on.map(x => x.dataset.topic)); next.hidden = !on.length;
      if (!on.length) { [result.textContent, why.textContent] = empty; return; }
      result.textContent = score >= 4 ? 'Raczej przebudowa' : score >= 2 ? 'Modernizacja etapami' : 'Prawdopodobnie wystarczą poprawki';
      why.textContent = (score >= 4 ? 'Kilka problemów dotyczy podstaw strony, więc łatanie każdego osobno może kosztować więcej niż ułożenie całości od nowa. ' : score >= 2 ? 'Część strony wymaga większej zmiany, ale nie trzeba wymieniać wszystkiego naraz. ' : 'Fundament wygląda na zdrowy. Warto zacząć od porządku, a nie od nowej strony. ') + 'Do sprawdzenia: ' + topics + '.';
    });
  }

  /* Search result preview. The width of the text is measured the way a browser draws it. */
  const snippet = $('[data-snippet]');
  if (snippet) {
    const pen = document.createElement('canvas').getContext('2d'), title = $('#sn-title'), text = $('#sn-text'), url = $('#sn-url'), out = k => $(`[data-out-${k}]`, snippet);
    const wide = (t, font) => { pen.font = font; return pen.measureText(t).width; };
    const cut = (t, font, max) => { if (wide(t, font) <= max) return t; let n = t.length; while (n && wide(t.slice(0, n) + ' ...', font) > max) n--; return t.slice(0, n).replace(/\s+\S*$/, '') + ' ...'; };
    const meter = (k, w, min, max, t) => { const bar = $(`[data-${k}-bar]`, snippet), note = $(`[data-${k}-note]`, snippet); bar.style.setProperty('--w', Math.min(100, w / max * 100) + '%'); bar.classList.toggle('over', w > max); note.textContent = !t ? 'Pole jest puste. Google wybierze tekst samodzielnie.' : w > max ? `Za długie: koniec może zostać ucięty. Znaki: ${t.length}.` : w < min ? `Jest jeszcze miejsce. Znaki: ${t.length}.` : `Mieści się. Znaki: ${t.length}.`; };
    const draw = () => {
      const T = title.value.trim(), D = text.value.trim(), U = url.value.trim().replace(/^https?:\/\//, ''), [host, ...path] = U.split('/').filter(Boolean);
      out('title').textContent = cut(T, '20px Arial', 580) || 'Tytuł strony'; out('text').textContent = cut(D, '14px Arial', 1020) || 'Opis strony'; out('site').textContent = host || 'twojafirma.pl'; out('url').textContent = 'https://' + [host || 'twojafirma.pl', ...path].join(' › ');
      meter('title', wide(T, '20px Arial'), 280, 580, T); meter('text', wide(D, '14px Arial'), 520, 1020, D);
    };
    for (const x of [title, text, url]) x.addEventListener('input', draw); draw();
  }

  /* A year with care: shows one kind of work. */
  const year = $('[data-year-switch]');
  if (year) {
    year.hidden = false; const days = $$('[data-year] > li');
    year.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', year).forEach(x => x.setAttribute('aria-pressed', String(x === b))); days.forEach(x => x.classList.toggle('off', !!b.dataset.kind && x.dataset.kind !== b.dataset.kind)); });
  }

  /* Three example outlines as tabs. Without JavaScript all three are visible one after another. */
  const plans = $('[data-plans]');
  if (plans) {
    const tabs = $$('[role=tab]', plans), panels = $$('.outline', plans); $('.plan-switch', plans).hidden = false;
    const pick = (i, focus) => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; panels[j].hidden = i !== j; }); if (focus) tabs[i].focus(); };
    panels.forEach((x, i) => { x.setAttribute('role', 'tabpanel'); x.setAttribute('aria-labelledby', tabs[i].id); });
    tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); pick(e.key === 'Home' ? 0 : tabs.length - 1, true); } }); });
    pick(0);
  }
})();
