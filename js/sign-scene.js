/* The sign on the first screen of a subpage. It is built from the same blocks as the letter F on the home page
   and starts as the sign of the page the reader comes from. No network calls, no storage. */
(() => {
  'use strict';
  const box = document.querySelector('.sign'), canvas = box?.querySelector('canvas'), name = document.body.dataset.sign, root = document.documentElement;
  if (!canvas || !name) return;
  const tall = matchMedia('(max-width: 760px) and (min-height: 521px), (max-width: 1100px) and (orientation: portrait)'), small = tall.matches || matchMedia('(max-height: 520px)').matches, base = new URL('.', document.currentScript.src);
  const SIGNS = {'': 'F', 'index.html': 'F', 'oferta.html': 'gwiazdka', 'tworzenie-stron-internetowych.html': 'strona', 'modernizacja-stron-internetowych.html': 'odswiez', 'seo-i-optymalizacja.html': 'lupa', 'opieka-nad-stronami.html': 'petla', 'tresci-i-blog.html': 'tekst',
    'kalkulator-wyceny.html': 'zl', 'o-formawww.html': 'i', 'kontakt.html': 'malpa', 'poradnik.html': 'pytanie', 'poradnik/od-czego-zalezy-cena-strony.html': 'zl', 'poradnik/modernizacja-czy-nowa-strona.html': 'odswiez', 'poradnik/co-przygotowac-przed-strona.html': 'pytanie', 'polityka-prywatnosci.html': 'paragraf', 'regulamin.html': 'paragraf', '404.html': '404', 'dziekujemy.html': 'gotowe'};
  const script = file => new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL(file, base); s.onload = ok; s.onerror = no; document.head.append(s); });
  const still = () => { root.classList.add('no-gl'); const copy = box.parentElement.querySelector('.top-copy'); if (box.dataset.still && copy && !copy.querySelector('.still')) { const i = new Image(760, 622); i.className = 'still'; i.alt = ''; i.src = box.dataset.still; copy.append(i); } };
  const ease = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // Sign of the previous page. The browser keeps this address by itself, so nothing has to be stored.
  const before = () => { try { const u = new URL(document.referrer); if (u.origin !== location.origin) return null; const p = u.pathname.replace(/^\//, ''); return SIGNS[p] ?? null; } catch { return null; } };

  async function start() {
    try {
      if (!('WebGL2RenderingContext' in window) || navigator.connection?.saveData) return still();
      const v = canvas.dataset, signs = script(small ? v.signsSmall : v.signs); await script(v.engine); await Promise.all([signs, ...(v.extra ? v.extra.split(' ').map(script) : [])]);
      const P = window.FormaPillars, shape = (n, count) => n === 'strona' ? window.FormaShapes?.site({count, phone: false}) : P.sign(n, count, n === 'gwiazdka' ? {group: (x, y) => 1 + (Math.round((Math.atan2(x, y) / Math.PI * 2.5 + 5) % 5) % 5)} : {});
      const came = before(), old = came && came !== name && (came !== 'strona' || window.FormaShapes) ? came : null; let turn = 0, stage, a, b;
      // The sign fills the space left by the text: beside it on a computer, between the headline and the text on a phone.
      // Every line of the headline is measured, so the sign rises beside a short line and stays below a long one.
      const FLAT = [-20, 112, -88], EYE = {i: FLAT, odswiez: FLAT, zl: FLAT, gotowe: [-14, 122, -86]}, eyeOf = (n, up) => EYE[n] || (up ? [-34, 92, -112] : [-52, 78, -112]); let key, lines;
      const measure = (r, h) => {
        const now = [r.width, r.height, h.height, h.width].map(Math.round).join(); if (now === key) return lines; key = now; lines = []; const range = document.createRange(); range.selectNodeContents(head);
        for (const q of range.getClientRects()) { const l = lines.at(-1), right = q.right - r.left, bottom = q.bottom - r.top; if (l && Math.abs(l.bottom - bottom) < q.height * .4) l.right = Math.max(l.right, right); else lines.push({right, bottom}); }
        return lines;
      };
      const head = box.parentElement.querySelector('h1'), text = box.parentElement.querySelector('.top-copy > *'), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
      const update = (s, k, real) => {
        const r = box.getBoundingClientRect(), W = r.width, H = r.height; if (r.bottom < 0) return null;
        if (turn < 1) turn = s.calm.matches || !old ? 1 : Math.min(1, turn + real / 1.7); s.t = old ? ease(turn, .16, 1) : 0;
        const gone = Math.min(1, Math.max(0, -r.top / H)), h = head.getBoundingClientRect(), c = text.getBoundingClientRect(), line = parseFloat(getComputedStyle(head).fontSize), up = tall.matches;
        const k2 = s.t * s.t * (3 - 2 * s.t), eye = mix(eyeOf(old, up), eyeOf(name, up), old ? k2 : 1), to = [-2, 4, 2]; let room;
        if (up) room = [.03, (h.bottom - r.top + line * .02) / H, .97, (c.top - r.top - 6) / H];
        else { const low = innerHeight < 521, x = Math.max(.42, (c.right - r.left) / W - (low ? 0 : name === 'tekst' ? -.006 : .08)); /* low: a phone held sideways, where the sign stays in the visible part. The foot of the letter A stands as low as the text, so it gets no overlap. */ let y = h.top - r.top; for (const l of measure(r, h)) if (l.right > (x + .08) * W) y = l.bottom - line * .1; room = low ? [x, 58 / H, .99, Math.min(1.01, innerHeight / H + .02)] : [x, Math.min(y / H, .52), 1, 1.01]; }
        const F = l => stage.fit(eye, to, l, room, W / H), [f, dx, dy] = mix(F(a), F(b), k2);
        stage.camera([eye[0] - s.mx * 13, eye[1] - s.my * 8 + gone * 90, eye[2]], to, f, W / H, dx, dy + gone * .3);
        return turn < 1;
      };
      stage = await P.stage(canvas, {update, area: box.parentElement, count: window.FORMA_SIGNS.n, light: small, ratio: small ? 2 : 1.5});
      if (!stage) return still();
      const wait = () => new Promise(r => setTimeout(r)), made = async n => { const s = shape(n, stage.count); await wait(); const l = stage.layout(s); await wait(); return l; };
      b = await made(name); a = old ? await made(old) : b; stage.pair(a, b); if (old) stage.s.speed = .8;
      // A link may raise its own part of the sign.
      for (const el of document.querySelectorAll('[data-raise]')) for (const [on, type] of [[1, 'pointerenter'], [0, 'pointerleave'], [1, 'focusin'], [0, 'focusout']]) el.addEventListener(type, () => { stage.s.want[+el.dataset.raise] = on ? 1.6 : 0; stage.wake(); });
      root.classList.remove('no-gl'); stage.wake(); window.FormaSign = stage;
    } catch { still(); }
  }
  const soon = () => 'requestIdleCallback' in window ? requestIdleCallback(start, {timeout: 900}) : setTimeout(start, 150);
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, {once: true});
})();
