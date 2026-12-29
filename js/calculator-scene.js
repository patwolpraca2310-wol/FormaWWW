/* The model next to the calculator: a website built from the answers. No network calls, no storage.
   FormaModel(canvas, options) resolves to {show, focus, finish} or null when the browser cannot draw it. */
'use strict';
window.FormaModel = async (canvas, {room, tag, turn, small, tall}) => {
  const P = window.FormaPillars, F = window.FormaShapes, EYE = [-58, 112, -92], DONE = [-14, 122, -86], ONTO = [0, 0, 0], ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  let stage, a, b, spots = {}, pace = 1, move = 1, cam = null, yaw = 0, want = 0, hold = null, shown = 0, spot = null, queue = null, hand = false, done = false;
  const update = (s, k, real) => {
    const r = canvas.getBoundingClientRect(), W = r.width, H = r.height; if (r.bottom < 0 || r.top > innerHeight) return null;
    if (move < 1) { move = s.calm.matches ? 1 : Math.min(1, move + real / pace); s.t = ease(move); }
    yaw += (want - yaw) * k; const q = yaw + s.mx * .07, c = Math.cos(q), n = Math.sin(q);
    const [ex, ey, ez] = done ? EYE.map((x, i) => x + (DONE[i] - x) * s.t) : EYE, eye = [ex * c + ez * n, ey - s.my * 9, ez * c - ex * n]; // The final sign is seen more from above, so that it reads as a tick.
    const R = room(W, H), m = s.t * s.t * (3 - 2 * s.t), old = stage.fit(eye, ONTO, a, R, W / H), goal = stage.fit(eye, ONTO, b, R, W / H).map((x, i) => old[i] + (x - old[i]) * m), rate = cam && !s.calm.matches ? 1 - Math.exp(-real * 4.2) : 1; cam = cam ? cam.map((x, i) => x + (goal[i] - x) * rate) : goal;
    stage.camera(eye, ONTO, cam[0], W / H, cam[1], cam[2]);
    if (spot) { const [x, y] = stage.project(-spot[0], spot[2], spot[1]); tag.style.translate = Math.max(8, Math.min(W - tag.offsetWidth - 8, x - tag.offsetWidth / 2)) + 'px ' + Math.max(76, y - tag.offsetHeight - 14) + 'px'; }
    return move < 1 || Math.abs(want - yaw) > .002 || cam.some((x, i) => Math.abs(goal[i] - x) > .0015 * (i ? 1 : Math.abs(x)));
  };
  stage = await P.stage(canvas, {update, area: turn, count: window.FORMA_SIGNS.n, light: small, ratio: small ? 2 : 1.5, bump: 5});
  if (!stage) return null;
  // The state in the middle of a change is where the next change begins, so quick answers never make the model jump.
  const change = (shape, time) => { const from = move < 1 ? stage.freeze(stage.s.t) : b, next = stage.layout(shape); stage.pair(from, next); for (const l of [a, b]) if (l && l !== from) stage.drop(l); a = from; b = next; move = stage.s.t = 0; pace = time; if (stage.s.calm.matches) move = stage.s.t = 1; stage.wake(); };
  const plan = s => { const x = F.plan({count: stage.count, s, tall}); spots = x.spots; return x; };
  const first = stage.layout(P.sign('zl', stage.count)); stage.pair(first, first); b = a = first; stage.s.speed = .9; stage.wake();
  const start = setTimeout(() => { if (queue) { change(plan(queue), 1.7); queue = null; } }, stage.s.calm.matches ? 0 : 1250);
  // A drag turns the model. Vertical gestures still scroll the page.
  let from = null;
  turn.addEventListener('pointerdown', e => { if (e.button) return; from = [e.clientX, want]; turn.setPointerCapture(e.pointerId); turn.classList.add('held'); });
  turn.addEventListener('pointermove', e => { if (!from) return; want = Math.max(-1.05, Math.min(1.05, from[1] + (e.clientX - from[0]) / 260)); hand = true; stage.wake(); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) turn.addEventListener(type, () => { from = null; turn.classList.remove('held'); });
  turn.addEventListener('dblclick', () => { want = 0; stage.wake(); });
  return {
    // key: the answer that has changed; text: what the small label says.
    show(s, key, text) {
      if (!hold && !key) { queue = {...s}; hold = true; return; }
      if (queue) { clearTimeout(start); queue = null; change(plan(s), 1.3); } else change(plan(s), 1.05);
      if (key && text && spots[key]) { spot = spots[key]; tag.textContent = text; tag.classList.add('on'); clearTimeout(shown); shown = setTimeout(() => tag.classList.remove('on'), 2600); }
    },
    // Raises the part of the model that the current step is about.
    focus(groups) { clearTimeout(shown); tag.classList.remove('on'); for (let i = 1; i < 8; i++) stage.s.want[i] = groups.includes(i) ? .34 : 0; if (!hand) want = groups.includes(5) ? .16 : groups.includes(7) ? -.14 : 0; stage.wake(); },
    finish() { done = true; clearTimeout(shown); tag.classList.remove('on'); spot = null; want = 0; stage.s.want.fill(0); change(P.sign('gotowe', stage.count), 1.7); },
    wake: stage.wake
  };
};
