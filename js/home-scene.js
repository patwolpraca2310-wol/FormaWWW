/* Home page scene. One set of pillars, four layouts: letter F, website, website on a phone, map of Poland.
   Plain WebGL2, no library. Frames are drawn only while something changes. Started by home.js after first paint. */
window.FormaScene = async canvas => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (x, a, b) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const pause = () => new Promise(r => setTimeout(r)); // Splits preparation into short tasks.
  const tall = matchMedia('(max-width: 760px), (max-width: 1100px) and (orientation: portrait)'); // Text below the scene, not beside it.
  const isSmall = () => tall.matches;

  // A software renderer would make the page sluggish: such devices keep the still picture.
  const gl = canvas.getContext('webgl2', {alpha: true, antialias: true, stencil: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true});
  if (!gl) return false;
  await pause();

  /* 1. Layouts */
  const MAP = window.FORMA_MAPA, raw = Uint8Array.from(atob(MAP.dane), c => c.charCodeAt(0));
  const LIME = [215, 245, 148], PAPER = [250, 251, 242], INK = [17, 41, 31], GREY = [150, 165, 150], SKY = [104, 124, 244], DEEP = [70, 90, 224];
  const N = raw.reduce((n, v) => n + (v > 0), 0);
  const tint = (c, k) => c.map(x => clamp(x * k, 0, 255));
  const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

  const inF = (u, v) => u >= 0 && u < 78 && v >= 0 && v < 100 && (u < 25 || v > 77 || (v > 38 && v < 61 && u < 62));
  // Every bar of the letter has its own height and a slight fold, so light can describe the shape.
  const reliefF = (u, v) => {
    const bar = v > 77 ? 17 : v > 38 && v < 61 && u >= 25 ? 10.5 : 13.5;
    return bar + Math.sin(u * .115 + v * .06) * 1.7 + Math.sin(v * .19 - u * .05) * 1.1;
  };
  function letter() {
    const grid = r => { const o = []; for (let v = 100 - r / 2; v > 0; v -= r) for (let u = r / 2; u < 78; u += r) if (inF(u, v)) o.push([u, v]); return o; };
    let r = Math.sqrt(4570 / N) * .996, g = grid(r); // 4570 is the area of the letter.
    while (g.length > N) { r += .003; g = grid(r); }
    const o = g.map(([u, v]) => { const h = reliefF(u, v); return {u: u - 39, v: v - 50, h, g: 0, c: tint(LIME, .9 + (h - 9) * .012)}; });
    for (let i = 0; o.length < N; i++) o.push({...o[i * 7 % g.length], h: .01});
    return {o, step: r * .94};
  }
  function website(phone) {
    const ratio = phone ? .56 : 1.52, cols = Math.floor(Math.sqrt(N * ratio)), rows = Math.floor(N / cols), step = (phone ? 60 : 124) / cols;
    const box = phone
      ? {nav: [0, 0, 1, .075], logo: [.07, .026, .36, .052], menu: [.8, .026, .93, .052], pic: [0, .4, 1, .78], h1: [.07, .13, .9, .185], h2: [.07, .215, .66, .27], t1: [.07, .32, .8, .337], cta: [.07, .85, .93, .94]}
      : {nav: [0, 0, 1, .1], logo: [.045, .036, .17, .07], menu: [.7, .042, .955, .064], pic: [.54, .1, 1, 1], h1: [.045, .24, .47, .33], h2: [.045, .38, .36, .47], t1: [.045, .56, .44, .582], t2: [.045, .62, .37, .642], cta: [.045, .76, .29, .885]};
    const o = [];
    for (let n = 0; n < N; n++) {
      const a = n % cols, q = Math.floor(n / cols), x = (a + .5) / cols, y = (q + .5) / rows;
      const is = b => b && x >= b[0] && x < b[2] && y >= b[1] && y < b[3];
      let h = 2, c = PAPER, g = 0;
      if (q >= rows) h = .01; // Spare pillars hide under the page.
      else if (is(box.cta)) { h = 5; c = LIME; g = 2; }
      else if (is(box.h1) || is(box.h2)) { h = 3.6; c = INK; g = 1; }
      else if (is(box.logo)) { h = 3.6; c = INK; }
      else if (is(box.t1) || is(box.t2) || (is(box.menu) && Math.floor(x * (phone ? 3 : 22)) % 2 === 0)) { h = 2.8; c = GREY; }
      else if (is(box.pic)) { // The picture on the page is the letter itself.
        const [A, B, C, D] = box.pic, w = (C - A) * (phone ? 60 : 124), hh = (D - B) * rows * step, k = 78 / Math.min(w, hh) * 1.3;
        const u = 39 + ((x - A) / (C - A) - .5) * w * k, v = 50 - ((y - B) / (D - B) - .5) * hh * k, f = inF(u, v);
        h = f ? 4 + reliefF(u, v) * .42 : 2; c = f ? tint(LIME, .86 + reliefF(u, v) * .008) : DEEP; g = 3;
      }
      o.push({u: (x - .5) * cols * step, v: q < rows ? (.5 - y) * rows * step : 0, h, c, g});
    }
    return {o, step: step * .96};
  }
  function poland() {
    const {w, h: hh} = MAP, k = 122 / w, o = [];
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
      const d = raw[j * w + i]; if (!d) continue;
      const e = ((d & 127) - 1) / 126, near = (di, dj) => { const q = raw[(j + dj) * w + i + di] & 127; return q ? (q - 1) / 126 : e; };
      const region = d > 127, slope = clamp((e - near(-1, 0)) * 5 + (e - near(0, -1)) * 3, -.35, .35);
      const h = 1.5 + e * 15 + (region ? 5 : 0);
      o.push({u: (i - w / 2) * k, v: (hh / 2 - j) * k, h, g: region ? 4 : 0, c: tint(region ? blend(LIME, PAPER, e * .5) : blend(SKY, PAPER, clamp(e * 1.75)), 1 + slope)});
    }
    return {o, step: k * .95};
  }
  // Pillars are matched strip by strip, so they travel in order instead of crossing at random.
  const strips = list => {
    const m = Math.round(Math.sqrt(N)), s = [...list].sort((p, q) => q.v - p.v), out = [];
    for (let i = 0; i < N; i += m) out.push(...s.slice(i, i + m).sort((p, q) => p.u - q.u));
    return out;
  };
  // The opening needs two layouts. The other two are prepared after it, or as soon as the reader scrolls.
  const layouts = [], makers = [letter, () => website(false), () => website(true), poland];
  const store = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const prepare = async count => {
    while (layouts.length < count) {
      const {o, step} = makers[layouts.length](); await pause();
      const pos = new Float32Array(N * 4), col = new Uint8Array(N * 4), list = strips(o);
      for (let i = 0; i < N; i++) { const t = list[i], j = i * 4; pos[j] = t.u; pos[j + 1] = t.v; pos[j + 2] = t.h; pos[j + 3] = t.g; col[j] = t.c[0]; col[j + 1] = t.c[1]; col[j + 2] = t.c[2]; }
      layouts.push({bp: store(pos), bc: store(col), step}); await pause();
    }
  };
  await prepare(2);

  /* 2. Program */
  const VS = `#version 300 es
  precision highp float;
  in vec3 side, dir; in vec4 pa, pb; in vec4 ca, cb; in float rnd;
  uniform mat4 VP; uniform float t, grow, shadow; uniform vec2 size; uniform vec4 touch, wave; uniform vec4 lift;
  out vec3 vC; out float vH; flat out float vL;
  float ez(float x){ x=clamp(x,0.,1.); return x*x*x*(x*(x*6.-15.)+10.); }
  float up(float g){ return g<.5?0.: g<1.5?lift.x : g<2.5?lift.y : g<3.5?lift.z : lift.w; }
  void main(){
    float a = ez(t*1.6 - rnd*.3 - .3*clamp((pa.x+64.)/128.,0.,1.));
    vec2 p = mix(pa.xy,pb.xy,a); float w = mix(size.x,size.y,a);
    float ua = up(pa.w), ub = up(pb.w), e = mix(ua,ub,a);
    float h = mix(pa.z,pb.z,a) + e*5.;
    h *= ez(grow*2. - length(pa.xy-vec2(-39.,-50.))*.0085 - rnd*.12);
    float d = length(p-touch.xy); h += touch.z*exp(-d*d/touch.w)*(.75+.5*rnd);
    float f = length(p-wave.xy)-wave.z, r = wave.w*exp(-f*f/16.); h += r;
    float fly = sin(3.14159*a)*(5.+rnd*24.);
    vec3 P = vec3(-(p.x+side.x*w), fly + side.y*max(h,.02), p.y+side.z*w);
    if (shadow>.5) P = vec3(P.x-P.y*.62, 0., P.z+P.y*.42);
    vC = mix(ca.rgb,cb.rgb,a)*(1.+e*.06) + r*.012 + touch.z*exp(-d*d/touch.w)*.012;
    vH = side.y*h; vL = dir.y>.5?1.: dir.x>.5?.76 : dir.x<-.5?.4 : .56;
    gl_Position = VP*vec4(P,1.);
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec3 vC; in float vH; flat in float vL; uniform float shadow; out vec4 color;
  void main(){
    if (shadow>.5) { color = vec4(0.,.012,.1,.34); return; }
    float s = vL>.9 ? 1. : vL*mix(.62,1.,smoothstep(0.,7.,vH));
    vec3 c = pow(vC,vec3(2.2))*s; c *= mix(vec3(.62,.95,.98),vec3(1.),smoothstep(.3,1.,s)); color = vec4(pow(c,vec3(.4545)),1.);
  }`;
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  const parallel = gl.getExtension('KHR_parallel_shader_compile'); // Lets the driver compile without blocking the page.
  if (parallel) while (!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 16));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
  gl.useProgram(program);
  const u = {};
  for (const n of ['VP', 't', 'grow', 'shadow', 'size', 'touch', 'wave', 'lift']) u[n] = gl.getUniformLocation(program, n);
  const attr = (name, buffer, n, type = gl.FLOAT, norm = false, divisor = 1) => {
    const l = gl.getAttribLocation(program, name); if (l < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, type, norm, 0, 0); gl.vertexAttribDivisor(l, divisor);
  };
  const side = [], dir = [], index = []; // Four faces: the camera never sees the back or the bottom.
  for (const [n, ...c] of [[[0, 1, 0], [-.5, 1, -.5], [.5, 1, -.5], [.5, 1, .5], [-.5, 1, .5]], [[1, 0, 0], [.5, 0, -.5], [.5, 0, .5], [.5, 1, .5], [.5, 1, -.5]], [[-1, 0, 0], [-.5, 0, .5], [-.5, 0, -.5], [-.5, 1, -.5], [-.5, 1, .5]], [[0, 0, -1], [-.5, 0, -.5], [.5, 0, -.5], [.5, 1, -.5], [-.5, 1, -.5]]]) {
    const q = side.length / 3; for (const p of c) { side.push(...p); dir.push(...n); } index.push(q, q + 1, q + 2, q, q + 2, q + 3);
  }
  attr('side', store(new Float32Array(side)), 3, gl.FLOAT, false, 0); attr('dir', store(new Float32Array(dir)), 3, gl.FLOAT, false, 0);
  let seed = 7; attr('rnd', store(Float32Array.from({length: N}, () => (seed = seed * 16807 % 2147483647) / 2147483647)), 1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  let pair = -1;
  const usePair = i => {
    if (i === pair) return; pair = i; const a = layouts[i], b = layouts[i + 1];
    attr('pa', a.bp, 4); attr('ca', a.bc, 4, gl.UNSIGNED_BYTE, true); attr('pb', b.bp, 4); attr('cb', b.bc, 4, gl.UNSIGNED_BYTE, true); gl.uniform2f(u.size, a.step, b.step);
  };
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  /* 3. Camera */
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const d = Math.hypot(...a); return a.map(x => x / d); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let K;
  function camera(eye, target, f, aspect, dx, dy) {
    const z = unit(sub(eye, target)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), n = 4, d = 900, A = (d + n) / (n - d), B = 2 * d * n / (n - d);
    const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1], M = new Float32Array(16);
    for (let c = 0; c < 4; c++) { const [a, b, e, w] = V.slice(c * 4, c * 4 + 4); M.set([a * f / aspect - e * dx, b * f - e * dy, e * A + w * B, -e], c * 4); }
    K = {M, x, y, z, eye, f, aspect, dx, dy};
  }
  const project = (X, Y, Z) => { const m = K.M, w = m[3] * X + m[7] * Y + m[11] * Z + m[15]; return [((m[0] * X + m[4] * Y + m[8] * Z + m[12]) / w * .5 + .5) * canvas.clientWidth, (.5 - (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / w * .5) * canvas.clientHeight]; };
  const ground = (nx, ny) => { // Point of the layout under the pointer.
    if (!K) return null; const a = (nx - K.dx) * K.aspect / K.f, b = (ny - K.dy) / K.f, d = [0, 1, 2].map(i => K.x[i] * a + K.y[i] * b - K.z[i]);
    if (d[1] > -.05) return null; const t = (8 - K.eye[1]) / d[1]; return [-(K.eye[0] + d[0] * t), K.eye[2] + d[2] * t];
  };
  // Eye, target, focal length, shift of the image. One pose per layout.
  const poses = () => {
    const r = innerWidth / innerHeight;
    if (isSmall()) { const k = clamp(r * 2.05, .7, 1.5) * (r > .6 ? .86 : 1); return [
      [[-34, 92, -112], [0, 4, 0], 1.72 * k, 0, -.1], [[-26, 150, -96], [0, 2, 0], 1.27 * k, .04, .42], [[-34, 130, -78], [0, 2, 0], 1.34 * k, .03, .47], [[-6, 150, -92], [0, 0, 0], 1.42 * k, .03, .46]]; }
    const k = clamp(r / 1.6, .62, 1.12) * mix(1, .8, clamp((r - 1.8) * 3)); return [
      [[-52, 78, -112], [-2, 4, 2], 2.12 * k, r < 1.45 ? .46 : .4, -.36], [[-50, 122, -96], [0, 2, 0], 1.98 * k, .44, 0], [[-58, 118, -92], [0, 2, 0], 2.05 * k, .42, 0], [[-14, 136, -104], [0, 0, 0], 2.12 * k, .42, 0]];
  };

  /* 4. State driven by scroll and pointer */
  const hero = $('.hero'), copy = $('.hero-copy'), beats = [...document.querySelectorAll('.beat')], notes = beats.map(b => $('.beat-text', b)), reach = $('.reach'), thread = $('.thread'), pins = [...document.querySelectorAll('.pin')];
  const s = {f: 0, grow: calm.matches ? 1.5 : 0, mx: 0, my: 0, tx: 0, ty: 0, touch: 0, touchTo: 0, gx: 0, gy: 0, wave: null, lift: [0, 0, 0, 0], shown: false, max: 1.5, slow: 0, count: 0};
  const middle = el => { const r = el.getBoundingClientRect(); return (r.top + r.height / 2) / innerHeight; };
  const near = m => 1 - ease(Math.abs(m - .5), .16, .52);
  function goal() {
    const r = reach.getBoundingClientRect().top / innerHeight;
    if (r < 1.05) return 2 + ease(1 - r, .12, .85);
    const c = beats.map(middle);
    return ease(1 - c[0], -.05, .5) + ease(1 - c[3], -.12, .42);
  }
  const visible = () => reach.getBoundingClientRect().top < innerHeight && reach.getBoundingClientRect().bottom > 0 || beats[3].getBoundingClientRect().bottom > 0;
  let frame = 0, last = 0;
  const wake = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(tick); };
  function tick(now) {
    const real = last ? Math.min(.25, (now - last) / 1000) : .016, dt = Math.min(.05, real); frame = 0;
    // Slower devices get fewer pixels instead of fewer frames.
    if (last && s.max > 1) { s.slow += real > .026; if (++s.count === 40) { if (s.slow > 16) s.max = 1; s.count = s.slow = 0; } }
    const on = visible(); canvas.style.visibility = on ? 'visible' : 'hidden';
    if (!on) { s.shown = false; last = 0; thread.style.opacity = 0; return; }
    let to = Math.min(goal(), layouts.length - 1); if (calm.matches) to = Math.round(to);
    if (!s.shown || calm.matches) { s.f = to; s.shown = true; }
    const k = calm.matches ? 1 : 1 - Math.exp(-dt * 8), small = isSmall();
    s.f += (to - s.f) * k; s.mx += (s.tx - s.mx) * k * .6; s.my += (s.ty - s.my) * k * .6; s.touch += (s.touchTo - s.touch) * k;
    if (s.grow < 1.5) s.grow = Math.min(1.5, s.grow + real / 1.25);
    const want = [near(middle(beats[1])), near(middle(beats[2])), 0, 0]; let moving = false;
    s.lift = s.lift.map((v, i) => { const n = v + (want[i] - v) * k; moving ||= Math.abs(n - want[i]) > .004; return n; });

    const W = canvas.clientWidth, H = canvas.clientHeight, P = poses(), i = Math.min(layouts.length - 2, Math.floor(s.f)), t = s.f - i, e = ease(t, .04, .96), m = (a, b) => Array.isArray(a) ? a.map((v, n) => mix(v, b[n], e)) : mix(a, b, e);
    const eye = m(P[i][0], P[i + 1][0]); eye[0] += s.mx * -13; eye[1] += s.my * -8;
    const away = Math.max(0, -reach.getBoundingClientRect().top / innerHeight) * 2; // The map leaves together with its section.
    const lifted = small ? Math.min(scrollY / innerHeight * 2, .62) * (1 - ease(s.f, 0, 1)) : 0; // On a phone the letter moves up with the text instead of passing under it.
    const pixels = Math.min(devicePixelRatio || 1, s.max), cw = Math.round(W * pixels), ch = Math.round(H * pixels);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    gl.viewport(0, 0, cw, ch);
    camera(eye, m(P[i][1], P[i + 1][1]), m(P[i][2], P[i + 1][2]), W / H, m(P[i][3], P[i + 1][3]), m(P[i][4], P[i + 1][4]) + away + lifted);
    usePair(i);
    const g = ground(s.mx, -s.my); if (g) { s.gx = g[0]; s.gy = g[1]; }
    gl.uniformMatrix4fv(u.VP, false, K.M); gl.uniform1f(u.t, t); gl.uniform1f(u.grow, s.grow); gl.uniform4f(u.touch, s.gx, s.gy, s.touch * (s.f < .5 ? 8 : 4.5), 95); gl.uniform4f(u.lift, ...s.lift);
    if (s.wave) { s.wave.t += real; const q = s.wave.t / 1.6; if (q >= 1) s.wave = null; else gl.uniform4f(u.wave, s.wave.u, s.wave.v, q * 120, 7 * (1 - q) * Math.min(1, q * 8)); }
    if (!s.wave) gl.uniform4f(u.wave, 0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.uniform1f(u.shadow, 0); gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, N);
    // Shadow on the ground, each pixel darkened once. It also falls on the headline.
    gl.uniform1f(u.shadow, 1); gl.enable(gl.BLEND); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false);
    gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, N);
    gl.depthMask(true); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND);

    notes.forEach((n, j) => {
      const b = small && beats[j].getBoundingClientRect(); if (b && (b.bottom < 0 || b.top > innerHeight)) return; // Text off the screen is not measured.
      n.style.opacity = small ? ease(n.getBoundingClientRect().top / innerHeight, .43, .53) : 1;
    });
    const top = copy.getBoundingClientRect().top / innerHeight, shown = !small || copy.contains(document.activeElement) ? 1 : ease(top, .3, .44);
    copy.style.opacity = shown; copy.style.visibility = shown ? '' : 'hidden';
    link(small); label(on && s.f > 2.9);
    const busy = moving || s.wave || s.grow < 1.5 || Math.abs(to - s.f) > .0006 || Math.abs(s.tx - s.mx) + Math.abs(s.ty - s.my) > .003 || Math.abs(s.touchTo - s.touch) > .01;
    last = busy ? now : 0; if (busy) wake();
  }
  const words = document.createRange();
  // A line from the sentence to the part of the page it talks about.
  function link(small) {
    const n = s.lift[0] > s.lift[1] ? 0 : 1, a = small || Math.abs(s.f - 1) > .06 ? 0 : ease(s.lift[n], .45, .9);
    thread.style.opacity = a; if (!a) return;
    words.selectNodeContents($('h3', beats[n + 1])); const r = words.getBoundingClientRect(), [x, y] = project(...(n ? [56, 11, -24] : [56, 9, 18])), x0 = r.right + 18, y0 = r.top + r.height / 2;
    thread.style.transform = `translate(${x0}px,${y0}px) rotate(${Math.atan2(y - y0, x - x0)}rad) scaleX(${Math.max(0, Math.hypot(x - x0, y - y0)) * a / 100})`;
  }
  function label(on) {
    reach.classList.toggle('pinned', on); if (!on) return;
    const top = reach.getBoundingClientRect().top, k = 122 / MAP.w;
    pins.forEach((p, i) => { const [, a, b] = MAP.miejsca[i], X = (a - MAP.w / 2) * k, Z = (MAP.h / 2 - b) * k, [x, y] = project(-X, 9, Z); p.style.transform = `translate(${x.toFixed(1)}px,${(y - top).toFixed(1)}px)`; });
  }

  addEventListener('scroll', wake, {passive: true}); addEventListener('resize', wake); document.addEventListener('visibilitychange', () => { last = 0; wake(); }); calm.addEventListener('change', wake);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm.matches) return; s.tx = e.clientX / innerWidth * 2 - 1; s.ty = e.clientY / innerHeight * 2 - 1; s.touchTo = 1; if (s.shown) wake(); }, {passive: true});
  root.addEventListener('pointerleave', () => { s.touchTo = 0; if (s.shown) wake(); });
  for (const el of [hero, reach]) el.addEventListener('click', e => {
    if (calm.matches || e.target.closest('a,button')) return; const g = ground(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (g) { s.wave = {u: g[0], v: g[1], t: 0}; wake(); }
  });
  canvas.addEventListener('webglcontextlost', () => root.classList.add('no-gl'));
  let all; const rest = () => all ??= prepare(4).then(wake);
  if (goal() > 0) await rest(); else { addEventListener('scroll', rest, {once: true, passive: true}); setTimeout(rest, 2000); }
  root.classList.remove('no-gl'); wake();
  return true;
};
