/* Contents of a long text: open on a computer, marks the part being read. No network calls, no storage. */
(() => {
  'use strict';
  const toc = document.querySelector('[data-toc]'), wide = matchMedia('(min-width: 961px)'); if (!toc) return;
  const fit = () => { toc.open = wide.matches; }; fit(); wide.addEventListener('change', fit);
  const links = new Map([...toc.querySelectorAll('a')].map(a => [a.hash.slice(1), a])), parts = [...links.keys()].map(id => document.getElementById(id)).filter(Boolean), side = toc.parentElement;
  toc.addEventListener('click', e => { if (!wide.matches && e.target.closest('a')) toc.open = false; });
  const mark = () => {
    let now = parts[0]; for (const p of parts) if (p.getBoundingClientRect().top < innerHeight * .36) now = p;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = parts.at(-1);
    for (const [id, a] of links) id === now.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    const a = links.get(now.id); if (wide.matches && side.scrollHeight > side.clientHeight) side.scrollTop = a.offsetTop - side.clientHeight / 2;
  };
  let frame = 0; if (!parts.length) return;
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(() => { frame = 0; mark(); }); }, {passive: true}); mark();
})();
