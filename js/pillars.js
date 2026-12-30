/* FormaWWW blocks: one set of pillars that can take any shape. Plain WebGL2, no library, no network calls, no storage.
   A small map of heights and colours, drawn from above in every frame, gives soft shadows, darker corners,
   reflections in the floor and light bounced from it. Frames are drawn only when a scene asks for them. */
window.FormaPillars = (() => {
  'use strict';
  const LIME = [208, 243, 124], limit = (x, a, b) => Math.min(b, Math.max(a, x));
  const fold = (u, v) => Math.sin(u * .06 - v * .075 + 1.2) * 2.4 + Math.sin(v * .1 + u * .02) * .9; // Gentle wave over the whole shape.
  const curb = (d, r) => { const q = limit(r - d, 0, r); return (r - Math.sqrt(r * r - q * q)) * .8; }; // Rounded edge.
  const fill = (o, count) => { const n = o.length; for (let i = 0; o.length < count; i++) o.push({...o[i * 7 % n], h: .01}); return o.slice(0, count); }; // Spare blocks hide under the shape.

  // The letter F: three bars of different height.
  const BARS = [[0, 78, 77, 100, 17, 1, 1, 1, 1], [0, 25, 0, 77, 13.5, 1, 1, 1, 0], [25, 62, 38, 61, 10.5, 0, 1, 1, 1]];
  const bar = (u, v) => BARS.find(b => u >= b[0] && u < b[1] && v >= b[2] && v < b[3]);
  const rise = (u, v, b) => b[4] + fold(u, v) - curb(Math.min(b[5] ? u - b[0] : 99, b[6] ? b[1] - u : 99, b[7] ? v - b[2] : 99, b[8] ? b[3] - v : 99), 4);
  function letter(count) {
    const grid = r => { const o = []; for (let v = 100 - r / 2; v > 0; v -= r) for (let u = r / 2; u < 78; u += r) { const b = bar(u, v); if (b) o.push([u, v, b]); } return o; };
    let r = Math.sqrt(4570 / count) * .996, g = grid(r); // 4570 is the area of the letter.
    while (g.length > count) { r += .003; g = grid(r); }
    const d = .25, slope = (a, b) => limit((a - b) / (2 * d), -1.9, 1.9);
    return {o: fill(g.map(([u, v, b]) => ({u: u - 39, v: v - 50, h: rise(u, v, b), c: LIME, n: [slope(rise(u + d, v, b), rise(u - d, v, b)), slope(rise(u, v + d, b), rise(u, v - d, b))]})), count), step: r * .97};
  }
  // A sign from signs.js. `group` may assign blocks to groups that can be raised separately.
  function sign(name, count, {size = 104, high = 12.5, group = null, colour = LIME} = {}) {
    if (name === 'F') return letter(count);
    const S = window.FORMA_SIGNS, [w, h, code] = S.all[name], on = new Uint8Array(w * h); let i = 0, bit = 0;
    for (const ch of code) { const n = S.abc.indexOf(ch); if (bit) on.fill(1, i, i + n); i += n; bit ^= 1; }
    const k = Math.min(size / Math.max(w, h), 128 / w), H = new Float32Array(w * h), D = new Float32Array(w * h), g = [];
    const full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && on[y * w + x], far = (x, y) => full(x, y) ? D[y * w + x] : 0;
    const pass = (x, y, s) => { const i = y * w + x; if (on[i]) D[i] = Math.min(D[i] || 99, far(x - s, y) + 1, far(x, y - s) + 1, far(x - s, y - s) + 1.41, far(x + s, y - s) + 1.41); }; // Distance from the edge.
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) pass(x, y, 1);
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) pass(x, y, -1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on[y * w + x]) { const u = (x + .5 - w / 2) * k, v = (h / 2 - y - .5) * k; H[y * w + x] = high + fold(u, v) - curb((D[y * w + x] - .5) * k, 4); g.push([x, y, u, v]); }
    const near = (x, y, c) => full(x, y) ? H[y * w + x] : c, slope = z => limit(z / (2 * k), -1.9, 1.9);
    return {o: fill(g.map(([x, y, u, v]) => { const c = H[y * w + x]; return {u, v, h: c, c: colour, g: group ? group(u, v) : 0, n: [slope(near(x + 1, y, c) - near(x - 1, y, c)), slope(near(x, y - 1, c) - near(x, y + 1, c))]}; }), count), step: k * .97};
  }

  const HEAD = steps => `#version 300 es
  precision highp float; precision highp int;
  #define SPAN 96.
  #define TOP 64.
  #define STEPS ${steps}
  float ez(float x){ x=clamp(x,0.,1.); return x*x*x*(x*(x*6.-15.)+10.); }`;
  const PLACE = `
  in vec4 pa, pb; in vec4 ca, cb; in vec4 na, nb; in float rnd;
  uniform float t, grow; uniform vec2 size; uniform vec4 touch, wave; uniform float lift[8];
  struct Block { vec2 p; float w, h, fly, a; vec3 c; vec2 g; float hot; };
  Block place(){
    Block b; b.a = ez(t*1.6 - rnd*.3 - .3*clamp((pa.x+64.)/128.,0.,1.));
    b.p = mix(pa.xy,pb.xy,b.a); b.w = mix(size.x,size.y,b.a);
    float e = mix(lift[int(pa.w+.5)],lift[int(pb.w+.5)],b.a);
    b.h = mix(pa.z,pb.z,b.a) + e*5.;
    b.h *= ez(grow*2. - length(pa.xy-vec2(-39.,-50.))*.0085 - rnd*.12);
    float real = smoothstep(.1,1.,mix(pa.z,pb.z,b.a)); b.w *= real; // A block without height disappears and does not react to the pointer.
    float d = length(b.p-touch.xy), m = real*touch.z*exp(-d*d/touch.w); b.h += m*(.75+.5*rnd);
    float f = length(b.p-wave.xy)-wave.z, r = real*wave.w*exp(-f*f/16.); b.h += r;
    b.fly = sin(3.14159*b.a)*(5.+rnd*24.)*smoothstep(.0,3.,distance(pa.xy,pb.xy)); // Only blocks that change place fly.
    b.c = mix(ca.rgb,cb.rgb,b.a); b.g = mix(na.xy,nb.xy,b.a)*2.; b.hot = e*.05+(m+r)*.012;
    return b;
  }`;
  const MAP_VS = `${HEAD(1)}${PLACE}
  in vec3 side; flat out vec4 v;
  void main(){ Block b = place(); vec2 p = vec2(-b.p.x,b.p.y) + side.xz*b.w*1.04; float y = b.fly*.6+b.h;
    v = vec4(b.c, clamp(y/TOP,0.,1.)); gl_Position = vec4(p/SPAN, .98-1.9*clamp(y/TOP,0.,1.), 1.); }`;
  const MAP_FS = `#version 300 es
  precision highp float; flat in vec4 v; out vec4 o; void main(){ o = v; }`;
  const LIGHT = `
  uniform sampler2D map; uniform vec3 eye, L, floorC; uniform float texel, soft;
  vec4 at(vec2 xz, float r){ return textureLod(map, xz/SPAN*.5+.5, max(0., log2(r/texel))); }
  vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
  float noise(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
  float lamp(vec3 p, float j){ // Light of a large lamp: the farther the obstacle, the wider the half-shadow.
    float s = 1., d = .5 + j*.7;
    for (int i=0;i<STEPS;i++){
      vec3 q = p + L*d; float r = .35 + d*soft; s = min(s, .5+.5*(q.y-at(q.xz,r*1.1).a*TOP)/r);
      d *= 1.32; d += .35; if (q.y > 44. || s < 0.) break;
    }
    s = clamp(s,0.,1.); return s*s*(3.-2.*s);
  }
  float open(vec3 p, vec3 n){ // Less light in corners: compares the point with the mean height around it.
    float o = 0., r = 1.2;
    for (int i=0;i<4;i++){ o += clamp((at(p.xz+n.xz*r*.8, r*1.4).a*TOP-p.y)/r, 0., 1.)*.25; r *= 2.3; }
    return 1.-min(o,1.);
  }
  vec3 film(vec3 c){ c = mix(c, .74+.26*(1.-exp((.74-c)/.26)), step(.74,c)); return pow(max(c,0.), vec3(.4545)); }`;
  const VS = `${HEAD(1)}${PLACE}
  in vec3 side, dir; uniform mat4 VP; uniform vec4 texA, texB;
  out vec3 vP, vN, vC; out vec4 vT; flat out vec2 vM;
  void main(){
    Block b = place(); float cut = b.w*.1; vec2 o = side.xz*(b.w - (side.y>1.5?2.*cut:0.));
    float y = side.y<.5 ? 0. : max(b.h - (side.y<1.5?cut:0.),.01) + dot(b.g*.75, vec2(-o.x,o.y));
    vP = vec3(-b.p.x+o.x, b.fly*step(.001,b.a)*step(b.a,.999)+y, b.p.y+o.y);
    vN = dir; if (dir.y>.5) vN = normalize(vec3(b.g.x*dir.y,1.,-b.g.y*dir.y)+vec3(dir.x,0.,dir.z));
    vC = b.c*(1.+b.hot);
    vT = vec4((pa.xy+vec2(-o.x,o.y))*texA.xy+.5, (pb.xy+vec2(-o.x,o.y))*texB.xy+.5);
    vM = vec2(texA.z*(1.-b.a), texB.z*b.a)*(dir.y>.5?1.:0.);
    gl_Position = VP*vec4(vP,1.);
  }`;
  const FS = steps => `${HEAD(steps)}${LIGHT}
  in vec3 vP, vN, vC; in vec4 vT; flat in vec2 vM; uniform sampler2D page, page2; out vec4 color;
  vec3 room(vec3 r){ // What a lacquered surface sees: a dark studio, a large lamp above and a narrow one at the side.
    vec3 c = mix(floorC*.5, vec3(.04,.06,.2), smoothstep(-.1,.3,r.y));
    vec2 q = abs(r.xz/max(r.y,.06) - vec2(0.,1.5))/vec2(1.9,.42);
    c += vec3(8.,7.9,7.6)*smoothstep(1.45,.55,max(q.x,q.y))*step(.06,r.y);
    c += vec3(1.5,1.7,2.)*smoothstep(.2,.0,abs(r.x+.8))*smoothstep(-.05,.2,r.y)*smoothstep(.8,.4,r.y);
    return c;
  }
  void main(){
    vec3 N = normalize(vN), V = normalize(eye-vP), B = lin(vC); float matt = max(vM.x,vM.y);
    if (vM.x>0.) B = mix(B, lin(texture(page,vT.xy).rgb), vM.x);
    if (vM.y>0.) B = mix(B, lin(texture(page2,vT.zw).rgb), vM.y);
    float j = noise(gl_FragCoord.xy), ao = open(vP+N*.05,N), nl = clamp((dot(N,L)+.1)/1.1,0.,1.), s = nl>0. ? lamp(vP+N*.4,j) : 0.;
    float wall = 1.-abs(N.y), up = vP.y-at(vP.xz+N.xz*2.5,2.5).a*TOP;
    vec4 around = at(vP.xz+N.xz*4.,6.); vec3 near = mix(floorC, lin(around.rgb), clamp(around.a*TOP/5.,0.,1.));
    vec3 c = B*vec3(1.035,.995,.925)*nl*s; // A slightly warmer lamp.
    c += pow(B,vec3(1.4))*vec3(.29,.34,.28)*ao*mix(1., mix(.32,1.,smoothstep(-1.,11.,up)), wall);
    c += near*mix(B,vec3(.5),.35)*.9*wall*exp(-max(up,0.)*.2)*smoothstep(-1.5,1.5,up); // Light from the floor.
    vec3 R = reflect(-V,N); float F = .055+.945*pow(1.-clamp(dot(N,V),0.,1.),5.);
    c += room(R)*F*mix(ao,1.,.2)*mix(.3,1.,s)*(1.-matt*.72);
    c += vec3(.2,.3,1.)*pow(1.-clamp(dot(N,V),0.,1.),3.)*.17*ao*(1.-matt); // A cool rim of light separates the shape from the blue studio.
    color = vec4(film(c)+(j-.5)/255., 1.);
  }`;
  // The floor only adds shadow, reflections and coloured light to the page behind the canvas.
  const FLOOR_VS = `${HEAD(1)}
  in vec3 side; uniform mat4 VP; out vec3 vP; void main(){ vP = vec3(side.x,0.,side.z)*SPAN*1.6; gl_Position = VP*vec4(vP,1.); }`;
  const FLOOR_FS = steps => `${HEAD(steps + 4)}${LIGHT}
  in vec3 vP; out vec4 color;
  void main(){
    float far = length(vP.xz)/SPAN; if (far>1.55) discard;
    float j = noise(gl_FragCoord.xy), fade = smoothstep(1.5,.9,far);
    float s = 1.-(1.-lamp(vP,j))*fade, ao = 1.-(1.-open(vP,vec3(0.,1.,0.)))*fade;
    vec3 V = normalize(eye-vP), R = vec3(-V.x,V.y,-V.z), mirror = vec3(0.); float d = .3+j*.4;
    for (int i=0;i<STEPS;i++){ vec3 q = vP+R*d; vec4 m = at(q.xz,.3+d*.06); if (q.y<m.a*TOP){ mirror = lin(m.rgb)*mix(.3,.62,smoothstep(0.,14.,q.y))*exp(-q.y*.1); break; } d = d*1.2+.42; }
    vec4 b = at(vP.xz,12.); vec3 glow = lin(b.rgb)*clamp(b.a*TOP/8.,0.,1.);
    float keep = (1.-.8*(1.-s))*(1.-.62*(1.-ao));
    vec3 lit = floorC*keep + (mirror*(.2+pow(1.-V.y,4.)) + glow*.13*s)*fade;
    float a = 1.-pow(keep,.4545); color = vec4(max(film(lit)-film(floorC)*(1.-a)+(j-.5)/255.*fade, 0.), a);
  }`;

  const unit = a => { const d = Math.hypot(...a); return a.map(x => x / d); };
  const L = unit([.62, .74, .22]), FLOOR = [.026, .056, .64], pause = () => new Promise(r => setTimeout(r)); // Pauses split preparation into short tasks.

  // Without a graphics card the first 3D context takes long enough to freeze the page, so it is tried in a worker first.
  const here = document.currentScript?.src; let able;
  const capable = () => able ??= new Promise(ok => {
    try { const w = new Worker(new URL('gl-test.js', here)), end = x => { w.terminate(); ok(x); }; w.onmessage = e => end(e.data); w.onerror = () => end(true); setTimeout(end, 1500, true); }
    catch { ok(true); } // Opened from the disk or no workers.
  });

  async function create(canvas, {count, light = false, context = {}}) {
    if (!await capable()) return null;
    // A software renderer would make the page sluggish: such devices keep the still picture.
    const gl = canvas.getContext('webgl2', {alpha: true, antialias: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true, ...context});
    if (!gl) return null;
    await pause();
    const NAMES = ['side', 'dir', 'pa', 'pb', 'ca', 'cb', 'na', 'nb', 'rnd'], parallel = gl.getExtension('KHR_parallel_shader_compile'); // Lets the driver compile without blocking the page.
    const program = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } NAMES.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return p; };
    const P = {map: program(MAP_VS, MAP_FS), main: program(VS, FS(light ? 8 : 12)), floor: program(FLOOR_VS, FLOOR_FS(light ? 7 : 12))}, U = {};
    for (const [name, p] of Object.entries(P)) {
      if (parallel) while (!gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)) { if (gl.isContextLost()) return null; await new Promise(r => setTimeout(r, 16)); }
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      U[name] = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; U[name][a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
    }
    await pause();
    const store = (data, target = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
    const side = [], dir = [], index = [], quad = (n, ...c) => { const q = side.length / 3; for (const p of c) { side.push(...p); dir.push(...n); } index.push(q, q + 1, q + 2, q, q + 2, q + 3); };
    quad([0, 1, 0], [-.5, 2, -.5], [.5, 2, -.5], [.5, 2, .5], [-.5, 2, .5]); // Top, then a chamfer and a wall on each side. The camera never sees the bottom.
    for (const [x, z] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const a = [(x - z) / 2, (z + x) / 2], b = [(x + z) / 2, (z - x) / 2];
      quad([x, 1, z], [a[0], 2, a[1]], [b[0], 2, b[1]], [b[0], 1, b[1]], [a[0], 1, a[1]]); quad([x, 0, z], [a[0], 1, a[1]], [b[0], 1, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]]); }
    const vao = gl.createVertexArray(), plane = gl.createVertexArray();
    const attr = (l, buffer, n, type = gl.FLOAT, norm = false, divisor = 1) => { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, type, norm, 0, 0); gl.vertexAttribDivisor(l, divisor); };
    let seed = 7; const random = Float32Array.from({length: count}, () => (seed = seed * 16807 % 2147483647) / 2147483647);
    gl.bindVertexArray(vao); attr(0, store(new Float32Array(side)), 3, gl.FLOAT, false, 0); attr(1, store(new Float32Array(dir)), 3, gl.FLOAT, false, 0); attr(8, store(random), 1); store(new Uint16Array(index), gl.ELEMENT_ARRAY_BUFFER);
    gl.bindVertexArray(plane); attr(0, store(new Float32Array([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1])), 3, gl.FLOAT, false, 0); gl.bindVertexArray(null);

    const E = light ? 192 : 256, texture = (min, setup) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); setup(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
    const above = texture(gl.LINEAR_MIPMAP_LINEAR, () => gl.texStorage2D(gl.TEXTURE_2D, 8, gl.RGBA8, E, E)), depth = gl.createRenderbuffer(), target = gl.createFramebuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, E, E); gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, above, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const white = texture(gl.LINEAR, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])));
    // A picture laid over the tops of the blocks.
    const picture = image => texture(gl.LINEAR_MIPMAP_LINEAR, () => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
      const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); });

    // Blocks are sorted into strips, so they travel in order instead of crossing at random.
    const layout = ({o, step, page = null}) => {
      const box = [99, 99, -99, -99, 0]; for (const b of o) if (b.h > .1) { box[0] = Math.min(box[0], b.u); box[1] = Math.min(box[1], b.v); box[2] = Math.max(box[2], b.u); box[3] = Math.max(box[3], b.v); box[4] = Math.max(box[4], b.h); }
      const m = Math.round(Math.sqrt(count)), s = [...o].sort((p, q) => q.v - p.v), pos = new Float32Array(count * 4), col = new Uint8Array(count * 4), nor = new Int8Array(count * 4); let j = 0;
      for (let i = 0; i < count; i += m) for (const b of s.slice(i, i + m).sort((p, q) => p.u - q.u)) {
        pos[j] = b.u; pos[j + 1] = b.v; pos[j + 2] = b.h; pos[j + 3] = b.g || 0; for (let k = 0; k < 3; k++) col[j + k] = limit(Math.round(b.c[k]), 0, 255);
        if (b.n) { nor[j] = limit(b.n[0] * 63.5, -127, 127); nor[j + 1] = limit(b.n[1] * 63.5, -127, 127); } j += 4;
      }
      return {p: store(pos), c: store(col), n: store(nor), step, page, box, pos, col, nor};
    };
    const drop = l => { for (const k of ['p', 'c', 'n']) gl.deleteBuffer(l[k]); };
    let A, B;
    const pair = (a, b) => { if (a === A && b === B) return; A = a; B = b; gl.bindVertexArray(vao); [a, b].forEach((l, i) => { attr(2 + i, l.p, 4); attr(4 + i, l.c, 4, gl.UNSIGNED_BYTE, true); attr(6 + i, l.n, 4, gl.BYTE, true); }); gl.bindVertexArray(null); };
    // The state in the middle of a change becomes a new starting layout.
    const freeze = t => { const e = x => { x = limit(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); }, mix = (a, b, k) => a + (b - a) * k, pos = A.pos.slice(), col = A.col.slice(), nor = A.nor.slice();
      for (let i = 0; i < count; i++) { const j = i * 4, k = e(t * 1.6 - random[i] * .3 - .3 * limit((A.pos[j] + 64) / 128, 0, 1)); for (let q = 0; q < 4; q++) { if (q < 3) pos[j + q] = mix(A.pos[j + q], B.pos[j + q], k); col[j + q] = mix(A.col[j + q], B.col[j + q], k); nor[j + q] = mix(A.nor[j + q], B.nor[j + q], k); } pos[j + 3] = B.pos[j + 3]; }
      return {p: store(pos), c: store(col), n: store(nor), step: mix(A.step, B.step, e(t)), page: null, box: B.box, pos, col, nor}; };

    const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let K = null;
    const camera = (eye, to, f, aspect, dx = 0, dy = 0) => {
      const z = unit(sub(eye, to)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), n = 4, d = 900, a1 = (d + n) / (n - d), b1 = 2 * d * n / (n - d);
      const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1], M = new Float32Array(16);
      for (let c = 0; c < 4; c++) { const [a, b, e, w] = V.slice(c * 4, c * 4 + 4); M.set([a * f / aspect - e * dx, b * f - e * dy, e * a1 + w * b1, -e], c * 4); }
      K = {M, x, y, z, eye, f, aspect, dx, dy};
    };
    // Focal length and shift that place the whole shape in a rectangle of the canvas (parts of its width and height, from the top left corner).
    const fit = (eye, to, l, [x0, y0, x1, y1], aspect) => {
      const z = unit(sub(eye, to)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), b = [9, 9, -9, -9], [u0, v0, u1, v1, h] = l.box;
      for (const u of [u0, u1]) for (const v of [v0, v1]) for (const r of [0, h]) { const p = sub([-u, r, v], eye), w = -dot(z, p), X = dot(x, p) / w, Y = dot(y, p) / w; b[0] = Math.min(b[0], X); b[1] = Math.min(b[1], Y); b[2] = Math.max(b[2], X); b[3] = Math.max(b[3], Y); }
      const f = Math.min((x1 - x0) * 2 * aspect / (b[2] - b[0]), (y1 - y0) * 2 / (b[3] - b[1]));
      return [f, x0 + x1 - 1 - f / aspect * (b[0] + b[2]) / 2, 1 - y0 - y1 - f * (b[1] + b[3]) / 2];
    };
    const project = (X, Y, Z) => { const m = K.M, w = m[3] * X + m[7] * Y + m[11] * Z + m[15]; return [((m[0] * X + m[4] * Y + m[8] * Z + m[12]) / w * .5 + .5) * canvas.clientWidth, (.5 - (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / w * .5) * canvas.clientHeight]; };
    // Point of the layout under the pointer; nx and ny from -1 to 1.
    const ground = (nx, ny) => { if (!K) return null; const a = (nx - K.dx) * K.aspect / K.f, b = (ny - K.dy) / K.f, d = [0, 1, 2].map(i => K.x[i] * a + K.y[i] * b - K.z[i]); if (d[1] > -.05) return null; const t = (8 - K.eye[1]) / d[1]; return [-(K.eye[0] + d[0] * t), K.eye[2] + d[2] * t]; };

    const none = [0, 0, 0, 0], still = new Float32Array(8);
    function draw({t = 0, grow = 1.5, touch = [0, 0, 0, 95], wave = none, lift = still, width, height}) {
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const use = name => { const u = U[name]; gl.useProgram(P[name]);
        if (name !== 'floor') { gl.uniform1f(u.t, t); gl.uniform1f(u.grow, grow); gl.uniform2f(u.size, A.step, B.step); gl.uniform4fv(u.touch, touch); gl.uniform4fv(u.wave, wave); gl.uniform1fv(u.lift, lift); }
        if (name !== 'map') { gl.uniform1i(u.map, 0); gl.uniform3fv(u.eye, K.eye); gl.uniform3fv(u.L, L); gl.uniform3fv(u.floorC, FLOOR); gl.uniform1f(u.texel, 192 / E); gl.uniform1f(u.soft, .24); gl.uniformMatrix4fv(u.VP, false, K.M); } return u; };
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, E, E); gl.clearColor(...FLOOR.map(x => x ** .4545), 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); use('map'); gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, count);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, above); gl.generateMipmap(gl.TEXTURE_2D);
      gl.viewport(0, 0, width, height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const u = use('main'); gl.uniform1i(u.page, 1); gl.uniform1i(u.page2, 2); [A, B].forEach((l, i) => { gl.uniform4fv(i ? u.texB : u.texA, l.page ? l.page.map : none); gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, l.page?.texture || white); }); gl.activeTexture(gl.TEXTURE0);
      gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, count); gl.disable(gl.CULL_FACE);
      use('floor'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(plane); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
    }
    return {count, layout, drop, pair, freeze, camera, fit, project, ground, draw, picture, ready: () => !!A};
  }

  // Shared by every scene: frame loop, pointer, growth and picture quality. `update` sets the camera and the layouts,
  // then returns true while something still moves, false when it rests and null when the scene is off the screen.
  async function stage(canvas, {update, area = canvas.parentElement, bump = 8, ratio = 1.5, ...options}) {
    const engine = await create(canvas, options); if (!engine) return null;
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), s = {t: 0, grow: calm.matches ? 1.5 : 0, speed: 1.25, mx: 0, my: 0, tx: 0, ty: 0, touch: 0, touchTo: 0, gx: 0, gy: 0, wave: null, lift: new Float32Array(8), want: new Float32Array(8), max: ratio, slow: 0, count: 0, calm, engine};
    let frame = 0, last = 0;
    const wake = () => { if (!frame && !document.hidden && engine.ready()) frame = requestAnimationFrame(tick); };
    function tick(now) {
      frame = 0; const real = last ? Math.min(.25, (now - last) / 1000) : .016, dt = Math.min(.05, real), k = calm.matches ? 1 : 1 - Math.exp(-dt * 8);
      if (last && s.max > .75) { s.slow += real > .026; if (++s.count === 40) { if (s.slow > 16) s.max = s.max > 1 ? 1 : .75; s.count = s.slow = 0; } } // Slower devices get fewer pixels instead of fewer frames.
      s.mx += (s.tx - s.mx) * k * .6; s.my += (s.ty - s.my) * k * .6; s.touch += (s.touchTo - s.touch) * k;
      const state = update(s, k, real); if (state === null) { last = 0; return; }
      let busy = state || s.grow < 1.5; if (s.grow < 1.5) s.grow = Math.min(1.5, s.grow + real / s.speed);
      for (let i = 0; i < 8; i++) { const d = s.want[i] - s.lift[i]; s.lift[i] += d * k; busy ||= Math.abs(d) > .004; }
      const g = engine.ground(s.mx, -s.my); if (g) { s.gx = g[0]; s.gy = g[1]; }
      let wave; if (s.wave) { s.wave.t += real; const q = s.wave.t / 1.6; if (q >= 1) s.wave = null; else wave = [s.wave.u, s.wave.v, q * 120, 7 * (1 - q) * Math.min(1, q * 8)]; }
      const d = Math.min(devicePixelRatio || 1, s.max);
      engine.draw({t: s.t, grow: s.grow, touch: [s.gx, s.gy, s.touch * bump, 95], wave, lift: s.lift, width: Math.max(1, Math.round(canvas.clientWidth * d)), height: Math.max(1, Math.round(canvas.clientHeight * d))});
      busy ||= !!s.wave || Math.abs(s.tx - s.mx) + Math.abs(s.ty - s.my) > .003 || Math.abs(s.touchTo - s.touch) > .01;
      last = busy ? now : 0; if (busy) wake();
    }
    const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm.matches) return; [s.tx, s.ty] = at(e).map(x => limit(x, -1.2, 1.2)); s.touchTo = 1; wake(); }, {passive: true});
    document.documentElement.addEventListener('pointerleave', () => { s.touchTo = 0; wake(); });
    area?.addEventListener('click', e => { if (calm.matches || e.target.closest('a,button,input,label,select,textarea')) return; const [x, y] = at(e), g = engine.ground(x, -y); if (g) { s.wave = {u: g[0], v: g[1], t: 0}; wake(); } });
    addEventListener('scroll', wake, {passive: true}); addEventListener('resize', wake); document.addEventListener('visibilitychange', () => { last = 0; wake(); }); calm.addEventListener('change', () => { s.grow = 1.5; wake(); });
    new ResizeObserver(wake).observe(canvas);
    canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.add('no-gl'));
    return {...engine, s, wake};
  }
  return {create, stage, letter, sign, fill, curb, fold, limit, LIME};
})();
