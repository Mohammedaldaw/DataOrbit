/* The hand that draws the notebook lessons: lines that wander a little and press harder in the middle, handwritten
   text, tables and a small cast (Sara, phones, databases). Everything takes `u`, how much of it is drawn so far, 0 to 1.
   js/sheet.js owns the canvas; js/lessons/sheet-*.js holds the drawings. */
(function () {
  'use strict';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u;
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const drift = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(rnd(i + s * 57), rnd(i + 1 + s * 57), u) - .5; };
  const LW = 5.5, FONT = "'Gochi Hand', 'Comic Sans MS', cursive";

  // Icons on a grid about 100 wide, each a list of [points, starts at, ends at, options].
  const ring = (x, y, r, n = 18) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.35) * r, y + Math.sin(i / n * 6.35) * r]);
  const half = (y, up) => Array.from({ length: 11 }, (_, i) => { const a = Math.PI * i / 10; return [-42 + 84 * i / 10, y + (up ? -1 : 1) * Math.sin(a) * 13]; });
  const ICONS = {
    burger: [[[[-44, -4], [-40, -28], [-20, -42], [20, -42], [40, -28], [44, -4], [-44, -4]], 0, .4, { fill: 'gold' }], [[[-48, 6], [-34, 14], [-20, 6], [-6, 14], [8, 6], [22, 14], [36, 6], [48, 10]], .35, .6, { c: 'green' }], [[[-44, 22], [44, 22]], .55, .75, { lw: 11, c: 'orange' }], [[[-44, 34], [44, 34], [36, 50], [-36, 50], [-44, 34]], .7, 1, { fill: 'gold' }]],
    bike: [[ring(-32, 26, 14), 0, .3], [ring(36, 26, 14), .15, .45], [[[-18, 26], [18, 26], [30, -30], [44, -34]], .4, .7], [[[-14, 26], [-22, 4], [10, 4]], .6, .8], [[[-50, -34], [-14, -34], [-14, 0], [-50, 0], [-50, -34]], .7, 1, { fill: 'purple' }]],
    db: [[half(-34, true), 0, .2], [half(-34), .1, .3], [[[-42, -34], [-42, 36]], .3, .5], [half(36), .5, .7], [[[42, 36], [42, -34]], .6, .85], [half(-10), .75, .9], [half(13), .85, 1]],
    file: [[[[-32, -46], [14, -46], [34, -24], [34, 46], [-32, 46], [-32, -46]], 0, .6, { fill: 'gold' }], [[[14, -46], [14, -24], [34, -24]], .5, .7], [[[-18, -4], [20, -4]], .7, .85], [[[-18, 18], [12, 18]], .85, 1]],
    chart: [[[[-44, -44], [-44, 42], [46, 42]], 0, .4], [[[-26, 40], [-26, 6], [-10, 6], [-10, 40]], .35, .6, { fill: 'green', c: 'green' }], [[[2, 40], [2, -14], [18, -14], [18, 40]], .5, .8, { fill: 'green', c: 'green' }], [[[28, 40], [28, -34], [44, -34], [44, 40]], .7, 1, { fill: 'green', c: 'green' }]],
    lock: [[[[-30, -4], [30, -4], [30, 42], [-30, 42], [-30, -4]], 0, .6, { fill: 'gold' }], [Array.from({ length: 13 }, (_, i) => [-20 + 40 * i / 12, -6 - Math.sin(Math.PI * i / 12) * 36]), .5, .9], [[[0, 14], [0, 26]], .9, 1, { lw: 9 }]],
    bell: [[[[-36, 24], [-26, 10], [-24, -14], [-10, -34], [10, -34], [24, -14], [26, 10], [36, 24], [-36, 24]], 0, .7, { fill: 'gold' }], [[[-10, 34], [0, 42], [10, 34]], .7, .85], [[[0, -34], [0, -46]], .85, 1]],
    cloud: [[[[-30, 28], [-48, 16], [-44, -6], [-26, -10], [-18, -32], [8, -36], [22, -18], [42, -12], [48, 10], [34, 28], [-30, 28]], 0, 1, { fill: 'blue' }]],
    server: [[[[-34, -46], [34, -46], [34, 46], [-34, 46], [-34, -46]], 0, .5, { fill: 'blue' }], [[[-34, -16], [34, -16]], .5, .65], [[[-34, 14], [34, 14]], .65, .8], [[[-20, -31], [-6, -31]], .8, .87], [[[-20, -1], [-6, -1]], .87, .94], [[[-20, 30], [-6, 30]], .94, 1]],
    photo: [[[[-46, -34], [46, -34], [46, 34], [-46, 34], [-46, -34]], 0, .5, { fill: 'blue' }], [[[-40, 28], [-14, -4], [6, 18], [20, 4], [40, 28]], .5, .85], [ring(20, -16, 7), .85, 1, { c: 'gold' }]],
    pin: [[[[0, 46], [-24, 6], [-28, -14], [-16, -38], [0, -44], [16, -38], [28, -14], [24, 6], [0, 46]], 0, .7, { fill: 'red', c: 'red' }], [ring(0, -14, 9), .7, 1, { c: 'red' }]],
    coin: [[ring(0, 0, 40), 0, .6, { fill: 'gold', c: 'gold' }], [ring(0, 0, 29), .5, .8, { c: 'gold', lw: 3 }], [[[-10, -12], [10, -12], [10, 0], [-10, 0], [-10, 14], [12, 14]], .8, 1, { c: 'gold' }]],
    glass: [[ring(-8, -8, 28), 0, .65, { fill: 'blue' }], [[[14, 14], [42, 42]], .65, 1, { lw: 11 }]],
    bot: [[[[-36, -22], [36, -22], [36, 36], [-36, 36], [-36, -22]], 0, .5, { fill: 'blue' }], [[[0, -22], [0, -42]], .5, .6], [[[-14, 0], [-14, 8]], .6, .7, { lw: 9 }], [[[14, 0], [14, 8]], .7, .8, { lw: 9 }], [[[-16, 22], [16, 22]], .8, 1]],
    folder: [[[[-46, -30], [-14, -30], [-6, -18], [46, -18], [46, 36], [-46, 36], [-46, -30]], 0, 1, { fill: 'gold' }]]
  };

  class Pen {
    /* c: canvas context; pal: colours by name; log: optional list that collects where text, boxes, icons and arrows are (the layout check uses it) */
    constructor(c, pal, log) { this.c = c; this.pal = pal; this.log = log; }
    col(n) { return this.pal[n] || this.pal.ink; }
    note(kind, x, y, w, h, pts) {
      if (!this.log || this.c.globalAlpha <= .5) return;
      const m = this.c.getTransform(); this.log.push({ kind, x: m.a * x + m.e, y: m.d * y + m.f, w: m.a * w, h: m.d * h, pts: pts && pts.map(([a, b]) => [m.a * a + m.e, m.d * b + m.f]) });
    }
    /* the text size that makes s fit into w */
    fit(s, size, w, b) { this.c.font = `${b ? 700 : 400} ${size * 1.06}px ${FONT}`; const q = this.c.measureText(String(s)).width; return q > w ? size * w / q : size; }
    fade(a, f) { if (a <= .003) return; const c = this.c, g = c.globalAlpha; c.globalAlpha = g * clamp(a); f(); c.globalAlpha = g; }
    at(x, y, k, f, rot = 0) { const c = this.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); f(); c.restore(); }

    /* ---------- lines ---------- */
    sample(pts, u, wob, seed) {
      const q = []; let len = 0, s = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const stop = len * u;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 12));
        for (let k = i > 1 ? 1 : 0; k <= n; k++) {
          let v = s + d * k / n, f = k / n;
          if (v > stop) { f = d ? (stop - s) / d : 0; v = stop; }
          q.push([mix(a[0], b[0], f) + drift(v / 70, seed) * wob, mix(a[1], b[1], f) + drift(v / 62, seed + 9) * wob, v / (len || 1)]);
          if (v >= stop && u < 1) return q;
        }
        s += d;
      }
      return q;
    }
    line(pts, u = 1, o = {}) {
      if (u <= 0 || pts.length < 2) return;
      if (u > .995) u = 1;
      const c = this.c, lw = o.lw || LW, seed = o.seed ?? Math.abs(Math.round(pts[0][0] * 3.7 + pts[0][1] * 9.1 + pts.at(-1)[0] * 1.3)) % 997;
      if (o.fill && u >= .6) this.fade(this.pal.wash * (o.fa || 1) * clamp((u - .6) / .4), () => { c.fillStyle = this.col(o.fill); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x + 5, y + 5) : c.moveTo(x + 5, y + 5)); c.fill(); });
      const q = this.sample(pts, u, o.wob ?? 5, seed);
      c.strokeStyle = this.col(o.c); c.lineCap = c.lineJoin = 'round';
      if (o.dash || c.globalAlpha < .98) {
        c.setLineDash(o.dash || []); c.lineWidth = lw; c.beginPath(); q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
      } else for (let i = 1; i < q.length; i++) {
        c.lineWidth = lw * Math.min(1, .45 + Math.min(q[i][2], 1 - q[i][2]) * 9) * (1 + drift(i / 6, seed + 3) * .55);
        c.beginPath(); c.moveTo(q[i - 1][0], q[i - 1][1]); c.lineTo(q[i][0], q[i][1]); c.stroke();
      }
    }
    /* x, y is the middle. solid paints paper behind it, so lines underneath do not show through. */
    box(x, y, w, h, u, o = {}) {
      const X = x - w / 2, Y = y - h / 2; if (u > .9) this.note('box', X, Y, w, h);
      if (o.solid !== false && u > 0) this.fade(u * 2, () => { this.c.fillStyle = this.col('paper'); this.c.fillRect(X, Y, w, h); });
      this.line([[X, Y + 3], [X + w, Y], [X + w - 2, Y + h], [X + 1, Y + h - 2], [X - 1, Y - 4]], u, o);
    }
    oval(x, y, rx, ry, u, o = {}) { this.line(Array.from({ length: 30 }, (_, i) => { const a = -2 + i / 29 * 6.8; return [x + Math.cos(a) * rx * (1 + i * .0025), y + Math.sin(a) * ry]; }), u, { c: 'red', ...o }); }
    arrow(x1, y1, x2, y2, u, o = {}) {
      if (u <= 0) return;
      const b = o.bend || 0, mx = (x1 + x2) / 2 + (y2 - y1) * b, my = (y1 + y2) / 2 - (x2 - x1) * b;
      const path = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2]; });
      this.note('arrow', x1, y1, 1, 1, path); this.line(path, clamp(u / .78), o);
      if (u > .78) { const a = Math.atan2(y2 - my, x2 - mx), r = o.head || 24; this.line([[x2 - Math.cos(a + .5) * r, y2 - Math.sin(a + .5) * r], [x2, y2], [x2 - Math.cos(a - .5) * r, y2 - Math.sin(a - .5) * r]], (u - .78) / .22, { ...o, dash: null, wob: 2 }); }
    }
    cross(x, y, r, u, o = {}) { const q = { c: 'red', lw: 9, ...o }; this.line([[x - r, y - r], [x + r, y + r]], clamp(u * 2), q); this.line([[x + r, y - r], [x - r, y + r]], clamp(u * 2 - 1), q); }
    tick(x, y, r, u, o = {}) { this.line([[x - r, y], [x - r * .25, y + r * .75], [x + r, y - r * .8]], u, { c: 'green', lw: 9, wob: 2, ...o }); }
    strike(x1, y, x2, u, o = {}) { this.line([[x1, y + 2], [(x1 + x2) / 2, y - 3], [x2, y + 1]], u, { c: 'red', lw: 7, ...o }); }

    /* ---------- words ---------- */
    text(s, x, y, size, u = 1, o = {}) {
      if (u <= 0) return 0;
      if (u > .995) u = 1;
      const c = this.c; s = String(s).replace(/…/g, '...'); size *= 1.06;
      c.font = `${o.b ? 700 : 400} ${size}px ${FONT}`;
      const w = c.measureText(s).width, X = o.a === 'l' ? x : o.a === 'r' ? x - w : x - w / 2;
      if (o.hi) this.fade(this.pal.hiA, () => { const h = size * .62, Y = y + size * .12, W = (w + 16) * u; c.fillStyle = this.col('hi'); c.beginPath(); c.moveTo(X - 8, Y - h * .42); c.lineTo(X - 8 + W, Y - h * .5); c.lineTo(X - 13 + W, Y + h * .5); c.lineTo(X - 4, Y + h * .44); c.fill(); });
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = this.col(o.c);
      if (u < 1) { c.save(); c.beginPath(); c.rect(X - 10, y - size, (w + 20) * u, size * 2); c.clip(); }
      c.fillText(s, X, y);
      if (u < 1) c.restore();
      if (this.log && c.globalAlpha > .5) { const m = c.getTransform(); this.log.push({ kind: 'text', s, x: m.a * X + m.e, y: m.d * (y - size * .36) + m.f, w: m.a * w, h: m.d * size * .72, size: m.a * size }); }
      return w;
    }
    say(lines, x, y, size, u, o = {}) { const n = lines.length; lines.forEach((s, i) => this.text(s, x, y + i * size * 1.12, size, clamp(u * n - i), o)); }

    /* ---------- things ---------- */
    icon(n, x, y, k, u, o = {}) { const thin = k > 1.1 ? 1.1 / k : 1; if (u > .5) this.note('icon', x - 44 * k, y - 42 * k, 88 * k, 84 * k); this.at(x, y, k, () => ICONS[n].forEach(([pts, a, b, q]) => this.line(pts, clamp((u - a) / (b - a)), { wob: 2.5, ...q, ...o, lw: ((q && q.lw) || LW) * thin }))); }
    /* a box with one or more lines of text in it */
    card(x, y, w, h, lines, u, o = {}) {
      this.box(x, y, w, h, clamp(u * 1.8), o); lines = [].concat(lines); const fs = Math.min(...lines.map(s => this.fit(s, o.fs || 42, w - 16, o.b ?? true)));
      this.say(lines, x, y - (lines.length - 1) * fs * .56 + 3, fs, clamp(u * 1.8 - .7), { c: o.tc || o.c, b: o.b ?? true });
    }
    /* a database with its name inside */
    db(x, y, w, h, lines, u, o = {}) {
      const r = h * .13, X = w / 2, top = y - h / 2 + r, bot = y + h / 2 - r, bow = (Y, s) => Array.from({ length: 13 }, (_, i) => [x - X + w * i / 12, Y + s * Math.sin(Math.PI * i / 12) * r]);
      if (u > 0) this.fade(u * 2, () => { const c = this.c; c.fillStyle = this.col('paper'); c.fillRect(x - X, top, w, bot - top); c.beginPath(); c.ellipse(x, top, X, r, 0, 0, 7); c.ellipse(x, bot, X, r, 0, 0, 7); c.fill(); });
      if (o.fill && u > .6) this.fade(this.pal.wash * (u - .6) / .4, () => { this.c.fillStyle = this.col(o.fill); const c = this.c; c.beginPath(); c.moveTo(x - X, top); bow(top, 1).forEach(q => c.lineTo(...q)); bow(bot, 1).reverse().forEach(q => c.lineTo(...q)); c.fill(); });
      if (u > .5) this.note('box', x - X, y - h / 2, w, h);
      const v = (a, b) => clamp((u - a) / (b - a)), q = { c: o.c, wob: 3 };
      this.line(bow(top, -1), v(0, .2), q); this.line(bow(top, 1), v(.1, .3), q); this.line([[x - X, top], [x - X, bot]], v(.25, .45), q); this.line(bow(bot, 1), v(.4, .6), q); this.line([[x + X, bot], [x + X, top]], v(.5, .7), q);
      lines = [].concat(lines || []); const fs = Math.min(...lines.map(s => this.fit(s, o.fs || 42, w - 16, true)), 99); this.say(lines, x, y + r * .7 - (lines.length - 1) * fs * .56, fs, v(.55, 1), { c: o.tc || o.c, b: true });
    }
    /* a table. x, y: top left; cols: widths. o.h: header; o.ru(i): how much of row i is written; o.c(i, j): text colour;
       o.bg(i, j): [colour, amount] behind a cell; o.rh, o.fs: row height and text size */
    table(x, y, cols, rows, u, o = {}) {
      if (u <= 0) return;
      const rh = o.rh || 60, fs = o.fs || 38, w = cols.reduce((a, b) => a + b, 0), head = o.h ? 1 : 0, n = rows.length + head, h = n * rh, v = clamp(u * 2 - .8);
      this.box(x + w / 2, y + h / 2, w, h, clamp(u * 1.5), { c: o.lc, seed: 31, wob: 4 });
      for (let i = 1; i < n; i++) this.line([[x + 4, y + i * rh], [x + w - 4, y + i * rh]], clamp(u * 3 - 1 - i * .1), { lw: head && i === 1 ? 4.5 : 2.5, c: head && i === 1 ? o.lc : 'grid', wob: 2 });
      let X = x; cols.forEach((cw, j) => { if (j) this.line([[X, y + 4], [X, y + h - 4]], clamp(u * 3 - 1.4 - j * .1), { lw: 2.5, c: 'grid', wob: 2 }); X += cw; });
      const cell = (s, i, j, X, q) => { const b = i < head || (o.b && o.b(i - head, j)); this.text(s, X + 14, y + (i + .5) * rh + 2, this.fit(s, fs, cols[j] - 24, b), q, { a: 'l', b, c: i < head ? 'dim' : (o.c && o.c(i - head, j)) }); };
      if (o.h) { X = x; o.h.forEach((s, j) => { cell(s, 0, j, X, v); X += cols[j]; }); }
      rows.forEach((r, i) => { const q = o.ru ? o.ru(i) : v; if (q <= 0) return; X = x; r.forEach((s, j) => {
        const g = o.bg && o.bg(i, j); if (g && g[1] > 0) this.fade(this.pal.wash * 1.5 * g[1], () => { this.c.fillStyle = this.col(g[0]); this.c.fillRect(X + 3, y + (i + head) * rh + 3, cols[j] - 6, rh - 6); });
        if (s !== '') cell(s, i + head, j, X, clamp(q * 1.6 - j * .15)); X += cols[j]; }); });
    }
    /* a slip of paper that travels from one place to another while u goes from 0 to 1 */
    send(x1, y1, x2, y2, u, s, o = {}) {
      if (u <= 0 || (u >= 1 && !o.stay)) return;
      const e = u * u * (3 - 2 * u), x = mix(x1, x2, e), y = mix(y1, y2, e) - Math.sin(u * Math.PI) * (o.arc ?? 24), fs = o.fs || 34, w = Math.max(54, String(s || '').length * fs * .5 + 26);
      this.fade(Math.min(1, u * 8, o.stay ? 1 : (1 - u) * 8), () => { this.box(x, y, w, fs * 1.5, 1, { c: o.c || 'orange', fill: o.c || 'orange', wob: 2, seed: 7 }); if (s) { const l = this.log; this.log = null; this.text(s, x, y + 2, fs, 1, { c: o.c || 'orange', b: true }); this.log = l; } });
    }
    bubble(x, y, w, h, tx, ty, u, lines, o = {}) {
      if (u <= 0) return;
      const b = x - w / 2, r = x + w / 2, t = y - h / 2, m = y + h / 2, R = 26, left = tx < b, right = tx > r, down = ty > y && !left && !right, by = clamp(ty, t + 50, m - 50), bx = clamp(tx, b + 60, r - 60), pts = [];
      const corner = (cx, cy, a) => { for (let i = 0; i <= 4; i++) pts.push([cx + Math.cos(a + i * Math.PI / 8) * R, cy + Math.sin(a + i * Math.PI / 8) * R]); };
      if (down) pts.push([bx + 20, m], [tx, ty], [bx - 20, m]); else pts.push([bx, m]);
      corner(b + R, m - R, Math.PI / 2); if (left) pts.push([b, by + 18], [tx, ty], [b, by - 18]); corner(b + R, t + R, Math.PI); if (!down && !left && !right) pts.push([bx - 20, t], [tx, ty], [bx + 20, t]); corner(r - R, t + R, -Math.PI / 2); if (right) pts.push([r, by - 18], [tx, ty], [r, by + 18]); corner(r - R, m - R, 0); pts.push([pts[0][0], m]);
      this.note('box', b, t, w, h); this.fade(u * 3, () => { const c = this.c; c.fillStyle = this.col('paper'); c.beginPath(); pts.forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.fill(); });
      this.line(pts, clamp(u * 2), { wob: 2, lw: 5, c: o.c }); const fs = o.fs || 42; this.say(lines, x, y - (lines.length - 1) * fs * .56 + 3, fs, clamp(u * 1.8 - .8), { c: o.tc });
    }
    clock(x, y, r, u, T, label, o = {}) {
      this.note('icon', x - r, y - r, r * 2, r * 2); const c = o.c || 'red'; this.line(ring(x, y, r), clamp(u * 2), { c });
      if (u > .5) { const a = T * 1.4 - 1; this.line([[x, y], [x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7]], 1, { c, wob: 0, seed: 1 }); }
      if (label) this.text(label, x, y + r + 34, o.fs || 46, clamp(u * 2 - 1), { c, b: true });
    }
    phone(x, y, k, u, f) { this.at(x, y, k, () => { this.box(0, 0, 130, 220, u, { wob: 3 }); this.line([[-16, 92], [16, 92]], clamp(u * 2 - 1), { wob: 0 }); if (f) f(); }); }

    /* ---------- people. mood: ok, wait or glad; scarf: false for a man ---------- */
    who(x, y, k, u, mood = 'ok', scarf = true, col = 'purple') { this.note('icon', x - 56 * k, y - 80 * k, 112 * k, 118 * k); this.note('icon', x - 80 * k, y + 60 * k, 160 * k, 62 * k); this.at(x, y, k, () => {
      const v = (a, b) => clamp((u - a) / (b - a)), c = this.c, arc = (X, Y, r, a0, a1, w) => this.line(Array.from({ length: 12 }, (_, i) => { const a = mix(a0, a1, i / 11); return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; }), w, { wob: 0 });
      if (scarf) this.line([[-50, 40], [-62, -10], [-50, -62], [-10, -84], [34, -76], [60, -40], [62, 10], [54, 42]], v(.15, .5), { fill: col, fa: 1.6, wob: 3 });
      this.fade(v(0, .15), () => { c.fillStyle = this.col('paper'); c.beginPath(); c.arc(2, -14, 43, 0, 7); c.fill(); });
      this.line(ring(2, -14, 44), v(0, .3), { wob: 2 });
      if (scarf) this.line([[-42, -26], [-22, -48], [8, -50], [32, -44], [46, -22]], v(.4, .55), { wob: 3 });
      else this.line([[-42, -22], [-36, -52], [-8, -66], [26, -60], [46, -28], [20, -40], [-18, -38], [-42, -22]], v(.3, .55), { wob: 3, fill: 'ink', fa: 2.6 });
      [-14, 18].forEach(e => mood === 'glad' ? arc(e, -12, 8, Math.PI, Math.PI * 2, v(.5, .6)) : this.line([[e, -18], [e, -8]], v(.5, .6), { wob: 0, lw: 7 }));
      if (mood === 'wait') this.line([[-10, 12], [14, 9]], v(.6, .7), { wob: 1 }); else arc(2, 3, 14, .3, 2.84, v(.6, .7));
      this.line([[-16, 34], [-20, 46], [-70, 66], [-86, 130]], v(.6, .8)); this.line([[20, 34], [24, 46], [74, 66], [90, 130]], v(.8, 1));
    }); }
    sara(x, y, k, u, mood) { this.who(x, y, k, u, mood); }
    man(x, y, k, u, mood) { this.who(x, y, k, u, mood, false); }
  }
  window.DEPen = Pen;
})();
