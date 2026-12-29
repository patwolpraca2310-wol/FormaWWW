/* Price calculator. Everything is counted in the browser from js/pricing.js; answers leave it only with the form at the end.
   The address of the page keeps the chosen scope, never the contact details. No storage. */
(() => {
  'use strict';
  const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calc = $('[data-calc]'), form = $('[data-questions]'), P = window.FormaPricing; if (!calc || !form || !P) return;
  const steps = $$('[data-step]', calc), tabs = $$('[data-go]', calc), pages = $('[data-pages]', calc), sums = $$('[data-sum]', calc), months = $$('[data-monthly]', calc), live = $('[data-live]', calc), back = $('[data-back]', calc), next = $('[data-next]', calc), list = $('[data-list]', calc), net = $('[data-net]', calc), contact = $('[data-contact-form]', calc), ask = contact.elements, field = $('[data-pages-field]', calc), stage = $('.calc-stage', calc);
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), base = new URL('.', document.currentScript.src), {CONFIG: C, TEXT} = P, order = P.KEYS;
  let s = {...P.DEFAULT}, at = 0, model = null, touched = false, done = false, speak = 0, roll = 0, shown = null, started = false;
  const only = () => s.mode === 'usluga', path = () => steps.filter(x => !(only() && x.hasAttribute('data-site-only')));
  // Nothing personal: only the name of the event, and only the analytics script (after consent) may pass it on.
  const tell = (name, method) => document.dispatchEvent(new CustomEvent('formawww:event', {detail: {name, method}}));

  /* The scope in the address: calculator?w=nowa-firma-5-marka-redakcja-cms.blog-0-podstawy-brak-spokojnie */
  const encode = x => order.map(k => Array.isArray(x[k]) ? x[k].join('.') || '0' : x[k]).join('-');
  const decode = text => { const v = String(text).split('-'); if (v.length !== order.length) return null; const o = {}; order.forEach((k, i) => { o[k] = k === 'pages' ? +v[i] : k === 'extras' || k === 'links' ? v[i] === '0' ? [] : v[i].split('.') : v[i]; }); return P.check(o); };
  const link = () => { const u = new URL(location.href); u.search = '?w=' + encode(s); u.hash = ''; return u; };
  function fromAddress() {
    const q = new URLSearchParams(location.search), w = q.get('w'), start = q.get('start'); if (w) return decode(w);
    if (start && Object.hasOwn(P.PRESETS, start)) return P.check({...P.DEFAULT, ...P.PRESETS[start]});
    if (q.has('mode')) return P.check({...P.DEFAULT, mode: q.get('mode'), pages: +q.get('pages'), content: q.get('content')}); // The short form on the home page.
    return null;
  }

  /* Inputs <-> answers */
  const read = () => { const o = {}; for (const k of order) { const x = form.elements[k]; o[k] = k === 'pages' ? +pages.value : k === 'extras' || k === 'links' ? [...x].filter(i => i.checked).map(i => i.value) : x.value; } return P.check(o); };
  const write = o => { for (const k of order) { if (k === 'pages') { pages.value = o.pages; continue; } for (const i of form.elements[k]) i.checked = Array.isArray(o[k]) ? o[k].includes(i.value) : o[k] === i.value; } };

  /* Words and prices next to every answer */
  const SETS = ['strona główna i kontakt', 'strona główna, oferta i kontakt', 'strona główna, oferta, o firmie i kontakt', 'strona główna, oferta, o firmie, kontakt i opis głównej usługi', 'strona główna, oferta, o firmie, kontakt i opisy kilku usług'];
  const span = (a, times = 1) => P.range(a.map(x => x * times));
  function costs() {
    const site = s.mode === 'modernizacja' ? 'modernizacja' : 'nowa';
    for (const el of $$('[data-cost]', form)) {
      const [k, v] = el.dataset.cost.split(':'); let t = ''; if (k === 'mode') continue;
      if (k === 'kind') t = v === 'inny' ? 'indywidualnie' : 'podstawa od ' + P.money(C.base[site][v][0]);
      else if (k === 'design') t = C.design[v][1] ? '+ ' + span(C.design[v]) : 'w cenie';
      else if (k === 'content') t = C.content[v][1] ? '+ ' + span(C.content[v], s.pages) : 'bez kosztu';
      else if (k === 'seo') { const p = C.seoPage[v] || [0, 0]; t = C.seo[v][1] ? '+ ' + P.range(C.seo[v].map((x, i) => x + p[i] * s.pages)) : only() ? '' : 'w cenie'; }
      else if (k === 'care') t = C.care[v][1] ? span(C.care[v]) + ' / mies.' : '';
      else if (k === 'term') t = C.term[v][1] > 1 ? `+ ${Math.round((C.term[v][0] - 1) * 100)} do ${Math.round((C.term[v][1] - 1) * 100)}%` : '';
      else t = k === 'extras' && v === 'blog' && s.kind === 'blog' ? 'w cenie' : '+ ' + span(C[k][v]);
      el.textContent = t;
    }
    for (const el of $$('[data-other]', calc)) { el.dataset.usual ??= el.textContent; el.textContent = only() ? el.dataset.other : el.dataset.usual; } // Other words when only a service is ordered.
    for (const el of $$('[data-site-only]', form)) if (!el.dataset.step) el.hidden = only();
    // The question about the number of pages stands where it matters: for a website, for texts or for a wide SEO scope.
    const slot = $(!only() ? '[data-pages-home]' : s.content !== 'mam' ? '[data-pages-slot]' : '[data-pages-seo]', form); if (field.parentNode !== slot) slot.prepend(field); field.hidden = !P.counted(s);
    const n = s.pages, big = n > C.maxPages; $('[data-pages-shown]', calc).textContent = big ? C.maxPages + '+' : n;
    $('[data-pages-word]', calc).textContent = big ? 'podstron' : n === 1 ? 'strona' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'podstrony' : 'podstron';
    $('[data-pages-hint]', calc).textContent = big ? 'Tak duży serwis wyceniam po rozmowie.' : n === 1 ? 'Wszystko na jednej stronie, bez podstron.' : n < 9 ? 'Na przykład: ' + SETS[Math.min(n, 6) - 2] + '.' : n < 16 ? 'Osobna podstrona dla każdej ważnej usługi.' : 'Rozbudowana oferta, blog albo baza wiedzy.';
    pages.style.setProperty('--v', (n - 1) / C.maxPages * 100 + '%'); pages.setAttribute('aria-valuetext', big ? 'ponad ' + C.maxPages : String(n));
    for (const b of $$('[data-add]', calc)) b.disabled = +b.dataset.add < 0 ? n <= 1 : big;
  }

  /* The sum */
  const nothing = e => !e.individual && !e.once[1] && !e.monthly[1];
  const words = e => e.individual ? 'Wycena indywidualna' : nothing(e) ? 'Wybierz usługę' : e.once[1] ? P.range(e.once) : P.range(e.monthly);
  const monthly = e => e.individual ? 'Taki zakres najpierw omówmy.' : e.once[1] && e.monthly[1] ? 'oraz ' + P.range(e.monthly) + ' miesięcznie za opiekę' : !e.once[1] && e.monthly[1] ? 'miesięcznie za opiekę' : '';
  function count(e) {
    cancelAnimationFrame(roll); const to = e.once[1] ? e.once : e.monthly, from = shown, plain = e.individual || nothing(e); shown = plain ? null : to; const set = t => { for (const x of sums) x.textContent = t; };
    for (const x of months) { x.textContent = monthly(e); x.hidden = !x.textContent; }
    if (plain || !from || calm.matches || from.every((x, i) => x === to[i])) return set(words(e));
    const t0 = performance.now(), tick = now => { const k = Math.min(1, (now - t0) / 480), q = 1 - (1 - k) ** 3; set(k < 1 ? P.range(to.map((x, i) => Math.round((from[i] + (x - from[i]) * q) / 100) * 100)) : words(e)); if (k < 1) roll = requestAnimationFrame(tick); }; roll = requestAnimationFrame(tick);
  }
  const row = (name, a, b, month) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = name; v.textContent = P.range([a, b]) + (month ? ' / mies.' : ''); d.append(t, v); return d; };
  function bill(e) { list.replaceChildren(...e.items.map(x => row(...x))); if (e.rush) { const d = row('', 0, 0); $('dt', d).textContent = 'Krótszy termin'; $('dd', d).textContent = `+ ${Math.round((C.term.szybko[0] - 1) * 100)} do ${Math.round((C.term.szybko[1] - 1) * 100)}%`; list.append(d); } $('[data-bill]', calc).hidden = !list.childElementCount; }

  const label = k => k === 'pages' ? s.pages > C.maxPages ? 'Ponad ' + C.maxPages + ' podstron' : s.pages + ' ' + $('[data-pages-word]', calc).textContent : TEXT[k].options[s[k]]?.[0];
  function draw(key, text) {
    const e = P.estimate(s); costs(); count(e); bill(e); tabs.forEach(t => { t.closest('li').hidden = only() && steps[+t.dataset.go].hasAttribute('data-site-only'); });
    const plain = P.netto(e); net.textContent = 'Netto: ' + plain; net.hidden = !plain;
    clearTimeout(speak); if (key) speak = setTimeout(() => { live.textContent = (e.individual ? '' : 'Orientacyjnie: ') + words(e) + (monthly(e) ? ', ' + monthly(e) : '') + '.'; }, 700);
    ask.service.value = s.mode === 'nowa' ? 'new-website' : s.mode === 'modernizacja' ? 'redesign' : s.seo !== 'podstawy' ? 'seo' : s.content !== 'mam' ? 'content' : s.care !== 'brak' ? 'maintenance' : 'unsure';
    $('[data-site-address]', contact).hidden = s.mode === 'nowa'; buttons(); model?.show(s, key, text);
    if (key) try { history.replaceState({step: at}, '', link()); } catch { /* A page opened from the disk keeps its address. */ }
  }

  /* Steps */
  function buttons() {
    const p = path(), i = p.indexOf(steps[at]), last = i === p.length - 1; back.hidden = !i; next.hidden = last; if (!last) $('[data-next-name]', next).textContent = p[i + 1].dataset.name;
    tabs.forEach(t => { const n = +t.dataset.go; t.toggleAttribute('data-done', n < at); if (n === at) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
    for (const el of $$('[data-count]', calc)) el.textContent = last ? 'Wycena' : `Krok ${i + 1} z ${p.length - 1}`;
    calc.classList.toggle('at-end', last); calc.style.setProperty('--done', (i + 1) / p.length);
  }
  function go(n, {push = true, focus = true} = {}) {
    if (done) return; const p = path(); while (n > 0 && !p.includes(steps[n])) n--; const before = at, forward = n >= at; at = n; // A step that no longer applies gives way to the one before it.
    steps.forEach((x, i) => { x.hidden = i !== at; }); buttons(); const step = steps[at], groups = (step.dataset.groups || '').split(' ').filter(Boolean).map(Number); model?.focus(groups);
    if (before !== at && !calm.matches) step.animate([{opacity: 0, transform: `translateX(${forward ? 36 : -36}px)`}, {opacity: 1, transform: 'none'}], {duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)'});
    if (step.dataset.step === 'wycena') { $('h2', step).textContent = P.estimate(s).individual ? 'Twój zakres' : 'Twoja orientacyjna wycena'; const wish = ask.message.value.trim(), box = $('[data-wish]', calc); box.hidden = !wish; $('p', box).textContent = wish; tell('calculator_result'); }
    if (push) try { history.pushState({step: at}, ''); } catch { /* As above. */ }
    if (focus) { $('h2', step).focus({preventScroll: true}); const narrow = innerWidth <= 960, bar = $('.calc-progress', calc).getBoundingClientRect().top + scrollY, top = !at || (narrow && calc.classList.contains('at-end')) ? 0 : Math.max(0, bar - (narrow ? stage.offsetHeight + (parseFloat(getComputedStyle(stage).top) || 0) + 6 : 104)); scrollTo({top, behavior: 'instant'}); }
  }
  const move = d => { const p = path(), i = p.indexOf(steps[at]) + d; if (p[i]) go(steps.indexOf(p[i])); };

  const change = (key, text) => { s = read(); touched = true; if (!started) { started = true; tell('calculator_start'); } draw(key, text); };
  form.addEventListener('change', e => { const x = e.target; if (x === pages || !TEXT[x.name]) return; const many = x.type === 'checkbox', k = many ? x.value : x.name, cost = $('[data-cost]', x.closest('label'))?.textContent || '', name = TEXT[x.name].options[x.value][0] + (/^\+/.test(cost) ? ', ' + cost.slice(2) : ''); if (x.name === 'kind' && x.value === 'landing' && +pages.value > 1) pages.value = 1; else if (x.name === 'kind' && x.value !== 'landing' && +pages.value === 1) pages.value = P.DEFAULT.pages; change(k === 'mode' ? 'kind' : k, many && !x.checked ? '' : name); });
  pages.addEventListener('input', () => { change('pages'); model?.show(s, 'pages', label('pages')); });
  for (const b of $$('[data-add]', calc)) b.addEventListener('click', () => { pages.value = +pages.value + +b.dataset.add; change('pages'); model?.show(s, 'pages', label('pages')); });
  form.addEventListener('submit', e => { e.preventDefault(); move(1); });
  next.addEventListener('click', () => move(1)); back.addEventListener('click', () => move(-1));
  tabs.forEach(t => t.addEventListener('click', () => go(+t.dataset.go))); for (const b of $$('[data-edit]', calc)) b.addEventListener('click', () => go(+b.dataset.edit));
  // An older entry of the history holds an older scope in its address, so the current one is written there again.
  addEventListener('popstate', e => { if (!Number.isInteger(e.state?.step)) return; go(e.state.step, {push: false}); if (touched && !done) try { history.replaceState({step: at}, '', link()); } catch { /* As above. */ } });
  // An error in the remarks is reported in the form at the end, but the field itself is in an earlier step.
  contact.addEventListener('formawww:find', e => { const x = document.getElementById(e.detail), n = steps.indexOf(x?.closest('[data-step]')); if (n < 0 || n === at) return; go(n, {focus: false}); requestAnimationFrame(() => x.scrollIntoView({block: 'center'})); });
  for (const b of $$('[data-to-form]', calc)) b.addEventListener('click', () => { const title = $('h3', contact); title.focus({preventScroll: true}); contact.scrollIntoView({behavior: calm.matches ? 'instant' : 'smooth'}); });

  /* A link to this estimate, for example for a business partner */
  const copy = $('[data-copy]', calc); copy.hidden = !navigator.clipboard;
  copy.addEventListener('click', async () => { const u = link(); u.hash = 'wycena'; let ok = true; try { await navigator.clipboard.writeText(u.href); } catch { ok = false; } const t = $('[data-copied]', calc); t.textContent = ok ? 'Link skopiowany. Zawiera tylko zakres, bez danych kontaktowych.' : 'Nie udało się skopiować. Adres z paska przeglądarki prowadzi do tego samego zakresu.'; });

  /* Read by js/contact-form.js when the inquiry is sent. The Worker counts the price again by itself. */
  window.FormaQuote = () => { const e = P.estimate(s), lines = P.describe(s).map(x => x.join(': ')); return {quote: {version: C.version, selection: s, once: e.once, monthly: e.monthly}, summary: 'Zakres z kalkulatora wyceny:\n' + lines.join('\n') + '\nOrientacyjnie: ' + words(e) + (monthly(e) ? ', ' + monthly(e) : '')}; };
  contact.addEventListener('formawww:sent', e => {
    done = true; const end = $('[data-sent]', calc), late = e.detail === 'stored'; for (const x of steps) x.hidden = true; for (const x of [$('.calc-progress', calc), $('.calc-nav', calc), form]) x.hidden = true;
    $('[data-done-title]', end).textContent = late ? 'Zapytanie jest zapisane' : 'Dziękuję, zakres dotarł'; $('[data-done-text]', end).textContent = late ? 'Potwierdzenie wysyłki się opóźnia. System ponowi ją automatycznie, więc nie wysyłaj formularza jeszcze raz. W\u00a0pilnej sprawie zadzwoń.' : 'Przejrzę go i\u00a0odezwę się telefonicznie albo e-mailem, żeby umówić rozmowę. Sprawdzimy wtedy, czy niczego nie brakuje i\u00a0z\u00a0czego można zrezygnować.';
    $('[data-done-list]', end).replaceChildren(...P.describe(s).map(([k, v]) => { const d = row('', 0, 0); $('dt', d).textContent = k; $('dd', d).textContent = v; return d; }));
    end.hidden = false; calc.classList.add('is-done'); model?.finish(); scrollTo({top: 0, behavior: 'instant'}); $('h2', end).focus({preventScroll: true}); tell('generate_lead', 'calculator');
  });

  /* Start */
  const given = fromAddress(); if (given) { s = given; write(s); } else { const kept = read(); if (kept) s = kept; } // The browser may restore answers after "back".
  if (!C.approved) for (const x of $$('[data-draft]', calc)) x.hidden = false;
  draw(); calc.classList.add('ready'); try { history.replaceState({step: 0}, ''); } catch { /* As above. */ }
  // A shared link opens the result only when its scope is still valid. Otherwise the page says so and starts from the beginning.
  if (given) { if (location.hash === '#wycena') go(steps.length - 1, {push: false, focus: false}); } else if (new URLSearchParams(location.search).has('w')) $('[data-stale]', calc).hidden = false;

  /* The model loads after the page is ready. The calculator never waits for it. */
  const canvas = $('canvas', calc), still = () => root.classList.add('no-gl');
  const script = file => new Promise((ok, no) => { const x = document.createElement('script'); x.src = new URL(file, base); x.onload = ok; x.onerror = no; document.head.append(x); });
  async function scene() {
    try {
      if (!('WebGL2RenderingContext' in window) || navigator.connection?.saveData) return still();
      const v = canvas.dataset, small = matchMedia('(max-width: 760px)').matches, signs = script(small ? v.signsSmall : v.signs); await script(v.engine); await Promise.all([signs, script(v.shapes), script(v.scene)]);
      const tall = {}; for (const g of ['extras', 'links']) for (const [k, [a, b]] of Object.entries(C[g])) tall[k] = 6 + 13 * Math.sqrt((a + b) / 3400); // The height of a feature follows its price.
      const side = $('.calc-side', calc), price = $('.calc-price', calc);
      const room = (W, H) => { if (innerWidth <= 960) return [.05, 74 / H, .95, .97]; const p = price.getBoundingClientRect(), r = canvas.getBoundingClientRect(), x = (side.getBoundingClientRect().right + 34) / W; return [x, 96 / H, .975, calc.classList.contains('at-end') || calc.classList.contains('is-done') ? .94 : (p.top - r.top - 18) / H]; };
      model = await window.FormaModel(canvas, {room, small, tall, tag: $('.calc-tag', calc), turn: $('.calc-turn', calc)}); if (!model) return still();
      root.classList.remove('no-gl'); stage.classList.add('live'); model.show(s); if (touched) model.show(s, 'kind', ''); model.focus((steps[at].dataset.groups || '').split(' ').filter(Boolean).map(Number)); if (done) model.finish();
    } catch { still(); }
  }
  const soon = () => 'requestIdleCallback' in window ? requestIdleCallback(scene, {timeout: 900}) : setTimeout(scene, 150);
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, {once: true});
})();
