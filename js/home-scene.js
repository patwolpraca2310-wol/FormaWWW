/* Home page scene. One set of blocks, four layouts: letter F, website, website on a phone, map of Poland.
   The engine is in pillars.js. Started by home.js after the page is ready. */
window.FormaScene = async canvas => {
  'use strict';
  const P = window.FormaPillars, MAP = window.FORMA_MAPA, root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const tall = matchMedia('(max-width: 760px) and (min-height: 521px), (max-width: 1100px) and (orientation: portrait)'), light = tall.matches || matchMedia('(max-height: 520px)').matches; // Text below the scene, not beside it.
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x, a, b) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, pause = () => new Promise(r => setTimeout(r));
  const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
  const raw = Uint8Array.from(atob(MAP.dane), c => c.charCodeAt(0)), count = raw.reduce((n, v) => n + (v > 0), 0);

  function poland() {
    const {w, h} = MAP, k = 122 / w, o = [], LOW = [92, 116, 250], HIGH = [240, 242, 252];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = raw[j * w + i]; if (!d) continue;
      const e = ((d & 127) - 1) / 126, near = (x, y) => { const q = raw[(j + y) * w + i + x] & 127; return q ? (q - 1) / 126 : e; }, region = d > 127, z = clamp(e * 1.7);
      o.push({u: (i - w / 2) * k, v: (h / 2 - j) * k, h: 1.6 + e * 15 + (region ? 4.5 : 0), c: region ? mix(P.LIME, [250, 252, 236], e * .55) : mix(LOW, HIGH, z), n: [(near(1, 0) - near(-1, 0)) * 7, (near(0, -1) - near(0, 1)) * 7].map(x => clamp(x, -1.4, 1.4))});
    }
    return {o, step: k * .96};
  }
  // A real picture of the example page lies on the blocks, so the model and the demonstration below show the same website.
  const photo = file => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = new URL('../assets/images/' + file, $('script[src*="home-scene"]').src); });
  const website = async (engine, phone) => {
    const [image, s] = await Promise.all([photo(phone ? 'strona-telefon.webp' : 'strona-komputer.webp'), pause().then(() => window.FormaShapes.site({count, phone, flat: true}))]);
    let texture = null; try { texture = image && engine.picture(image); } catch { /* A page opened from the disk may not use pictures in 3D. */ }
    return engine.layout(texture ? {...s, page: {texture, map: s.map}} : window.FormaShapes.site({count, phone})); // Without the picture the blocks draw the page themselves.
  };

  const hero = $('.hero'), copy = $('.hero-copy'), title = $('.hero h1'), beats = $$('.beat'), notes = $$('.beat-text'), reach = $('.reach'), thread = $('.thread'), pins = $$('.pin'), scene = $('.scene');
  const layouts = []; let stage, f = null;
  const top = el => el.getBoundingClientRect().top / innerHeight, middle = el => { const r = el.getBoundingClientRect(); return (r.top + r.height / 2) / innerHeight; };
  function goal() { // Which layout should be visible at this point of the page.
    const r = top(reach); if (r < 1.05) return 2 + ease(1 - r, .1, .85);
    return ease(1 - middle(beats[0]), -.06, .46) + ease(1 - middle(beats[2]), -.1, .4);
  }
  // Eye, target and the part of the screen left for the shape. One pose per layout.
  const EYES = [[[-52, 78, -112], [-2, 4, 2]], [[-50, 122, -96], [0, 2, 0]], [[-58, 118, -92], [0, 2, 0]], [[-14, 136, -104], [0, 0, 0]]], EYES_TALL = [[[-34, 92, -112], [-2, 4, 2]], [[-26, 150, -96], [0, 2, 0]], [[-34, 130, -78], [0, 2, 0]], [[-6, 150, -92], [0, 0, 0]]];
  // The letter stands under the headline. Where the second line leaves room it moves up beside the last word and grows, but it never covers the text.
  const words = document.createRange();
  const beside = ([x0, y0, x1, y1], line, W, H) => {
    words.selectNodeContents(title.lastElementChild); const box = words.getBoundingClientRect(), end = box.right + line * .1, base = y0 * H - line * .16; let best = null, size = 0;
    for (let up = .17; up < .76; up += .058) for (let right = 0; right < .15; right += .015) {
      const room = [x0 + right, y0 - line * up / H, x1, y1], [zoom, dx, dy] = stage.fit(...EYES[0], layouts[0], room, W / H); if (zoom <= size * 1.005) continue;
      stage.camera(...EYES[0], zoom, W / H, dx, dy); let clear = true; for (let v = 50; v > -50; v -= 4) { const [x, y] = stage.project(39, 17, v); if (y < base && x < end) clear = false; }
      if (clear || !best) { best = room; size = zoom; }
    }
    return best;
  };
  let rooms = null, key = '', pin = 0; // pin: where a caption stops on a phone, in pixels from the top.
  const measure = (W, H) => { // Positions on the first screen do not depend on scrolling, so they are read only after a change of size.
    const now = [W, H, title.offsetHeight, tall.matches].join(); if (now === key) return; key = now; const line = parseFloat(getComputedStyle(title).fontSize), h = hero.getBoundingClientRect().top, a = (title.getBoundingClientRect().bottom - h) / H, c = (copy.getBoundingClientRect().top - h) / H, t = copy.getBoundingClientRect().right / W, side = Math.max(0, (W - 1760) / 2 / W);
    const note = getComputedStyle(notes[0]); pin = tall.matches && note.position === 'sticky' ? parseFloat(note.top) : 0; const under = pin ? pin / H - .022 : 1;
    rooms = tall.matches ? [[.02, a - line * .1 / H, .98, c + .028], [.04, .11, .98, Math.min(.55, under)], [.1, .1, .94, Math.min(.56, under)], [.02, .09, .98, .52]]
      : [beside([Math.max(.46, t + .03), a, 1.015 - side, 1.1], line, W, H), [Math.max(.44, t - .02), .13, .985 - side * .8, .95], [.5, .1, .93 - side, .97], [.45, .1, .985 - side * .7, .95]];
  };
  const showPins = on => {
    scene.classList.toggle('pinned', on); if (!on) return; const k = 122 / MAP.w;
    pins.forEach((p, i) => { const [, a, b] = MAP.miejsca[i], [x, y] = stage.project(-(a - MAP.w / 2) * k, 10, (MAP.h / 2 - b) * k); p.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
  };
  function link(s) { // A line from the sentence to the headline on the model.
    const a = tall.matches || Math.abs(f - 1) > .06 ? 0 : ease(s.lift[1], .45, .9); thread.style.opacity = a; if (!a) return;
    words.selectNodeContents($('h3', beats[1])); const r = words.getBoundingClientRect(), [x, y] = stage.project(56, 10, 17), x0 = r.right + 20, y0 = r.top + r.height / 2;
    thread.style.transform = `translate(${x0}px,${y0}px) rotate(${Math.atan2(y - y0, x - x0)}rad) scaleX(${Math.max(0, Math.hypot(x - x0, y - y0)) * a / 100})`;
  }
  function update(s, k) {
    const r = reach.getBoundingClientRect(), on = r.top < innerHeight && r.bottom > 0 || beats[2].getBoundingClientRect().bottom > 0; canvas.style.visibility = on ? 'visible' : 'hidden';
    if (!on) { f = null; showPins(false); thread.style.opacity = 0; for (const n of notes) n.style.opacity = 1; return null; }
    let to = Math.min(goal(), layouts.length - 1); if (s.calm.matches) to = Math.round(to); if (f === null) f = to; f += (to - f) * k; if (Math.abs(to - f) < .0005) f = to;
    const W = canvas.clientWidth, H = canvas.clientHeight; measure(W, H);
    const i = Math.min(layouts.length - 2, Math.floor(f)), t = f - i, e = ease(t, .04, .96), small = tall.matches, E = small ? EYES_TALL : EYES, eye = mix(E[i][0], E[i + 1][0], e), at = mix(E[i][1], E[i + 1][1], e);
    const [zoom, dx, dy] = mix(stage.fit(...E[i], layouts[i], rooms[i], W / H), stage.fit(...E[i + 1], layouts[i + 1], rooms[i + 1], W / H), e);
    const away = Math.max(0, -r.top / innerHeight) * 2; // The map leaves together with its section.
    const lifted = small ? Math.min(scrollY / innerHeight * 2, .5) * (1 - ease(f, 0, 1)) : 0; // On a phone the letter moves up with the text instead of passing under it.
    stage.pair(layouts[i], layouts[i + 1]); s.t = t;
    stage.camera([eye[0] - s.mx * 13, eye[1] - s.my * 8, eye[2]], at, zoom, W / H, dx, dy + away + lifted);
    const act = 1 - ease(Math.abs(middle(beats[1]) - .5), .16, .5); s.want[1] = s.want[2] = act;
    notes.forEach((n, j) => { const b = beats[j].getBoundingClientRect(), stop = pin || innerHeight * .58; n.style.opacity = small && b.bottom > 0 && b.top < innerHeight ? ease(n.getBoundingClientRect().top, stop - innerHeight * .08, stop - innerHeight * .01) : 1; }); // Text gives way before it reaches the model.
    const shown = !small || copy.contains(document.activeElement) ? 1 : ease(top(copy), .3, .44); copy.style.opacity = shown; copy.style.visibility = shown ? '' : 'hidden';
    link(s); showPins(f > 2.9);
    return f !== to;
  }

  stage = await P.stage(canvas, {update, area: null, count, light, ratio: light ? 1.75 : 1.5}); if (!stage) return false;
  const add = async make => { layouts.push(await make()); await pause(); };
  await add(async () => { const s = P.letter(count); await pause(); return stage.layout(s); });
  await add(() => website(stage, false));
  let all; const rest = () => all ??= (async () => { await add(() => website(stage, true)); await add(async () => stage.layout(poland())); stage.wake(); })(); // The other two layouts wait until the opening is over.
  if (goal() > 0) await rest(); else { addEventListener('scroll', rest, {once: true, passive: true}); setTimeout(rest, 2000); }
  for (const el of [hero, reach]) el.addEventListener('click', e => { if (stage.s.calm.matches || e.target.closest('a,button')) return; const g = stage.ground(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (g) { stage.s.wave = {u: g[0], v: g[1], t: 0}; stage.wake(); } });
  document.fonts?.ready.then(() => { key = ''; stage.wake(); });
  stage.pair(layouts[0], layouts[1]); root.classList.remove('no-gl'); stage.wake(); window.FormaHome = stage;
  return true;
};
