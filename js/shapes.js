/* Websites made of blocks. Boxes are given as [left, top, right, bottom] in parts of the page. */
window.FormaShapes = (() => {
  'use strict';
  const {fill, fold, curb, limit} = window.FormaPillars;
  const PAPER = [247, 247, 240], INK = [22, 44, 36], GREY = [168, 180, 172], LIME = [208, 243, 124], SKY = [92, 116, 250];
  const inF = (u, v) => u >= 0 && u < 78 && v >= 0 && v < 100 && (u < 25 || v > 77 || (v > 38 && v < 61 && u < 62));
  const DESK = {menu: [.7, .045, .955, .068, 22], logo: [.045, .036, .17, .076], h1: [.045, .23, .49, .325], h2: [.045, .37, .37, .465], t1: [.045, .555, .45, .58], t2: [.045, .615, .38, .64], cta: [.045, .75, .3, .88], pic: [.545, .125, 1, 1]};
  const PHONE = {menu: [.8, .028, .93, .046, 0], logo: [.07, .024, .38, .05], h1: [.07, .12, .92, .172], h2: [.07, .2, .68, .252], t1: [.07, .3, .84, .315], t2: [.07, .336, .6, .351], cta: [.07, .87, .93, .945], pic: [0, .41, 1, .82]};
  const FLAT = {h1: [.02, .25, .398, .53], cta: [.035, .745, .195, .825]}, FLAT_PHONE = {h1: [.03, .085, .9, .285], cta: [0, .908, 1, 1]}; // Places on the picture of the example page.
  // One page. `parts` hides elements that are not needed, `flat` leaves the look to a picture laid over the blocks.
  function site({count, phone = false, parts = null, flat = false, width = phone ? 60 : 124, ratio = phone ? .53 : 1.5}) {
    const cols = Math.floor(Math.sqrt(count * ratio)), rows = Math.floor(count / cols), step = width / cols, box = flat ? phone ? FLAT_PHONE : FLAT : phone ? PHONE : DESK, tall = rows * step, o = [];
    for (let q = 0; q < rows; q++) for (let n = 0; n < cols; n++) {
      const x = (n + .5) / cols, y = (q + .5) / rows, u = (x - .5) * width, v = (.5 - y) * tall;
      const is = k => { const b = box[k]; return b && (!parts || parts.includes(k)) && x >= b[0] && x < b[2] && y >= b[1] && y < b[3]; };
      let h = 3.4, c = PAPER, g = 0, slope = null;
      if (is('cta')) { h = 6.4; c = LIME; g = 2; }
      else if (is('h1') || is('h2')) { h = 5; c = INK; g = 1; }
      else if (is('logo')) { h = 5; c = INK; }
      else if (is('t1') || is('t2') || is('menu') && (!box.menu[4] || Math.floor(x * box.menu[4]) % 2 === 0)) { h = 4.2; c = GREY; }
      else if (is('pic')) { // The picture on the page is the letter itself.
        g = 3; const [A, B, C, D] = box.pic, w = (C - A) * width, t = (D - B) * tall, k = 78 / Math.min(w, t) * 1.32, a = 39 + ((x - A) / (C - A) - .5) * w * k, b = 50 - ((y - B) / (D - B) - .5) * t * k;
        if (inF(a, b)) { h = 9 + fold(a, b) * .5; c = LIME; } else { h = 3.4; c = SKY; }
      }
      if (flat) { c = PAPER; h = g === 2 ? 4.4 : 3.4; }
      const edge = Math.min(u + width / 2, width / 2 - u, v + tall / 2, tall / 2 - v); h -= curb(edge, 2) * .8;
      o.push({u, v, h, c, g, n: slope});
    }
    return {o: fill(o, count), step: step * .97, map: [1 / (cols * step), 1 / (rows * step), 1, 0]};
  }

  /* A model of the priced website. The grid of blocks never changes, so every answer only raises or lowers what stands on it.
     Lime is the part made by FormaWWW; the taller a feature, the more it costs (`tall` holds the heights). */
  const DEEP = [58, 82, 74], MIST = [196, 205, 226], blend = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  function plan({count, s, tall = {}}) {
    const W = 128, D = 96, cols = Math.floor(Math.sqrt(count * W / D)), rows = Math.floor(count / cols), step = W / cols, n = cols * rows, H = new Float32Array(n).fill(.01), G = new Uint8Array(n), C = new Array(n).fill(SKY), N = new Array(n), spots = {};
    const old = s.mode === 'modernizacja', only = s.mode === 'usluga', rand = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const rect = (a, b, c, d) => { const x = Math.round(a / step), y = Math.round(b / step); return [x, y, Math.max(x + 1, Math.round(c / step)), Math.max(y + 1, Math.round(d / step))]; };
    const part = ([x0, y0, x1, y1], [a, b, c, d]) => { const w = x1 - x0, h = y1 - y0, x = Math.min(x1 - 1, x0 + Math.round(a * w)), y = Math.min(y1 - 1, y0 + Math.round(b * h)); return [x, y, Math.min(x1, Math.max(x + 1, x0 + Math.round(c * w))), Math.min(y1, Math.max(y + 1, y0 + Math.round(d * h)))]; };
    const each = ([x0, y0, x1, y1], f) => { for (let y = Math.max(0, y0); y < Math.min(rows, y1); y++) for (let x = Math.max(0, x0); x < Math.min(cols, x1); x++) f(y * cols + x, x - x0, y - y0, x1 - x0, y1 - y0); };
    const set = (r, h, c, g) => each(r, i => { H[i] = h; C[i] = c; G[i] = g; N[i] = null; });
    const spot = (k, [x0, y0, x1, y1], h) => { spots[k] = [(x0 + x1) / 2 * step - W / 2, D / 2 - (y0 + y1) / 2 * step, h]; };
    const text = r => each(r, (i, x) => { const mine = s.content === 'teksty' || s.content === 'redakcja' && Math.floor(x / 3) % 2 === 0; H[i] = mine ? s.content === 'teksty' ? 5.4 : 4.8 : 4; C[i] = mine ? LIME : GREY; G[i] = 4; });
    const strong = only ? GREY : INK, act = only ? GREY : LIME;
    // A picture: flat, with a relief or in motion, depending on the chosen look.
    const picture = (r, main) => each(r, (i, x, y, w, h) => {
      const a = (x + .5) / w - .5, b = (y + .5) / h - .5; H[i] = 3.7; C[i] = only ? MIST : SKY; G[i] = 3; if (only || s.design === 'marka') return;
      if (s.design === 'efekty') { const f = (p, q) => 3.7 + (main ? 11 : 6) * Math.exp(-(p * p + q * q) * 9) * (1 + .22 * Math.cos(Math.hypot(p, q) * 26)); H[i] = f(a, b); C[i] = blend(SKY, LIME, limit((H[i] - 4) / (main ? 7 : 4), 0, 1)); const e = .02; N[i] = [limit((f(a + e, b) - f(a - e, b)) / (2 * e * w * step), -1.6, 1.6), limit((f(a, b - e) - f(a, b + e)) / (2 * e * h * step), -1.6, 1.6)]; }
      else if (main) { const k = 118 / Math.min(w, h * 1.1); if (inF(39 + (x + .5 - w / 2) * k, 50 - (y + .5 - h / 2) * k)) { H[i] = 8.5; C[i] = LIME; } }
      else if (a + b * .9 > 0) { H[i] = 6.4; C[i] = LIME; }
    });
    const sheet = (r, main, index) => {
      const [x0, y0, x1, y1] = r, w = x1 - x0, h = y1 - y0, g = main ? 1 : 2, P = (k, f, ...v) => f(part(r, k), ...v);
      each(r, (i, x, y) => { H[i] = 3.2 - (x && y && x < w - 1 && y < h - 1 ? 0 : .55); C[i] = PAPER; G[i] = g; });
      if (main) {
        P([.06, .03, .3, .07], set, 5, strong, 1); each(part(r, [.56, .035, .94, .06]), (i, x) => { if (x % 3) { H[i] = 4; C[i] = GREY; } }); P([.06, .125, .86, .175], set, 5.2, strong, 1); P([.06, .205, .62, .255], set, 5.2, strong, 1);
        if (s.kind === 'portfolio' && !only) { P([.06, .31, .8, .335], text); for (const [a, b] of [[.06, .4], [.53, .4], [.06, .595], [.53, .595], [.06, .79], [.53, .79]]) picture(part(r, [a, b, a + .41, b + .155]), false); }
        else if (s.kind === 'blog' && !only) { P([.06, .31, .8, .335], text); for (let q = 0; q < 4; q++) { const b = .4 + q * .145; picture(part(r, [.06, b, .34, b + .105]), false); P([.42, b, .94, b + .028], set, 5, strong, 1); P([.42, b + .06, .8, b + .085], text); } }
        else if (s.kind === 'inny' && !only) for (let q = 0; q < 9; q++) { const a = .06 + q % 3 * .305, b = .33 + Math.floor(q / 3) * .21; picture(part(r, [a, b, a + .26, b + .12]), false); P([a, b + .145, a + .16, b + .17], set, 5.4, act, 1); }
        else {
          P([.06, .31, .88, .335], text); P([.06, .365, .7, .39], text); P([.06, .435, .48, .5], set, 6.6, act, 1);
          if (s.kind === 'landing' && !only) { picture(part(r, [0, .55, 1, .76]), true); for (let q = 0; q < 3; q++) { const a = .06 + q * .31; P([a, .81, a + .24, .83], set, 5, strong, 1); P([a, .86, a + .22, .885], text); } P([.3, .93, .7, .975], set, 6.6, act, 1); }
          else picture(part(r, [0, .57, 1, .93]), true);
        }
        wear(r); spot('kind', part(r, [.3, .1, .7, .3]), 7); spot('design', part(r, [.3, .62, .7, .9]), 14); spot('content', part(r, [.3, .3, .7, .4]), 8);
        return;
      }
      const v = s.design === 'marka' || only ? 0 : index % 3, lines = h < 9 ? [[.1, .72, .9, .82]] : h < 14 ? [[.1, .62, .9, .7], [.1, .82, .7, .9]] : [[.1, .6, .9, .65], [.1, .72, .82, .77], [.1, .84, .6, .89]];
      if (s.kind === 'blog') { P([.1, .1, .9, .2], set, 5, strong, 2); for (const b of h < 9 ? [.42, .78] : [.36, .54, .72, .88]) P([.1, b, .9, b + .05], text); }
      else if (s.kind === 'portfolio') { picture(part(r, [.1, .1, .9, .74]), false); P([.1, .84, .7, .9], text); }
      else if (v === 1 && w > 7 && h > 9) { picture(part(r, [.52, 0, 1, 1]), false); P([.1, .12, .44, .22], set, 5, strong, 2); for (const [, b, , d] of lines) P([.1, b - .2, .44, d - .2], text); }
      else if (v === 2 && h > 9) { P([.1, .1, .8, .19], set, 5, strong, 2); P([.1, .3, .7, .36], text); picture(part(r, [0, .5, 1, 1]), false); }
      else { picture(part(r, [0, 0, 1, .36]), false); if (h > 11) P([.1, .43, .7, .52], set, 5, strong, 2); for (const l of lines) P(l, text); }
      wear(r);
    };
    // A modernised page is half new and half still waiting for its turn.
    const wear = r => { if (old) each(r, (i, x, y, w, h) => { const k = (x + .5) / w - (y + .5) / h; if (k < -.04) { H[i] = 3.1 - rand(i) * 1.9; C[i] = blend(C[i] === LIME || C[i] === SKY ? blend(C[i], GREY, .82) : C[i] === INK ? DEEP : GREY, DEEP, rand(i + 9) * .42); N[i] = null; } }); };
    const subs = Math.min(30, only && s.content === 'mam' ? 0 : s.pages - 1), wide = !subs, main = rect(...(wide ? s.kind === 'landing' && !only ? [42, 11, 86, 77] : [41, 12, 87, 74] : [6, 6, 50, 68]));
    sheet(main, true, 0);
    if (subs) {
      const [c, r] = subs === 1 ? [1, 1] : subs < 5 ? [2, Math.ceil(subs / 2)] : subs < 7 ? [3, 2] : subs < 10 ? [3, 3] : subs < 13 ? [4, 3] : subs < 17 ? [4, 4] : subs < 21 ? [5, 4] : subs < 26 ? [5, 5] : [6, 5], w = subs === 1 ? 44 : 67 / c, h = subs < 3 ? 40 : 62 / r, gap = Math.min(4, 1.2 + 6 / c) + step * .2;
      for (let i = 0; i < subs; i++) { const x = 55 + i % c * w, y = 6 + Math.floor(i / c) * h; sheet(rect(x, y, x + w - gap, y + h - gap), false, i); }
      spot('pages', rect(80, 20, 98, 40), 8);
    } else spots.pages = spots.kind;
    // Features stand in front of the pages, integrations are plugged in with a cable. Next to a single page both stand at its sides.
    let front = wide ? 77 : 70, left = wide ? main[0] * step : 6, right = wide ? main[2] * step : subs === 1 ? 99 : 122;
    if (!only) {
      const tower = (k, x, y, c, g) => { const r = rect(x, y, x + 5.6, y + 5.6), h = tall[k] || 9; each(r, (i, a, b, p, q) => { H[i] = h - (a && b && a < p - 1 && b < q - 1 ? 0 : 1.6); C[i] = c; G[i] = g; }); spot(k, r, h + 1); return r; }, cable = (a, b, c, d) => set([Math.min(a, c), Math.min(b, d), Math.max(a, c) + 1, Math.max(b, d) + 1], 1.4, PAPER, 6);
      const own = s.extras.filter(k => !(k === 'blog' && s.kind === 'blog')); let q = 0;
      if (wide) {
        for (const k of own) { tower(k, left - 10 - Math.floor(q / 4) * 9, 14 + q % 4 * 15, LIME, 5); q++; } if (q) left -= q > 4 ? 19 : 10; q = 0;
        for (const k of s.links) { const r = tower(k, right + 9 + q % 2 * 8, 14 + q * 8.4, PAPER, 6), y = Math.floor((r[1] + r[3]) / 2); cable(main[2], y, r[0] - 1, y); q++; } if (q) right += q > 1 ? 23 : 15;
      } else if (own.length + s.links.length) {
        for (const k of own) tower(k, 6 + q++ * 7.6, 78, LIME, 5); right = Math.max(right, 6 + q * 7.6); front = 84;
        const y = Math.round(73 / step), join = main[2] - 3, first = Math.max(16 + q * 7.6, 57); q = 0;
        for (const k of s.links) { const r = tower(k, first + q++ * 7.6, 78, PAPER, 6), x = Math.floor((r[0] + r[2]) / 2); cable(x, y, x, r[1] - 1); cable(join, y, x, y); right = Math.max(right, (r[2] + .5) * step); } if (q) cable(join, main[3], join, y);
      }
      if (s.term === 'szybko') { const r = rect(left, front + 4, left + 44, front + 9); front += 9; each(r, (i, x, y, w, h) => { if ((x - Math.abs(y - (h - 1) / 2) + 99) % 6 < 2.2) { H[i] = 1.8; C[i] = LIME; G[i] = 7; } }); spot('term', r, 3); } else spots.term = spots.kind;
    }
    // Visibility: a beacon at the back and, in the wider scope, dotted circles that reach every page.
    if (s.seo !== 'podstawy') { const big = s.seo === 'rozszerzone', cx = wide ? 64 : 52.6, cy = wide ? 5 : 3.4, tip = big ? 27 : 18;
      if (big) for (let r = 15; r < 110; r += 13) for (let a = 0, m = Math.round(r * 1.05); a < m; a++) { const x = Math.floor((cx + Math.cos(a / m * 6.2832) * r) / step), y = Math.floor((cy + Math.sin(a / m * 6.2832) * r) / step), i = y * cols + x; if (x < left / step - 3 || y < 1 || x >= right / step + 3 || y >= front / step) continue; if (H[i] < .1) { H[i] = 2; C[i] = LIME; G[i] = 7; } else if (G[i] < 5) { H[i] += 1.5; C[i] = LIME; } }
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const i = y * cols + x, r = Math.hypot((x + .5) * step - cx, (y + .5) * step - cy); if (r < 4.6) { H[i] = r < 1.9 ? tip - 5 : tip; C[i] = r < 1.9 ? PAPER : LIME; G[i] = 7; } }
      spots.seo = [cx - W / 2, D / 2 - cy, tip + 2]; } else spots.seo = spots.kind;
    // Care: a low wall around everything, with taller posts when the website keeps growing.
    if (s.care !== 'brak') { const grow = s.care === 'rozwojowa', r = [Math.max(0, Math.floor((left - 5) / step)), 0, Math.min(cols, Math.ceil((right + 4) / step)), Math.min(rows, Math.ceil((front + 4) / step))], gap = Math.round(11 / step);
      each(r, (i, x, y, w, h) => { if (x && y && x < w - 1 && y < h - 1 || H[i] > 9) return; const post = (y === 0 || y === h - 1) && (x % gap === 0 || x === w - 1) || (x === 0 || x === w - 1) && y % gap === 0; H[i] = post ? grow ? 8 : 4.6 : grow ? 3.4 : 2.6; C[i] = grow && post ? LIME : grow ? PAPER : MIST; G[i] = 7; }); spot('care', [Math.round((r[0] + r[2]) / 2), r[3] - 1, Math.round((r[0] + r[2]) / 2) + 1, r[3]], 8); } else spots.care = spots.kind;
    const o = []; for (let q = 0; q < rows; q++) for (let k = 0; k < cols; k++) { const i = q * cols + k; o.push({u: (k + .5) * step - W / 2, v: D / 2 - (q + .5) * step, h: H[i], c: C[i], g: H[i] < .1 ? 0 : G[i], n: N[i]}); }
    return {o: fill(o, count), step: step * .97, spots};
  }
  return {site, plan, limit, PAPER, INK, GREY, LIME, SKY};
})();
