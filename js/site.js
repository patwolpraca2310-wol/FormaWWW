/* Every page: menu, list of services, phone bar, faster page changes. No network calls of its own, no storage. */
(() => {
  'use strict';
  const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const header = $('.header'), menu = $('.menu-toggle'), nav = $('#navigation'), narrow = matchMedia('(max-width: 960px)');

  /* List of services: a panel under "Oferta" on a computer, a fold in the menu on a phone. */
  const toggle = $('.panel-toggle'), panel = $('.panel'), holder = $('.with-panel'); let timer, hovered = false; // The first click after hovering keeps the list open.
  const show = on => { clearTimeout(timer); panel.classList.toggle('shown', on); toggle.setAttribute('aria-expanded', String(on)); toggle.setAttribute('aria-label', on ? 'Ukryj usługi' : 'Pokaż usługi'); };
  toggle.hidden = false;
  toggle.addEventListener('click', () => { const keep = hovered; hovered = false; show(keep || toggle.getAttribute('aria-expanded') !== 'true'); });
  holder.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !narrow.matches) { clearTimeout(timer); timer = setTimeout(() => { hovered = !panel.classList.contains('shown'); show(true); }, 90); } });
  holder.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !narrow.matches) { clearTimeout(timer); hovered = false; timer = setTimeout(show, 220, false); } });
  holder.addEventListener('focusout', e => { if (!narrow.matches && e.relatedTarget && !holder.contains(e.relatedTarget)) show(false); });

  /* Menu on small screens. The page behind it is inactive while it is open. */
  const behind = $$('main,.footer');
  const open = on => { nav.classList.toggle('open', on); header.classList.toggle('opened', on); menu.setAttribute('aria-expanded', String(on)); $('span', menu).textContent = on ? 'Zamknij' : 'Menu'; root.classList.toggle('locked', on); behind.forEach(x => x.inert = on); if (!on) show(false); };
  menu.hidden = false;
  menu.addEventListener('click', () => { const on = menu.getAttribute('aria-expanded') !== 'true'; open(on); if (on && $('.panel [aria-current]')) show(true); });
  nav.addEventListener('click', e => { if (narrow.matches && e.target.closest('a')) open(false); });
  narrow.addEventListener('change', () => open(false));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('open')) { open(false); menu.focus(); }
    else if (panel.classList.contains('shown')) { const inside = panel.contains(document.activeElement); show(false); if (inside) toggle.focus(); }
  });
  document.addEventListener('click', e => { if (!narrow.matches && !holder.contains(e.target)) show(false); });

  /* Header: leaves while reading down, returns while scrolling up. Phone bar: appears after the first screen, steps aside where the page has its own contact. */
  const dock = $('[data-dock]'), busy = new Set(); let from = 0;
  const bar = () => dock?.classList.toggle('on', scrollY > innerHeight * .75 && !busy.size);
  const place = () => {
    const y = scrollY; bar(); if (Math.abs(y - from) < 8 && y > 40) return;
    header.classList.toggle('solid', y > innerHeight * .1); header.classList.toggle('away', y > from && y > innerHeight * .5); from = y;
  };
  addEventListener('scroll', place, {passive: true}); place();
  if (dock && 'IntersectionObserver' in window) {
    dock.hidden = false; const watch = new IntersectionObserver(list => { for (const x of list) x.isIntersecting ? busy.add(x.target) : busy.delete(x.target); bar(); });
    $$('.closing,.reach,.footer,form,[data-own-act]').forEach(x => watch.observe(x));
  }

  /* A page is fetched when the reader points at its link, so it opens at once. */
  const seen = new Set([location.pathname]);
  const fetchPage = e => {
    const a = e.target.closest?.('a[href]'); if (!a || a.origin !== location.origin || !location.protocol.startsWith('http') || seen.has(a.pathname) || navigator.connection?.saveData) return;
    seen.add(a.pathname); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.pathname; document.head.append(l);
  };
  document.addEventListener('pointerover', fetchPage, {passive: true}); document.addEventListener('focusin', fetchPage);

  /* Copy buttons: an e-mail address or a list of questions. */
  if (navigator.clipboard) for (const b of $$('[data-copy-text]')) {
    const label = b.innerHTML, say = Object.assign(document.createElement('span'), {className: 'sr'}); say.setAttribute('role', 'status'); b.after(say); b.hidden = false; let back;
    b.addEventListener('click', async () => {
      let done = 'Skopiowano'; try { await navigator.clipboard.writeText(b.dataset.copyText); } catch { done = 'Nie udało się'; }
      b.textContent = say.textContent = done; clearTimeout(back); back = setTimeout(() => { b.innerHTML = label; say.textContent = ''; }, 2400);
    });
  }

  /* The address of a website typed at the end of a page moves to the contact form. It travels after #, so it never reaches a server. */
  for (const f of $$('[data-ask]')) {
    f.hidden = false; f.nextElementSibling.hidden = true;
    f.addEventListener('submit', e => { e.preventDefault(); location.href = f.action + '=' + encodeURIComponent($('input', f).value.trim()); });
  }

  /* An address with #question opens the matching answer. */
  const reveal = () => { let x; try { x = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { /* A damaged address. */ } if (x?.matches('details')) x.open = true; };
  addEventListener('hashchange', reveal); reveal();
})();
