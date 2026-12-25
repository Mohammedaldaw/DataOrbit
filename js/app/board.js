/* Board lessons: the whole lesson is one black board. The same things move from place to place while the voice explains them.
   Drawn with Motion Canvas (js/vendor/motion-canvas.min.js), live in the page.

   A lesson uses it with view: 'board', a DE_BOARDS entry (js/lessons/board/*.js) and its word times (audio/boards.js).
   Every value is worked out from one clock, so pause, jump and replay always give the same picture.

   new DEBoard(box, { step, rest, end, state })   the player: load, play, run, clip, hold, resume, show, seek
   DEBoard.audit(lesson) -> [problem, ...]         builds a lesson for a computer and a phone and looks for mistakes */
(function () {
'use strict';
const { makeScene2D, Node, createSignal, Vector2, Logger, PlaybackManager, PlaybackStatus, SharedWebGLContext, easeInOutCubic, easeOutCubic, easeOutBack, clamp } = window.MotionCanvas;

// Line drawings in a square from -50 to 50. fill: the closed shape that is painted black behind its lines and glows when it is highlighted.
const i = (...p) => p.map((d, n) => ({d: new Path2D(d.replace(/^!/, '')), fill: d[0] === '!' || false}));
const ICONS = {
  person: i('!M-40 46V34C-40 10-24 2 0 2S40 10 40 34V46Z', '!M22-26A22 22 0 1 1-22-26A22 22 0 1 1 22-26Z'),
  phone: i('!M-18-48H18Q26-48 26-40V40Q26 48 18 48H-18Q-26 48-26 40V-40Q-26-48-18-48Z', 'M-7 37H7'),
  card: i('!M-42-30H42Q48-30 48-24V24Q48 30 42 30H-42Q-48 30-48 24V-24Q-48-30-42-30Z', 'M-48-12H48', 'M-34 14H-12'),
  pin: i('!M0 48C-18 20-34 6-34-14A34 34 0 0 1 34-14C34 6 18 20 0 48Z', 'M12-14A12 12 0 1 1-12-14A12 12 0 1 1 12-14Z'),
  db: i('!M-40-32C-40-52 40-52 40-32V32C40 52-40 52-40 32Z', 'M-40-32C-40-14 40-14 40-32', 'M-40 0C-40 18 40 18 40 0'),
  server: i('!M-42-44H42V-4H-42Z', '!M-42 4H42V44H-42Z', 'M-28-24H-16', 'M-28 24H-16', 'M4-24H28', 'M4 24H28'),
  file: i('!M-34-48H14L34-28V48H-34Z', 'M14-48V-28H34', 'M-18-6H18', 'M-18 12H18', 'M-18 30H6'),
  torn: i('!M-34-48H14L34-28V2L22-8L10 4L-2-8L-14 4L-24-8L-34 2Z', 'M14-48V-28H34'),
  folder: i('!M-46-34H-14L-4-20H46V38H-46Z', 'M-46-6H46'),
  photo: i('!M-46-36H46V36H-46Z', 'M-46 22L-16-6L6 16L22 2L46 24', 'M28-16A8 8 0 1 1 12-16A8 8 0 1 1 28-16Z'),
  chat: i('!M-44-38H44V20H-6L-26 42V20H-44Z', 'M-26-18H26', 'M-26 0H10'),
  chart: i('!M-46-40H46V40H-46Z', 'M-24 24V2', 'M0 24V-22', 'M24 24V-8'),
  brain: i('!M-14-34A11 11 0 1 1-36-34A11 11 0 1 1-14-34Z', '!M-14 34A11 11 0 1 1-36 34A11 11 0 1 1-14 34Z', '!M12 0A12 12 0 1 1-12 0A12 12 0 1 1 12 0Z', '!M40-22A11 11 0 1 1 18-22A11 11 0 1 1 40-22Z', '!M40 26A11 11 0 1 1 18 26A11 11 0 1 1 40 26Z', 'M-17-26L-8-9', 'M-17 26L-8 9', 'M11-6L20-14', 'M10 7L20 18'),
  clock: i('!M44 0A44 44 0 1 1-44 0A44 44 0 1 1 44 0Z', 'M0-26V0L18 12'),
  bolt: i('!M10-48L-28 8H-4L-10 48L28-10H4Z'),
  bell: i('!M-34 26C-24 14-28-2-24-16C-18-38 18-38 24-16C28-2 24 14 34 26Z', 'M-10 38C-6 46 6 46 10 38', 'M0-34V-44'),
  lock: i('!M-32-6H32V44H-32Z', 'M-20-6V-22C-20-48 20-48 20-22V-6', 'M0 14V26'),
  book: i('!M0-30C-14-42-34-42-46-36V34C-34 28-14 28 0 40C14 28 34 28 46 34V-36C34-42 14-42 0-30Z', 'M0-30V40'),
  list: i('!M-36-46H36V46H-36Z', 'M-22-24H-14', 'M-4-24H22', 'M-22 0H-14', 'M-4 0H22', 'M-22 24H-14', 'M-4 24H22'),
  code: i('!M-46-38H46V38H-46Z', 'M-26-16L-10 0L-26 16', 'M0 18H22'),
  tick: i('M-28 2L-8 24L30-22'), cross: i('M-24-24L24 24', 'M24-24L-24 24'), warn: i('!M0-42L46 38H-46Z', 'M0-12V12', 'M0 25V26'), ask: i('M-20-18C-20-46 22-46 22-18C22 0 0 0 0 18', 'M0 34V35'),
  right: i('M-34 0H34', 'M14-18L34 0L14 18'), left: i('M34 0H-34', 'M-14-18L-34 0L-14 18'),
  finger: i('M0-40V30', 'M-16 14L0 32L16 14'), box: i('!M-40-24L0-44L40-24V24L0 44L-40 24Z', 'M-40-24L0-4L40-24', 'M0-4V44'),
  money: i('!M-46-28H46V28H-46Z', 'M14 0A14 14 0 1 1-14 0A14 14 0 1 1 14 0Z', 'M-34-14V-13', 'M34 14V13'),
};

const loadFonts = () => Promise.all([500, 600, 700].map(w => document.fonts.load(w + ' 20px "JetBrains Mono"')).concat(document.fonts.load('500 20px Inter')));
const BG = '#0a0a0b', INK = '#f2f2f0', GREY = '#a0a0a6', MONO = '"JetBrains Mono",ui-monospace,monospace', SANS = 'Inter,system-ui,sans-serif', ARABIC = '"IBM Plex Sans Arabic","Segoe UI",Tahoma,sans-serif';
class NoEvents { onChanged = {subscribe() {}}; register() { return 0;} set() {}}
const isCalm = () => window.DEMotion.calm();   // fewer movements, when the learner asks for it
const clock = createSignal(0), cl = (x) => clamp(0, 1, x);
// a soft landing: a little too far, back, rest
const soft = (p) => (p >= 1 ? 1 : 1 - Math.exp(-7.5 * p) * (Math.cos(6.5 * p) + 1.15 * Math.sin(6.5 * p)) * (1 - p * p * p));
const prog = (T, t, d) => (T < t ? 0 : d < 0.02 ? 1 : cl((T - t) / d));
const NUM = ['x', 'y', 'w', 'h', 'a', 'hot', 'b', 'sc'];

const now = (o, k, T) => { let v = o.from[k]; for (const s of o.track[k] || []) if (T >= s.t) v += s.by * s.e(prog(T, s.t, s.d)); return v;};
const at = (o) => { const T = clock(), r = {}; for (const k of NUM) r[k] = now(o, k, T); r.a = cl(r.a); r.hot = cl(r.hot); return r;};
const text = (c, s, x, y, f, col, al = 'left', w = 600, fam = MONO) => { c.font = `${w} ${f}px ${fam}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; const L = s.split('\n'), g = f * 1.25; L.forEach((l, i) => c.fillText(l, x, y + (i - (L.length - 1) / 2) * g + f * 0.04));};
const rr = (c, x, y, w, h, r) => { w = Math.max(0, w); h = Math.max(0, h); c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));};
const faded = (c, a, f) => { if (a < 0.004) return; const g = c.globalAlpha; c.globalAlpha = g * Math.min(1, a); f(); c.globalAlpha = g;};
const colour = (list, T, d) => { for (const [t, v] of list) if (T >= t) d = v; return d;};
const born = (o, T) => { let k = 1; for (const s of o.track.a || []) if (s.up && T >= s.t) k = s.d < 0.1 ? 1 : easeInOutCubic(prog(T, s.t, s.d * 1.3)); return k;};
// what a thing says now: the old words shrink away and the new ones pop into their place
const words = (c, o, T, x, y, col, al) => {
  let i = -1; o.say.forEach((z, n) => { if (T >= z[0]) i = n;});
  const get = (n) => { const v = n < 0 ? o.s : o.say[n][1]; return typeof v === 'function' ? v(T) : v;}, one = (s, k, a) => faded(c, a, () => { c.save(); c.translate(x, y); c.scale(k, k); text(c, s, 0, 0, o.f, col, al, o.bold); c.restore();});
  if (i < 0) return one(get(-1), 1, 1); const p = T - o.say[i][0];
  if (typeof o.say[i][1] === 'function' || isCalm()) return one(get(i), 1, 1);
  if (p < 0.24) one(get(i - 1), 1 - 0.25 * (p / 0.24), 1 - p / 0.24); if (p > 0.12) one(get(i), 1.3 - 0.3 * easeOutBack(cl((p - 0.12) / 0.42)), cl((p - 0.12) / 0.2));
};
// how much a thing stretches while it flies
const stretch = (o, T) => { let x = 1, y = 1; if (isCalm()) return [1, 1]; for (const k of ['x', 'y']) for (const s of o.track[k] || []) if (s.far) { const p = prog(T, s.t, s.d); if (p > 0 && p < 1) { const v = 0.1 * Math.sin(Math.PI * cl(p / 0.5)) - 0.045 * Math.sin(Math.PI * cl((p - 0.5) / 0.4)); if (k === 'x') { x += v; y -= v * 0.8;} else { y += v * 0.8; x -= v * 0.6;}}} return [x, y];};

class Cell extends Node { // a box with words: its outline draws itself, its highlight sweeps in from the left
  o; constructor(p) { const {o, ...r} = p; super(r); this.o = o;}
                     draw(c) {
    const o = this.o, T = clock(), v = at(o); if (v.a < 0.004) return; const {w, h} = v, R = o.r, hc = colour(o.hue, T, o.hc), k = born(o, T), [sx, sy] = stretch(o, T), L = 2 * (w + h);
    faded(c, v.a, () => { c.save(); c.translate(v.x + w / 2, v.y + h / 2); c.scale(sx * v.sc, sy * v.sc); c.translate(-w / 2, -h / 2);
      faded(c, v.b, () => { rr(c, 0, 0, w, h, R); if (o.solid !== 0) { c.fillStyle = BG; c.fill();} faded(c, o.fill * k, () => { c.fillStyle = o.col; c.fill();});});
      c.save(); rr(c, 0, 0, w, h, R); c.clip(); if (v.hot > 0.004) faded(c, o.kind === 'frame' ? 0.13 : 0.42, () => { c.fillStyle = hc; c.fillRect(0, 0, w * v.hot, h);});
      if (o.kind === 'chip') words(c, o, T, o.al === 'center' ? w / 2 : o.pad, h / 2, o.ink, o.al); c.restore();
      c.lineCap = 'butt'; faded(c, v.b, () => { rr(c, 0, 0, w, h, R); c.strokeStyle = o.col; c.lineWidth = o.lw; c.setLineDash(k < 1 ? [L * k, L] : o.dash || []); c.stroke();});
      if (v.hot > 0.01) { rr(c, 0, 0, w, h, R); c.strokeStyle = hc; c.lineWidth = o.lw + 1; c.setLineDash(v.hot < 0.99 ? [L * v.hot, L] : []); c.stroke();} c.setLineDash([]);
      if (o.kind === 'frame' && (o.s || o.say.length)) faded(c, k, () => words(c, o, T, o.al === 'center' ? w / 2 : 18, o.ty ?? 28, o.tc || o.col, o.al));
      c.restore();});
}
}
class Words extends Node {
  o; constructor(p) { const {o, ...r} = p; super(r); this.o = o;}
                     draw(c) { const o = this.o, T = clock(), v = at(o); if (v.a < 0.004) return; const hc = colour(o.hue, T, o.hc); faded(c, v.a, () => { c.save(); c.translate(v.x - (1 - born(o, T)) * (o.al === 'left' ? 16 : 0), v.y); c.scale(v.sc, v.sc); words(c, o, T, 0, 0, v.hot > 0.5 ? hc : o.col, o.al); c.restore();});}
}
class Icon extends Node { // a line drawing that draws itself, with a name under it
  o; constructor(p) { const {o, ...r} = p; super(r); this.o = o;}
                     draw(c) {
    const o = this.o, T = clock(), v = at(o); if (v.a < 0.004) return; const k = born(o, T), z = v.w / 100, hc = colour(o.hue, T, o.hc), [sx, sy] = stretch(o, T);
    faded(c, v.a, () => { c.save(); c.translate(v.x, v.y); c.scale(v.sc * sx, v.sc * sy); c.save(); c.scale(z, z); const P = ICONS[o.icon]; c.lineJoin = c.lineCap = 'round'; c.lineWidth = o.lw / z; c.setLineDash(k < 1 ? [330 * k, 330] : []);
      for (const p of P) { if (p.fill) { c.fillStyle = BG; c.fill(p.d);} if (v.hot > 0.01 && p.fill) faded(c, 0.4 * v.hot, () => { c.fillStyle = hc; c.fill(p.d);}); c.strokeStyle = v.hot > 0.5 ? hc : o.col; c.stroke(p.d);} c.setLineDash([]); c.restore();
      if (o.s || o.say.length) faded(c, k, () => words(c, o, T, 0, v.w * 0.5 + (o.ly ?? 24), o.tc || (v.hot > 0.5 ? hc : o.col), 'center')); c.restore();});
}
}
const rect = (o) => { const v = at(o); return o.kind === 'icon' ? {x: v.x - v.w / 2, y: v.y - v.w / 2, w: v.w, h: v.w, a: v.a} : {x: v.x, y: v.y, w: v.w, h: v.h, a: v.a};};
const under = (o) => (o.kind === 'icon' && o.s ? (o.f || 24) + 14 : 0); // room for the name under an icon
// where a line runs, from the edge of one thing to the edge of the other
const path = (l, A, B) => {
    const S = l.side, g = l.gap, mA = [A.x + A.w / 2, A.y + A.h / 2], mB = [B.x + B.w / 2, B.y + B.h / 2]; let p;
    if (S === 'left') { const x = A.x - g, X = B.x - g, h = l.bend || 90; p = [[x, mA[1]], [x - h, mA[1]], [X - h, mB[1]], [X, mB[1]]];}
    else if (S === 'wrap') { const x = A.x + A.w + g, X = B.x + B.w + g, h = l.bend || 120; p = [[x, mA[1]], [x + h, mA[1]], [X + h, mB[1]], [X, mB[1]]];}
    else if (S === 'down') { const s = mB[1] > mA[1] ? 1 : -1, y = mA[1] + s * (A.h / 2 + g + (l.pa ?? (s > 0 ? under(l.A) : 0))), Y = mB[1] - s * (B.h / 2 + g + (l.pb ?? (s < 0 ? under(l.B) : 0))), h = (Y - y) * 0.5; p = [[mA[0], y], [mA[0], y + h], [mB[0], Y - h], [mB[0], Y]];}
    else { const s = mB[0] > mA[0] ? 1 : -1, x = mA[0] + s * (A.w / 2 + g), X = mB[0] - s * (B.w / 2 + g), h = (X - x) * 0.5; p = [[x, mA[1]], [x + h, mA[1]], [X - h, mB[1]], [X, mB[1]]];}
    return p;
};
class Wire extends Node { // a line glued to two things, with dots that travel along it
  l; constructor(p) { const {l, ...r} = p; super(r); this.l = l;}
                     draw(c) {
    const l = this.l, T = clock(), k = easeInOutCubic(prog(T, l.on, l.d)); if (k <= 0) return; const A = rect(l.A), B = rect(l.B); let a = Math.min(A.a, B.a) * (l.off ? 1 - prog(T, l.off, 0.4) : 1); for (const [t, v] of l.dim) if (T >= t) a *= 1 - (1 - v) * prog(T, t, 0.5); if (a < 0.01) return;
    const p = path(l, A, B);
    const Q = (u) => { const v = 1 - u; return [0, 1].map((i) => v ** 3 * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u ** 3 * p[3][i]);};
    const part = (u, w, col, lw) => { c.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = Q(u + ((w - u) * i) / 30); i ? c.lineTo(x, y) : c.moveTo(x, y);} c.strokeStyle = col; c.lineWidth = lw; c.stroke();};
    faded(c, a, () => { c.lineCap = c.lineJoin = 'round'; c.setLineDash(l.dash || []); part(0, k, l.col, 3); c.setLineDash([]);
      if (l.arrow) { const [x, y] = Q(k), [u, w] = Q(Math.max(0, k - 0.05)), r = Math.atan2(y - w, x - u); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x, y); c.lineTo(x - 14 * Math.cos(r + s * 0.5), y - 14 * Math.sin(r + s * 0.5));} c.strokeStyle = l.col; c.lineWidth = 3; c.stroke();}
      const dot = (u, col, s = 1) => { const [x, y] = Q(u); c.beginPath(); c.arc(x, y, 9 * s, 0, 7); c.fillStyle = col; c.fill();};
      for (const [t, col, back, d = 1] of l.dots) { const u = prog(T, t, d), z = prog(T, t + d + 0.1, 0.7); if (u <= 0 || z >= 1) continue; const e = easeInOutCubic(u), f = easeInOutCubic(z); back ? part(1 - e, 1 - f, col, 4.5) : part(f, e, col, 4.5); if (u < 1) dot(back ? 1 - e : e, col, Math.min(1, Math.sin(u * Math.PI) * 3));}
      for (const f of l.flow) { if (T < f.on || isCalm()) continue; const n = f.n || 3, v = f.v || 0.45; for (let i = -n; i <= Math.ceil((T - f.on) * v * n); i++) { const s = f.on + i / (v * n), u = (T - s) * v; if (i < 0 || u <= 0 || u >= 1 || (f.off && s > f.off)) continue; dot(f.back ? 1 - u : u, f.col, 0.85 * Math.min(1, Math.sin(u * Math.PI) * 4));}}});
}
}
class World extends Node { cam; mid; constructor(p) { const {cam, mid, ...r} = p; super(r); this.cam = cam; this.mid = mid; const v = (k) => now(cam, k, clock()); this.scale(() => v('w')); this.position(() => [mid[0] - v('x') * v('w'), mid[1] - v('y') * v('w')]);}}
// the heading rises into place, and the board fades out under the words
class Glass extends Node {
  g; constructor(p) { const {g, ...r} = p; super(r); this.g = g;}
                     draw(c) {
    const {kicker, wide, W, H, top, low, heads, caps, plain} = this.g, T = clock(), x0 = wide ? 60 : 36;
    const edge = (y, d) => { const s = d * (wide ? 26 : 34), G = c.createLinearGradient(0, y, 0, y + s); G.addColorStop(0, BG); G.addColorStop(1, BG + '00'); c.fillStyle = BG; d > 0 ? c.fillRect(-9, -9, W + 18, y + 9) : c.fillRect(-9, y, W + 18, H - y + 9); c.fillStyle = G; d > 0 ? c.fillRect(-9, y - 1, W + 18, s + 1) : c.fillRect(-9, y + s, W + 18, -s + 1);};
    // a long trip across the board dims on the way, so nothing rushes past the eye
    const C0 = this.g.cam, at0 = (k, t) => now(C0, k, t), z0 = at0('w', T), far = 10 * Math.hypot((at0('x', T + 0.05) - at0('x', T - 0.05)) * z0 / W, (at0('y', T + 0.05) - at0('y', T - 0.05)) * z0 / H), veil = Math.min(1, Math.max(0, (far - 0.7) / 0.8));
    if (veil > 0) faded(c, 0.88 * veil * veil * (3 - 2 * veil), () => { c.fillStyle = BG; c.fillRect(-9, -9, W + 18, H + 18);});
    edge(top, 1); edge(low, -1); text(c, kicker, x0, wide ? 28 : 50, 21, GREY);
    heads.forEach(([t, a, b, col], i) => { const e = heads[i + 1] ? heads[i + 1][0] - 0.3 : 1e9; if (T < t || T > e + 0.6) return; let X = x0; c.font = `700 46px ${MONO}`;
      [[a, INK], [b, col]].forEach(([s, k], j) => { if (!s) return; const y = wide || !j ? (wide ? 72 : 100) : 156, u = easeOutCubic(prog(T, t + j * 0.18, isCalm() ? 0.01 : 0.6)), z = easeInOutCubic(prog(T, e + j * 0.05, isCalm() ? 0.01 : 0.35)); c.save(); c.beginPath(); c.rect(X - 4, y - 31, W, 62); c.clip(); text(c, s, X, y + 62 * (1 - u) - 62 * z, 46, k, 'left', 700); c.restore(); if (wide) { c.font = `700 46px ${MONO}`; X += c.measureText(s + ' ').width;}});});
    if (plain()) { const {cap, ar} = caps(), f = ar ? 30 : 27, fam = ar ? ARABIC : SANS; let i = -1; cap.forEach((z, n) => { if (T >= z[0] - 0.08) i = n;}); if (i < 0) return; c.direction = ar ? 'rtl' : 'ltr'; c.font = `500 ${f}px ${fam}`; const L = ['']; for (const w of cap[i][1].split(' ')) { const n = (L[L.length - 1] + ' ' + w).trim(); if (c.measureText(n).width > (wide ? (ar ? 760 : 1100) : 620)) L.push(w); else L[L.length - 1] = n;}
      if (L.length === 2) { const w = cap[i][1].split(' '); let bt = 1e9, bi = 1; for (let n = 1; n < w.length; n++) { const m = Math.max(c.measureText(w.slice(0, n).join(' ')).width, c.measureText(w.slice(n).join(' ')).width); if (m < bt) { bt = m; bi = n;}} L[0] = w.slice(0, bi).join(' '); L[1] = w.slice(bi).join(' ');}
      const y = wide ? [676, 658, 640][Math.min(2, L.length - 1)] : 1140 + (L.length < 3 ? 14 : L.length > 3 ? -10 : 0); L.forEach((s, n) => text(c, s, W / 2, y + n * (ar ? 40 : wide ? 36 : 37), f, ar ? '#e4e4e6' : '#c9c9ce', 'center', 500, fam)); c.direction = 'ltr';}
}
}

// ---- the words a storyboard is written in ----
function Story(wide) {
  const I = {}, order = [], links = [], cam = {from: {x: 0, y: 0, w: 1}, track: {}, end: null};
  const list = (i) => (Array.isArray(i) ? i.flat(9) : [i]), get = (i) => { if (!I[i]) throw Error('nothing is called ' + i); return I[i];};
  const push = (o, t, d, v, ease) => { t = Math.max(0, t); if (isCalm()) d = Math.min(d, 0.01); const far = Math.hypot((v.x ?? o.end.x) - o.end.x, (v.y ?? o.end.y) - o.end.y);
    for (const k in v) { const by = v[k] - o.end[k]; if (!NUM.includes(k)) throw Error('cannot move ' + k); if (Math.abs(by) < 1e-9) continue; const fly = o !== cam && far > 100 && (k === 'x' || k === 'y') && d > 0.1; (o.track[k] ||= []).push({t, d: d * (fly ? 1.25 : k === 'a' ? 0.7 : k === 'hot' ? 1.2 : 1), by, e: ease || (fly ? soft : easeInOutCubic), far: fly, up: k === 'a' && o.end[k] < 0.02 && by > 0}); o.end[k] = v[k];}};
  const s = {
    I, order, links, cam, wide, heads: [], list,
    add(id, o) { if (I[id]) throw Error('two things are called ' + id); const icon = o.kind === 'icon', lab = o.kind === 'label', fr = o.kind === 'frame';
      o = {id, kind: 'chip', x: 0, y: 0, w: 100, h: lab ? 30 : 64, a: 0, hot: 0, b: 1, sc: 1, z: icon ? 2 : fr ? -5 : lab ? 5 : 0, col: INK, hc: '#ffc145', ink: INK, f: lab ? 26 : icon ? 24 : fr ? 24 : 30, s: '', al: lab || fr ? 'left' : 'left', pad: 16, bold: 600, r: fr ? 16 : 9, lw: icon ? 3.5 : 2.5, fill: fr ? 0.05 : 0.12, track: {}, ...o, say: [], hue: []}; o.from = {}; o.end = {}; for (const k of NUM) o.from[k] = o.end[k] = o[k]; I[id] = o; order.push(o); return id;},
    move(ids, t, d, v, gap = 0) { list(ids).forEach((i, n) => { const g = typeof v === 'function' ? v(i, n) : v, o = get(i); if (g.hot === 1) { const h = g.hc || o.hc; o.hue.push([t + n * gap, h]);} const {hc, ...m} = g; push(o, t + n * gap, d, m);});},
    show(ids, t, o = {}) { const {gap = 0.08, d = 0.7, up = 22, a = 1} = o; list(ids).forEach((i, n) => { const q = get(i), y = q.end.y; if (up && q.end.a < 0.02) { push(q, 0, 0, {}); q.end.y = y + up; (q.track.y ||= []).push({t: Math.max(0, t + n * gap - 0.02), d: 0, by: up, e: () => 1}); push(q, t + n * gap, d, {a, y});} else push(q, t + n * gap, d, {a});});},
    hide(ids, t, d = 0.5) { s.move(ids, t, d, {a: 0});}, dim(ids, t, a = 0.2) { s.move(ids, t, 0.6, {a});}, undim(ids, t) { s.move(ids, t, 0.6, {a: 1});},
    hot(ids, t, hc, gap = 0.08, d = 0.45) { s.move(ids, t, d, hc ? {hot: 1, hc} : {hot: 1}, gap);}, cool(ids, t) { s.move(ids, t, 0.5, {hot: 0});},
    flip(id, t, v, gap = 0) { list(id).forEach((i, n) => get(i).say.push([t + n * gap, v]));},
    count(id, t, d, a, b, f = (n) => Math.round(n).toLocaleString('en-US')) { get(id).say.push([t, (T) => f(a + (b - a) * easeInOutCubic(prog(T, t, d)))]);},
    // a second one of the same thing, hidden exactly behind the first until time t
    copy(id, of, t, o = {}) { const q = get(of), {say, hue, track, from, end, ...r} = q; s.add(id, {...r, ...end, s: say.length ? say[say.length - 1][1] : q.s, a: 0, hot: 0, z: q.z - 1, ...o}); push(I[id], t, 0, {a: o.a ?? 1}); return id;},
    link(a, b, o) { get(a); get(b); const l = {id: a + '>' + b, A: I[a], B: I[b], a, b, side: 'auto', on: 0, d: 0.9, col: GREY, dots: [], flow: [], dim: [], gap: 0, ...o}; links.push(l); return l;},
    look(t, d, x, y, z) { if (!cam.end) { cam.from = {x, y, w: z}; cam.end = {x, y, w: z};} else push(cam, t, d, {x, y, w: z}, easeInOutCubic);},
    // the camera frames these things; o.max is the closest it may get, o.pad empty space around them
    fit(t, ids, o = {}) { const {d = 1.3, max = wide ? 1.3 : 1.25, pad = 0} = o; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; list(ids).forEach((i) => { const q = get(i), e = q.end, W = q.kind === 'label' ? String(typeof q.s === 'string' ? q.s : '000').split('\n').reduce((m, l) => Math.max(m, l.length), 0) * q.f * 0.6 : e.w, h = q.kind === 'icon' ? e.w : q.kind === 'label' ? q.f : e.h, under = q.kind === 'icon' && q.s ? 40 : 0; let x = e.x, y = e.y; if (q.kind === 'icon') { x -= W / 2; y -= h / 2; if (q.s) { const tw = q.s.split('\n')[0].length * q.f * 0.6; if (tw > W) { x0 = Math.min(x0, e.x - tw / 2); x1 = Math.max(x1, e.x + tw / 2);}}} if (q.kind === 'label') { y -= h / 2; if (q.al === 'center') x -= W / 2; if (q.al === 'right') x -= W;} x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + W); y1 = Math.max(y1, y + h + under);});
      x0 -= pad; x1 += pad; y0 -= pad; y1 += pad; const S = wide ? [44, 118, 1236, 622] : [26, 205, 694, 1085], z = Math.min(max, (S[2] - S[0]) / (x1 - x0), (S[3] - S[1]) / (y1 - y0)), my = wide ? 372 : 640; s.look(t, d, (x0 + x1) / 2, (y0 + y1) / 2 - ((S[1] + S[3]) / 2 - my) / z, z);},
    // a table: its name, the column names, and a cell for every value, called <id><row>.<column>
    table(id, o) { const {x = 0, y = 0, title, cols, rows, h = 60, gap = 8, vgap = 8, f = 27, hf = 22} = o, X = []; let X0 = x; for (const k of cols) { X.push(X0); X0 += k[1] + gap;}
      const t = {id, x, y, w: X0 - gap - x, X, Y: (r) => y + r * (h + vgap), h, n: rows.length, cell: (r, k) => `${id}${r}.${k}`, row: (r) => cols.map((_, k) => `${id}${r}.${k}`), col: (k) => rows.map((_, r) => `${id}${r}.${k}`), head: cols.map((_, k) => id + 'h' + k), title: title ? [id + 'T'] : []};
      if (title) s.add(id + 'T', {kind: 'label', s: title, x, y: y - (hf ? 66 : 30), f: 30, bold: 700, col: o.tc || INK}); cols.forEach((k, j) => s.add(id + 'h' + j, {kind: 'label', s: k[0], x: X[j] + 2, y: y - 22, f: hf, col: k[2]}));
      rows.forEach((R, r) => R.forEach((v, k) => s.add(t.cell(r, k), {x: X[k], y: t.Y(r), w: cols[k][1], h, s: String(v), col: cols[k][2], f, z: o.z ?? 1, pad: 14, al: o.al || 'left'}))); t.rows = rows.map((_, r) => t.row(r)); t.cells = t.rows.flat(); t.all = [...t.title, ...t.head, ...t.cells];
      t.show = (at, g = 0.14) => { s.show([...t.title, ...t.head], at, {gap: 0.06, up: 0}); t.rows.forEach((R, r) => s.show(R, at + 0.2 + r * g, {gap: 0.05}));}; return t;},
    // cases: 'if it looks like this' -> 'do that'. rows: [time, case, answer, colour, time of the answer]
    cases(id, x, y, rows, o = {}) { const A = o.a || (wide ? 430 : 300), B = o.b || (wide ? 430 : 300), G = wide ? 130 : 70, H = o.h || (wide ? 84 : 96), V = o.v || (wide ? 118 : 136), f = o.f || (wide ? 28 : 25), out = [];
      rows.forEach(([t, a, b, col, t2], i) => { const Y = y + i * V, k = id + i; s.add(k + 'a', {x, y: Y, w: A, h: H, s: a, f, al: 'center'}); s.add(k + 'b', {x: x + A + G, y: Y, w: B, h: H, s: b, f, col, hc: col, al: 'center'}); s.show(k + 'a', t); s.link(k + 'a', k + 'b', {on: (t2 ?? t + 0.7) - 0.3, d: 0.5, col, arrow: 1, gap: 6}); s.show(k + 'b', t2 ?? t + 0.7, {up: 0}); s.hot(k + 'b', (t2 ?? t + 0.7) + 0.35, col); out.push(k + 'a', k + 'b');}); return out;},
    head(t, a, b = '', col = '#4ecdc4') { s.heads.push([t, a, b, col]);},
    // short words for the usual things: a drawing with a name, a box with centred words, centred words alone, a big outline
    icon(id, icon, x, y, name = '', col = INK, o = {}) { return s.add(id, {kind: 'icon', icon, x, y, w: wide ? 104 : 100, s: name, f: wide ? 26 : 28, col, hc: col, ...o});},
    box(id, x, y, w, h, words, col = INK, o = {}) { return s.add(id, {x, y, w, h, s: words, f: wide ? 28 : 29, al: 'center', col, hc: col, ...o});},
    label(id, x, y, words, col = GREY, o = {}) { return s.add(id, {kind: 'label', s: words, x, y, al: 'center', f: wide ? 28 : 29, col, ...o});},
    frame(id, x, y, w, h, words = '', col = GREY, o = {}) { return s.add(id, {kind: 'frame', x, y, w, h, s: words, f: wide ? 27 : 29, col, hc: col, ...o});},
    glow(ids, t, d = 1.2, col) { s.hot(ids, t, col, 0.06); s.cool(ids, t + d);},
}; return s;
}

const logger = new Logger(), errors = []; logger.onLogged.subscribe((l) => l.level === 'error' && errors.push(l.message + ' ' + (l.remarks || '') + (l.stack || '').slice(0, 300)));

/* One canvas showing one lesson. */
const createBoard = () => {
let scene = null, ctx, S, capsOn = true, capsAr = null, turn = 0;
return {
  // open a lesson on this canvas, in the shape it has now
  async open(canvas, lesson, voice, wide, kicker) {
    const me = ++turn, st = Story(wide); lesson.build(st); st.heads.sort((a, b) => a[0] - b[0]); st.order.sort((a, b) => a.z - b.z); const W = wide ? 1280 : 720, H = wide ? 720 : 1280;
    const desc = makeScene2D(function* (view) { const root = new Node({position: [-W / 2, -H / 2]}), world = new World({cam: st.cam, mid: wide ? [640, 372] : [360, 640]}); view.add(root); root.add(world);
      for (const o of st.order) if (o.z < 0 && !o.glass) world.add(make(o)); for (const l of st.links) world.add(new Wire({l})); for (const o of st.order) if (o.z >= 0 && !o.glass) world.add(make(o));
      root.add(new Glass({g: {kicker, cam: st.cam, wide, W, H, top: wide ? 100 : 186, low: wide ? 640 : 1106, heads: st.heads, caps: () => (capsAr ? { cap: capsAr, ar: true } : { cap: voice.cap }), plain: () => capsOn}})); for (const o of st.order) if (o.glass) root.add(make(o));});
    const make = (o) => (o.kind === 'label' ? new Words({o}) : o.kind === 'icon' ? new Icon({o}) : new Cell({o})), status = new PlaybackStatus(new PlaybackManager());
    const sc = new desc.klass({...desc, name: 'lesson', logger, playback: status, size: new Vector2(W, H), resolutionScale: 1, timeEventsClass: NoEvents, sharedWebGLContext: new SharedWebGLContext(logger), experimentalFeatures: false});
    await sc.reset(); if (me !== turn) return false; scene = sc; S = st; S.W = W; ctx = canvas.getContext('2d'); return true;
},
  captions(v, ar) { capsOn = v; capsAr = ar;},
  paint(t) { if (!scene) return; const cv = ctx.canvas, z = cv.width / S.W; clock(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height); scene.execute(() => { const v = scene.getView(); v.scale(z); v.position([cv.width / 2, cv.height / 2]); scene.draw(ctx);});},
  // for testing: what is cut off, too long for its box, or lying on top of something else at this moment
  lint(t) { clock(t); const c = {x: now(S.cam, 'x', t), y: now(S.cam, 'y', t), z: now(S.cam, 'w', t)}, w = S.wide, M = w ? [640, 372] : [360, 640], out = [], B = [], V = w ? [0, 96, 1280, 648] : [0, 180, 720, 1112];
    for (const o of S.order) { const v = at(o); if (v.a < 0.45) continue; let i = -1; o.say.forEach((z, n) => { if (t >= z[0]) i = n;}); let str = i < 0 ? o.s : o.say[i][1]; if (typeof str === 'function') str = str(t); const L = String(str).split('\n'); ctx.font = `${o.bold} ${o.f}px ${MONO}`; const tw = Math.max(...L.map((l) => ctx.measureText(l).width)), th = L.length * o.f * 1.25;
      if (o.kind === 'chip' && str && tw + (o.al === 'center' ? 10 : o.pad + 6) > v.w) out.push(`long ${o.id} "${str}"`); if (o.kind === 'frame' && tw + 24 > v.w && str) out.push(`long ${o.id} "${str}"`);
      let r = o.kind === 'label' ? [o.al === 'center' ? v.x - tw / 2 : o.al === 'right' ? v.x - tw : v.x, v.y - th / 2, tw, th] : o.kind === 'icon' ? [Math.min(v.x - v.w / 2, str ? v.x - tw / 2 : 1e9), v.y - v.w / 2, Math.max(v.w, tw), v.w + (str ? (o.ly ?? 24) + 12 : 0)] : [v.x, v.y, v.w, v.h];
      if (!o.glass) r = [(r[0] - c.x) * c.z + M[0], (r[1] - c.y) * c.z + M[1], r[2] * c.z, r[3] * c.z]; const [x, y, W, H] = r; if (!W || !H) continue; if (x + W < 0 || x > S.W || y + H < 60 || y > V[3] + 20) continue;
      if (!o.glass && (x < V[0] - 1 || y < V[1] - 1 || x + W > V[2] + 1 || y + H > V[3] + 1)) out.push(`cut ${o.id} "${String(str).slice(0, 14)}" ${[x, y, x + W, y + H].map(Math.round)}`); if (str && o.f * (o.glass ? 1 : c.z) < (w ? 15 : 17)) out.push(`small ${o.id} ${(o.f * c.z).toFixed(0)}`); B.push({o, r, z: v.a});}
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if (a.o.free || b.o.free || a.o.kind === 'frame' || b.o.kind === 'frame') continue; const ox = Math.min(a.r[0] + a.r[2], b.r[0] + b.r[2]) - Math.max(a.r[0], b.r[0]), oy = Math.min(a.r[1] + a.r[3], b.r[1] + b.r[3]) - Math.max(a.r[1], b.r[1]); if (a.r.every((v, n) => Math.abs(v - b.r[n]) < 2)) continue; if (ox > 4 && oy > 4) out.push(`over ${a.o.id} + ${b.o.id} ${Math.round(ox)}x${Math.round(oy)}`);}
    // words against everything else: half across an outline, or with a line running through them. An icon's name counts as words
    const T = B.flatMap(({o, r}) => { if (o.free) return []; if (o.kind === 'label') return [[o, r, 0]]; const n = o.say.reduce((v, q) => (t >= q[0] ? q[1] : v), o.s); if (o.kind !== 'icon' || typeof n !== 'string' || !n) return []; const v = at(o), L = n.split('\n'); ctx.font = `${o.bold} ${o.f}px ${MONO}`; const tw = Math.max(...L.map((l) => ctx.measureText(l).width)), th = L.length * o.f * 1.1, y = v.y + v.w * 0.5 + (o.ly ?? 24); return [[o, [(v.x - tw / 2 - c.x) * c.z + M[0], (y - th / 2 - c.y) * c.z + M[1], tw * c.z, th * c.z], 1]];});
    const hit = ([x, y, W, H], [u, v, K, J], m) => Math.min(x + W, u + K) - Math.max(x, u) > m && Math.min(y + H, v + J) - Math.max(y, v) > m, inside = ([x, y, W, H], [u, v, K, J]) => x >= u - 1 && x + W <= u + K + 1 && y >= v - 1 && y + H <= v + J + 1;
    for (const [o, r, icon] of T) { const name = `${o.id} "${String(o.s).replace(/\n/g, ' ').slice(0, 18)}"`;
      for (const b of B) { if (b.o === o || b.o.free || b.o.kind === 'label') continue; const q = b.o.kind === 'icon' ? (({x, y, w}) => [(x - w / 2 - c.x) * c.z + M[0], (y - w / 2 - c.y) * c.z + M[1], w * c.z, w * c.z])(at(b.o)) : b.r; if (hit(r, q, 3) && !inside(r, q)) out.push(`edge ${name} + ${b.o.id}`);}
      for (const [p, q] of T) if (p !== o && p.id > o.id && hit(r, q, 4)) out.push(`edge ${name} + ${p.id}`);
      for (const l of S.links) { if (t < l.on + l.d || (l.off && t > l.off) || Math.min(at(l.A).a, at(l.B).a) < 0.45 || l.dim.some(([z, v]) => t >= z && v < 0.45)) continue; const p = path(l, rect(l.A), rect(l.B)); let n = 0; for (let i = 1; i < 40; i++) { const u = i / 40, v = 1 - u, [X, Y] = [0, 1].map((k) => (v ** 3 * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u ** 3 * p[3][k] - [c.x, c.y][k]) * c.z + M[k]); if (X > r[0] + 2 && X < r[0] + r[2] - 2 && Y > r[1] + 4 && Y < r[1] + r[3] - 4) n++;} if (n) out.push(`line ${name} + ${l.id}`);}}
    for (const a of B) { if (a.o.kind !== 'frame' || a.o.free) continue; for (const b of B) if (b !== a && !b.o.free && !['label', 'frame'].includes(b.o.kind) && hit(b.r, a.r, 4) && !inside(b.r, a.r) && !inside(a.r, b.r)) out.push(`half ${b.o.id} + ${a.o.id}`);}
    return out;},
};
};

/* What a storyboard may use: colours, one value for each shape of the board, and the moment a word is spoken. */
const COLOURS = { INK, GREY, RED: '#ff6b6b', GREEN: '#7ddc8b', BLUE: '#56b8f0', ORANGE: '#ff9f5a', TEAL: '#4ecdc4', YELLOW: '#ffc145', PURPLE: '#b79bff' };
const placeOf = (L) => ((window.DE_MODULES || []).find((m) => m.id === L.module) || { title: { en: '' } }).title.en;   // the module's name, above the heading
function storyOf(L, voice, wide) {
  return L.board.draw({
    ...COLOURS, WIDE: wide, P: (a, b) => (wide ? a : b), range: n => [...Array(n).keys()],   // P: a computer, or a phone held upright
    // a place in scene n: x, y on a computer, then x, y on a phone. Scenes lie side by side on a computer and below each other on a phone.
    spot: (n, x, y, px, py) => (wide ? [n * 1500 + x, y] : [px, n * 1500 + py]),
    to: (n, x, y, px, py) => (wide ? { x: n * 1500 + x, y } : { x: px, y: n * 1500 + py }),
    titles: (s, list) => list.forEach(([a, b, col], i) => s.head(i ? voice.q[i][0] - 0.1 : 0.3, a, b, col)),   // one heading for each line
    q: (line, mark) => { const t = (voice.q[line] || [])[mark]; if (t === undefined) throw Error(`no mark ${line}, ${mark}`); return t; },
    w: (line, word, n = 0) => { const a = voice.w[line].filter(x => x[0] === word)[n]; if (!a) throw Error(`line ${line} never says "${word}" ${n + 1} times`); return a[1]; }
  });
}
// Arabic captions (audio/captions-ar.js) at the times of the English ones. "|" makes two captions of a long one, each with its share of the time.
// Words that belong together stay on one line: what is in brackets, names of tools, and a small word with the word after it.
let arabic = null;
const loadArabic = () => arabic || (arabic = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'audio/captions-ar.js'; s.onload = ok; s.onerror = () => { arabic = null; no(); }; document.head.append(s); }));
const JOIN = /(^| )(\u0645\u0646|\u0641\u064a|\u0639\u0646|\u0639\u0644\u0649|\u0625\u0644\u0649|\u0623\u0646|\u0625\u0646|\u0644\u0627|\u0644\u0645|\u0644\u0646|\u0645\u0627|\u0643\u0644|\u0647\u0648|\u0647\u064a|\u0628\u0640|\u0627\u0644\u0640) /g;
const glue = s => s.replace(/\([^)]*\)/g, x => x.replace(/ /g, '\u00a0')).replace(/([A-Za-z]) (?=[A-Z0-9])/g, '$1\u00a0').replace(JOIN, '$1$2\u00a0');
const arabicOf = (L, v) => { const a = (window.DE_CAPTIONS_AR || {})[L.id]; if (!a || a.cap.length !== v.cap.length) return null;
  return v.cap.flatMap(([at], i) => { const end = (v.cap[i + 1] || [v.d])[0], parts = a.cap[i].split('|'), all = parts.join('').length; let n = 0; return parts.map(p => { const x = [at + (end - at) * n / all, glue(p)]; n += p.length; return x; }); }); };
const voiceOf = L => (window.DE_BOARD_WORDS || {})[L.id];
const LEAD = 0.35;   // a step starts just before its first word
const startsOf = (L, v) => L.board.marks.map(([n, k], i) => (i ? Math.max(0, v.q[n][k] - LEAD) : 0));

window.DEBoard = class {
  constructor(box, on) { this.box = box; this.on = on; this.t = 0; this.rate = 1; this.ready = false; this.alive = true; }

  load(L) {
    this.L = L; this.v = voiceOf(L); this.d = this.v.d; this.starts = startsOf(L, this.v); this.board = createBoard();
    this.cv = document.createElement('canvas'); this.cv.className = 'board'; this.cv.setAttribute('role', 'img');
    this.cv.setAttribute('aria-label', `${L.title.en}, an animated lesson. The transcript below has every spoken word.`);
    this.box.append(this.cv);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(this.box); this.size();
    loadFonts().then(() => { this.dirty = true; }).catch(() => {});
    // the whole recording is loaded first, so jumping to any moment works on every server
    this.au = new Audio(); this.off = new AbortController();
    // est: the times are estimated, because these words are not recorded yet. An older recording would say something else
    (this.v.est ? Promise.reject() : fetch(`audio/en/${L.id}/lesson.mp3`, { signal: this.off.signal })).then(r => { if (!r.ok) throw 0; return r.blob(); })
      .then(b => { if (!this.alive) return; this.url = URL.createObjectURL(b); this.au.src = this.url; this.sound = true; })
      .catch(() => { this.sound = false; }).finally(() => { if (this.alive && this.want) { this.want = false; this.go(true); } });
    this.raf = requestAnimationFrame(n => this.loop(n));
  }
  dispose() { this.alive = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.off.abort(); this.au.pause(); if (this.url) URL.revokeObjectURL(this.url); }

  /* ---- what the player asks for ---- */
  play(i, voice) { this.until = null; this.back = null; this.t = this.starts[i]; this.go(voice); }                    // from step i to the end
  run(i) { this.until = this.starts[i + 1] ?? this.d; this.back = null; this.t = isCalm() ? this.until - 0.4 : this.starts[i]; this.go(false); }   // step i, without sound, then rest
  clip([a, b]) { const m = (at) => at ? this.v.q[at[0]][at[1]] - LEAD : this.d - 0.3; if (this.back == null) this.back = this.t; this.until = m(b); this.t = isCalm() ? this.until - 0.4 : m(a); this.go(false); }   // one moment of the lesson; without b, to the end
  resume(voice) { if (this.back != null) { this.t = this.back; this.back = null; } this.until = null; this.go(voice); }
  hold() { this.moving = false; this.want = false; this.au.pause(); this.dirty = true; }
  seek(t) { this.t = clamp(0, this.d, t); this.back = null; if (this.until != null) this.moving = false; this.started = true; if (this.voice && this.sound) this.au.currentTime = Math.min(this.t, this.d - 0.02); this.dirty = true; this.tell(); }
  show(i) { this.hold(); this.seek(this.starts[i]); }
  volume(v) { this.au.volume = v; }
  speed(r) { this.rate = r; this.au.playbackRate = r; }
  // on: show them; lang 'ar': in Arabic, as soon as they are loaded
  captions(on, lang) {
    this.capLang = lang; const ar = lang === 'ar' ? arabicOf(this.L, this.v) : null;
    this.board.captions(on, ar); this.dirty = true;
    if (on && lang === 'ar' && !window.DE_CAPTIONS_AR) loadArabic().then(() => document.fonts.load('500 30px "IBM Plex Sans Arabic"', '\u0627').catch(() => {})).then(() => { if (this.alive && this.capLang === 'ar') this.captions(true, 'ar'); }).catch(() => this.on.noArabic());
  }
  stepAt(t) { let k = 0; this.starts.forEach((s, i) => { if (t >= s - 0.01) k = i; }); return k; }
  get silent() { return this.sound === false; }

  go(voice) {
    this.voice = voice; this.started = true; this.dirty = true;
    if (voice && this.sound === undefined) { this.want = true; this.moving = false; return; }   // still loading: starts by itself
    this.moving = true; this.last = performance.now();
    if (voice && this.sound) { this.au.playbackRate = this.rate; this.au.currentTime = this.t; this.au.play().catch(() => { if (this.moving) { this.moving = false; this.on.state(); } }); } else this.au.pause();
    this.tell();
  }
  tell() { this.on.step(this.stepAt(this.t), this.t, this.d); }

  // the picture runs on its own smooth clock and is gently pulled to the sound
  loop(n) {
    if (!this.alive) return;
    if (this.moving) {
      this.t += Math.min(0.1, Math.max(0, (n - this.last) / 1000)) * this.rate; this.last = n;
      const a = this.au;
      if (this.voice && this.sound && !a.paused && !a.seeking && !a.ended) { const e = a.currentTime - this.t; this.t = Math.abs(e) > 0.25 ? a.currentTime : this.t + e * 0.06; }
      const end = this.until ?? this.d;
      if (this.t >= end) { this.t = this.until != null && end < this.d ? end - 0.02 : end; this.hold(); this.tell(); this.until == null ? this.on.end() : this.on.rest(); } else this.tell();
      this.dirty = true;
    }
    if (this.dirty && this.ready) { this.dirty = false; this.paint(); }
    this.raf = requestAnimationFrame(m => this.loop(m));
  }
  paint() { this.board.paint(this.started ? this.t : this.poster); }

  // the storyboard is built again when the shape of the screen changes
  async size() {
    const r = this.box.getBoundingClientRect(), z = Math.min(2.5, devicePixelRatio || 1); if (!r.width || !this.alive) return;
    this.cv.width = Math.round(r.width * z); this.cv.height = Math.round(r.height * z); this.dirty = true;
    const wide = r.width > r.height; if (wide === this.wide) return;
    this.wide = wide; this.ready = false; const s = storyOf(this.L, this.v, wide); this.poster = s.poster;
    if (await this.board.open(this.cv, s, this.v, wide, placeOf(this.L))) { this.ready = true; this.dirty = true; }
  }

  static async audit(L) {
    const out = [], say = m => out.push(`${L.id}: ${m}`), v = voiceOf(L), b = L.board;
    if (!b) return [`${L.id}: no DE_BOARDS entry`]; if (!v) return [`${L.id}: no word times in audio/boards.js`];
    if (b.marks.length !== L.steps.length) say(`${L.steps.length} steps but ${b.marks.length} marks`);
    b.marks.forEach(([n, k], i) => { if ((v.q[n] || [])[k] === undefined) say(`step ${i + 1} starts at a mark that is not in the recording`); });
    // the transcript has to be exactly what the recording says
    const flat = s => s.toLowerCase().replace(/[^a-z ]/g, '').split(/\s+/).filter(Boolean), said = v.w.flat().map(x => x[0]), text = L.steps.flatMap(s => flat(s.say.en.replace(/-/g, ' ')));
    const at = text.findIndex((w, i) => w !== said[i]); if (at >= 0 || text.length !== said.length) say(`the transcript and the recording differ near "${text.slice(Math.max(0, at - 2), at + 3).join(' ')}"`);
    b.notes.forEach(n => { if (!L.steps[n[0]]) say(`a note on step ${n[0] + 1}, which does not exist`); });
    ((L.knob || {}).options || []).forEach((o, i) => { if (!o.play || o.play.some(([n, k]) => (v.q[n] || [])[k] === undefined)) say(`"Try it" option ${i + 1} has no moment to play`); });
    const cv = document.createElement('canvas'), had = errors.length;
    await loadFonts().catch(() => say('the fonts of the board did not load'));   // another font has another width; Linux also rounds each letter to a whole pixel, so leave a little room
    for (const wide of [true, false]) {
      cv.width = wide ? 1280 : 720; cv.height = wide ? 720 : 1280;
      try {
        const board = createBoard(), s = storyOf(L, v, wide), seen = new Set(); await board.open(cv, s, v, wide, placeOf(L));
        let before = [];
        for (let t = 0.5; t < v.d; t += 1) {   // still there a second later: not just something on its way to its place
          board.paint(t); const long = board.lint(t).filter(x => /^(long|edge|line|half)/.test(x)).map(x => x.replace(/ \d+x\d+$/, ''));
          long.filter(x => before.includes(x)).forEach(x => seen.add(x)); before = long;
        }
        seen.forEach(x => say(`${wide ? 'computer' : 'phone'}: ${{ long: 'text too long for its box', edge: 'words lie across an outline', line: 'a line runs through words', half: 'half inside a frame' }[x.slice(0, 4)]}, ${x.slice(5)}`));
      } catch (e) { say(`${wide ? 'computer' : 'phone'}: ${e.message}`); }
    }
    errors.slice(had).forEach(say);
    return out;
  }
};
})();
