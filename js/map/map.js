/* DataOrbit concept map (the Map tab). Data: js/map/graph-data.js. Positions and link routes: js/map/map-layout.js.
   A living network on a canvas: a soft physics simulation keeps every node drifting, sparks travel along links,
   and clicking a concept fires waves outward the way a neuron excites its neighbours (spreading activation).
   Modes: Explore, Problems (start from a business problem), Paths (playable goal walkthroughs, recordable),
   Challenge (draw the links yourself, then check). "What I know" colours nodes by your FSRS recall.
   Motion: everything eases (GSAP for camera flights, hand-written easing for the rest); prefers-reduced-motion calms it. */
(function () {
  'use strict';
  const G = window.DE_GRAPH;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const E = {
    outCubic: t => 1 - Math.pow(1 - t, 3),
    inOutCubic: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outQuad: t => 1 - (1 - t) * (1 - t)
  };
  const TYPES = {
    needs: { label: 'needs', fwd: 'needs', back: 'needed by', dash: [], arrow: true },
    part: { label: 'part of', fwd: 'is part of', back: 'contains', dash: [2, 5], arrow: true },
    feeds: { label: 'feeds', fwd: 'feeds', back: 'fed by', dash: [8, 6], arrow: true, flow: true },
    vs: { label: 'vs', fwd: 'vs', back: 'vs', dash: [11, 6], arrow: false },
    solves: { label: 'solves', fwd: 'solves', back: 'solved by', dash: [], arrow: true }
  };
  const PLAY_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
  const PAUSE_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>';
  const ORDER = ['needs', 'part', 'feeds', 'vs', 'solves'];
  const KIND_R = { lesson: 15, concept: 8, problem: 11 };
  const MIN_PX = { lesson: 6.5, problem: 5.5, concept: 3.4 };   // nodes never shrink below this on screen when zoomed out
  const nodeR = (n, k) => Math.max(n.r, MIN_PX[n.kind] / k);
  let S = null;

  const hexA = (hex, a) => {
    const h = (hex || '#888888').replace('#', '');
    const f = h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6);
    const n = parseInt(f, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a, 0, 1).toFixed(3)})`;
  };
  const strHash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const firstSentence = s => (String(s || '').match(/^.*?[.!?](\s|$)/) || [String(s || '')])[0].trim();
  const qp = (a, c, b, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;
  const Layout = window.DEMapLayout;
  const laidOut = [];   // one layout per arrangement; neither changes while the page is open, so compute each once
  const other = (e, n) => e.a === n ? e.b : e.a;

  /* ---------------- graph ---------------- */
  function build(api) {
    const nodes = [], byId = {};
    const add = n => {
      Object.assign(n, { x: 0, y: 0, vx: 0, vy: 0, ph: Math.random() * TAU, h: 0, dim: 0, fire: 0, sc: 0, rings: [], adj: [], r: KIND_R[n.kind] });
      nodes.push(n); byId[n.id] = n;
    };
    Object.values(api.byId).forEach(L => add({ id: L.id, kind: 'lesson', label: G.short[L.id] || api.T(L.title), full: api.T(L.title), en: L.title.en || String(L.title),
      c: G.aiLessons.includes(L.id) ? 'ai' : L.module, l: L.id, ord: L.order || 0, s: null, d: firstSentence(L.interview) }));
    G.concepts.forEach(c => add(Object.assign({ kind: 'concept', en: c.label }, c)));
    G.problems.forEach(p => add(Object.assign({ kind: 'problem', c: 'problem', en: p.label }, p)));
    const links = [];
    G.links.forEach(([a, t, b, s]) => {
      const A = byId[a], B = byId[b];
      if (!A || !B || !TYPES[t]) { console.warn('[map] skipped link', a, t, b); return; }
      const e = { a: A, b: B, t, s, why: (window.DE_GRAPH_WHY || {})[`${a}>${b}`] || '', hl: 0, bend: (strHash(a + b) % 2 ? 1 : -1) * 0.14, i: links.length };
      links.push(e); A.adj.push(e); B.adj.push(e);
    });
    return { nodes, byId, links };
  }

  /* ---------------- layout ----------------
     An organized grid, not a floating cloud: js/map/map-layout.js gives every node a fixed home and every link a route
     around the things in its way. Physics only adds a gentle sway and an elastic return after you drag a node away. */
  function layout() {
    const which = Math.max(0, Layout.pick(S.nodes, G.clusters, S.W, S.H - 130));   // 130: the toolbar and legend
    const laid = laidOut[which] = laidOut[which] || Layout.compute(S.nodes, S.links, G.clusters, which);
    S.cells = laid.cells;
    S.nodes.forEach(n => { [n.hx, n.hy] = laid.home[n.id]; n.side = laid.sides[n.id]; n.hang = laid.hang[n.id] || 0; });
    S.links.forEach((e, i) => { e.path = laid.paths[i]; });
    // start each node at its card's centre, so the opening animation blooms outward into the grid
    S.nodes.forEach(n => {
      const cell = S.cells[n.c];
      n.x = (cell.x0 + cell.x1) / 2 + (Math.random() - 0.5) * 40; n.y = (cell.y0 + cell.y1) / 2 + (Math.random() - 0.5) * 40;
      n.vx = n.vy = 0;
    });
  }

  /* ---------------- physics ---------------- */
  function tick(alive) {
    const N = S.nodes, now = S.now || 0;
    // sway: full at the overview, about a third at mid zoom, none when zoomed in on a subject
    const drift = S.cam ? Math.pow(clamp(0.28 / S.cam.k, 0, 1), 1.6) : 0;
    for (const n of N) {
      if (n === S.dragNode) { n.vx = n.vy = 0; continue; }
      const hx = n.pin ? n.pin.x : n.hx, hy = n.pin ? n.pin.y : n.hy;
      n.vx += (hx - n.x) * 0.045; n.vy += (hy - n.y) * 0.045;   // spring to home: an eased, slightly elastic return
      // the node you are looking at and its neighbours hold still
      const still = (S.sel || S.hover || S.path) && n.dim < 0.5;
      if (alive && !S.calm && !n.pin && !still && drift > 0.01) {
        n.vx += Math.cos(now * 0.00028 + n.ph) * 0.4 * drift;
        n.vy += Math.sin(now * 0.00034 + n.ph * 1.3) * 0.4 * drift;
      }
      n.vx *= 0.8; n.vy *= 0.8;
      if (alive && drift < 0.3 && !n.pin && Math.abs(hx - n.x) + Math.abs(hy - n.y) < 0.5 && Math.hypot(n.vx, n.vy) < 0.05) { n.vx = n.vy = 0; }
      const sp = Math.hypot(n.vx, n.vy); if (sp > 40) { n.vx *= 40 / sp; n.vy *= 40 / sp; }
      n.x += n.vx; n.y += n.vy;
    }
  }

  /* ---------------- camera ---------------- */
  const toScreen = (x, y) => [(x - S.cam.x) * S.cam.k + S.W / 2, (y - S.cam.y) * S.cam.k + S.H / 2];
  const toWorld = (sx, sy, c) => { c = c || S.cam; return [(sx - S.W / 2) / c.k + c.x, (sy - S.H / 2) / c.k + c.y]; };
  function flyTo(x, y, k, dur) {
    if (window.gsap) window.gsap.killTweensOf(S.tgt);
    k = clamp(k, 0.1, 3);
    const leftPad = sheetW('drawer') / 2, rightPad = -sheetW('panel') / 2;
    const ox = (rightPad + leftPad) / k;   // keep the subject centred in the free space between the side panels
    if (!window.gsap || dur === 0) { Object.assign(S.tgt, { x: x - ox, y, k }); return; }
    window.gsap.to(S.tgt, { x: x - ox, y, k, duration: dur || 1.2, ease: 'power3.inOut' });
  }
  // how much screen a side sheet covers right now (0 when closed or collapsed)
  function sheetW(which) {
    if (!S.root.classList.contains(which + '-open') || (which === 'drawer' && S.root.classList.contains('drawer-min'))) return 0;
    const el = S.root.querySelector('.cmap-' + which);
    return el && S.W > 900 ? el.offsetWidth + 20 : 0;
  }
  function bbox(ns) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    ns.forEach(n => { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); });
    return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }
  function fit(ns, dur, pad) {
    const b = bbox(ns), p = pad || 160;
    const freeW = S.W - sheetW('drawer') - sheetW('panel');
    flyTo(b.cx, b.cy, Math.min(freeW / (b.w + p * 2), (S.H - 130) / (b.h + p * 2), 1.6), dur);   // 130: room for the toolbar and legend
  }

  /* ---------------- effects ---------------- */
  function ring(n, a, color) { n.rings.push({ t0: S.now, a: a == null ? 1 : a, color }); }
  function spark(e, fwd, t0, dur, color, a, onArrive) {
    S.sparks.push({ e, fwd, t0, dur, color, a, onArrive, done: false });
  }
  // Spreading activation: the clicked node fires, then each wave of neighbours fires a beat later, a little weaker.
  function fire(src, depth) {
    depth = depth || 3;
    const color = S.col.cl[src.c];
    const seen = new Set([src]); let frontier = [src];
    src.fire = 1; ring(src, 1);
    const base = S.now;
    for (let d = 1; d <= depth; d++) {
      const next = [], strength = [1, 0.7, 0.42][d - 1] || 0.3;
      frontier.forEach(u => u.adj.forEach(e => {
        const v = other(e, u);
        if (seen.has(v) || !visibleNode(v)) return;
        seen.add(v); next.push(v);
        spark(e, e.a === u, base + (d - 1) * 400 + Math.random() * 90, 560, color, strength, () => { v.fire = Math.max(v.fire, strength); ring(v, strength, color); });
      }));
      frontier = next;
    }
  }
  const visibleNode = n => !S.ch || S.ch.set.has(n);

  /* ---------------- colours ---------------- */
  function readColors() {
    const cs = getComputedStyle(S.root), g = (n, d) => cs.getPropertyValue(n).trim() || d;
    S.col = {
      bg: g('--bg', '#14130f'), panel: g('--panel', '#1f1d19'), ink: g('--ink', '#f1ede5'), ink2: g('--ink-2', '#bdb6a9'), ink3: g('--ink-3', '#9d968a'),
      line: g('--line-2', '#3b3730'), accent: g('--accent', '#e8794e'), ok: g('--c-ok', '#5cc68a'), warn: g('--c-warn', '#e6b04a'), err: g('--c-err', '#ef6b6b'),
      cl: {}, lt: {}
    };
    G.clusters.forEach(c => { S.col.cl[c.id] = g('--m-' + c.id, '#888888'); });
    S.col.cl.problem = g('--m-problem', '#ef6b6b');
    Object.keys(TYPES).forEach(t => { S.col.lt[t] = g('--l-' + t, '#888888'); });
    S.col.lt.path = S.col.accent;
  }

  /* ---------------- per-frame state ---------------- */
  function focusSet() {
    if (S.ch) return S.ch.set;
    if (S.path) return new Set(S.path.nodes);
    if (S.typeFocus) { const s = new Set(); S.links.forEach(e => { if (e.t === S.typeFocus) { s.add(e.a); s.add(e.b); } }); return s; }
    const n = S.hover || S.sel;
    if (!n) return S.hoverLink ? new Set([S.hoverLink.a, S.hoverLink.b]) : null;
    const s = new Set([n]); n.adj.forEach(e => s.add(other(e, n)));
    if (S.hoverLink) { s.add(S.hoverLink.a); s.add(S.hoverLink.b); }
    return s;
  }
  function update(dt) {
    const now = S.now, f = 1 - Math.exp(-dt / 120), fd = 1 - Math.exp(-dt / 700);
    const focus = focusSet(), cur = S.hover || S.sel;
    S.chFade += ((S.ch ? 1 : 0) - S.chFade) * f;
    for (const n of S.nodes) {
      if (S.t0 != null) n.sc = E.outBack(clamp((now - S.t0 - n.delay) / 680, 0, 1));
      const hot = n === S.hover || n === S.sel || (S.path && n === S.path.nodes[S.path.i]);
      n.h += ((hot ? 1 : 0) - n.h) * f;
      n.dim += ((focus && !focus.has(n) ? 1 : 0) - n.dim) * f;
      n.fire *= (1 - fd);
      n.rings = n.rings.filter(r => now - r.t0 < 1000);
    }
    for (const e of S.links) {
      let want = 0;
      if (S.ch) want = 0;
      else if (S.typeFocus) want = e.t === S.typeFocus ? 1 : 0;
      else if (S.hoverLink) want = e === S.hoverLink ? 1 : 0;
      else if (cur) want = (e.a === cur || e.b === cur) ? 1 : 0;
      e.hl += (want - e.hl) * f;
    }
    S.sparks = S.sparks.filter(s => {
      if (now < s.t0) return true;
      const p = (now - s.t0) / s.dur;
      if (p >= 1 && !s.done) { s.done = true; s.onArrive && s.onArrive(); }
      return p < 1.25;
    });
    // ambient activity: a faint spark somewhere every second or two, so the map never sits still
    if (!S.calm && !S.ch && !(S.path && S.path.playing) && now > S.nextAmb && S.t0 != null && now - S.t0 > 2200) {
      S.nextAmb = now + 1400 + Math.random() * 1800;
      const e = S.links[(Math.random() * S.links.length) | 0];
      if (e.a.dim < 0.5 && e.b.dim < 0.5) {
        const fwd = Math.random() < 0.5, to = fwd ? e.b : e.a;
        spark(e, fwd, now, 1500, S.col.cl[(fwd ? e.a : e.b).c], 0.32, () => { to.fire = Math.max(to.fire, 0.25); });
      }
    }
  }

  /* ---------------- drawing ---------------- */
  // A line is { pts, frac, len }: its points, how far along each one is (0 to 1), and its length.
  function edgeGeom(a, b, bend) {   // a simple curve between two nodes, for lines that have no route of their own
    const dx = b.x - a.x, dy = b.y - a.y, cx = (a.x + b.x) / 2 - dy * bend, cy = (a.y + b.y) / 2 + dx * bend, pts = [];
    for (let i = 0; i <= 24; i++) pts.push([qp(a.x, cx, b.x, i / 24), qp(a.y, cy, b.y, i / 24)]);
    return Layout.measure(pts);
  }
  // A link's route, stretched to wherever its two nodes are right now (swaying, or dragged away from home).
  function linkGeom(e) {
    const { a, b, path } = e;
    if (!path || a.pin || b.pin) return edgeGeom(a, b, e.bend);
    const ax = a.x - a.hx, ay = a.y - a.hy, bx = b.x - b.hx, by = b.y - b.hy;
    if (Math.abs(ax) + Math.abs(ay) + Math.abs(bx) + Math.abs(by) < 0.6) return path;
    const pts = path.pts.map((p, i) => { const t = path.frac[i], u = 1 - t; return [p[0] + ax * u + bx * t, p[1] + ay * u + by * t]; });
    return { pts, frac: path.frac, len: path.len };
  }
  function pointAt(g, t) {
    t = clamp(t, 0, 1);
    let lo = 1, hi = g.frac.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (g.frac[m] < t) lo = m + 1; else hi = m; }
    const f0 = g.frac[lo - 1], f = (t - f0) / (g.frac[lo] - f0 || 1), p = g.pts[lo - 1], q = g.pts[lo];
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  }
  function strokeCurve(ctx, g, from, to) {
    const s = pointAt(g, from), e = pointAt(g, to);
    ctx.beginPath(); ctx.moveTo(s[0], s[1]);
    for (let i = 0; i < g.pts.length; i++) if (g.frac[i] > from && g.frac[i] < to) ctx.lineTo(g.pts[i][0], g.pts[i][1]);
    ctx.lineTo(e[0], e[1]);
    ctx.stroke();
  }
  // A notched arrowhead whose tip touches the target node, outlined in the background colour so it reads on top of
  // other lines. It points along the last stretch of the line, so it always points into the node.
  function arrowHead(ctx, g, tEnd, size, color, k) {
    const [x, y] = pointAt(g, tEnd), [qx, qy] = pointAt(g, Math.max(0, tEnd - size * 0.7 / g.len));
    const ang = Math.atan2(y - qy, x - qx), w = 0.42;
    const bx = x - Math.cos(ang) * size * 0.68, by = y - Math.sin(ang) * size * 0.68;   // the notch
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.cos(ang - w) * size, y - Math.sin(ang - w) * size);
    ctx.lineTo(bx, by);
    ctx.lineTo(x - Math.cos(ang + w) * size, y - Math.sin(ang + w) * size);
    ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 2.5 / k; ctx.strokeStyle = S.col.bg; ctx.stroke();
    ctx.fillStyle = color; ctx.fill();
    // big heads become label obstacles, so a node name never hides which way a link points
    if (size * k > 11 && S.heads) { const [sx, sy] = toScreen((x + bx) / 2, (y + by) / 2), h = size * k * 0.6; S.heads.push([sx - h, sy - h, sx + h, sy + h]); }
  }
  // A second head near the start of a link, used on links leaving the node you are looking at:
  // the far end may be off screen, so this shows "out" right where your eye is.
  function arrowNear(ctx, g, ra, size, color, k) {
    if (g.len < size * 7) return;   // a short link shows its real head already
    const t = clamp((ra + size * 2.8) / g.len, 0.05, 0.45);
    arrowHead(ctx, g, t, size, color, k);
  }
  // how far back along the curve (as a fraction) the line should stop, so it ends inside the arrowhead's notch
  const arrowBack = (g, size) => (size * 0.6) / g.len;
  // Where a link's type chip goes: as near the middle as it can be while staying on screen and off nodes and other chips.
  function chipSpot(g, k) {
    let first = null;
    for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73, 0.2, 0.8]) {
      const p = pointAt(g, t), [sx, sy] = toScreen(p[0], p[1]), box = [sx - 34, sy - 11, sx + 34, sy + 11];
      if (sx < 40 || sx > S.W - 40 || sy < 70 || sy > S.H - 70) continue;
      first = first || [p, box];
      if (S.chips.some(c => overlaps(c, box))) continue;
      if (S.nodes.some(n => { const [nx, ny] = toScreen(n.x, n.y), r = nodeR(n, k) * k + 4; return nx + r > box[0] && nx - r < box[2] && ny + r > box[1] && ny - r < box[3]; })) continue;
      S.chips.push(box); return p;
    }
    if (first) S.chips.push(first[1]);
    return first ? first[0] : pointAt(g, 0.5);
  }
  function chip(ctx, x, y, text, color, alpha, k) {
    ctx.font = `600 ${10.5 / k}px Inter, system-ui, sans-serif`;
    const w = ctx.measureText(text).width + 12 / k, h = 17 / k;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = S.col.panel; ctx.strokeStyle = color; ctx.lineWidth = 1.2 / k; ctx.setLineDash([]);
    roundRect(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 0.5 / k);
    ctx.globalAlpha = 1;
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function draw() {
    const { ctx, W, H, dpr, col, cam, now } = S, k = cam.k;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const intro = S.t0 == null ? 0 : E.outCubic(clamp((now - S.t0) / 1400, 0, 1));

    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cam.x * k), dpr * (H / 2 - cam.y * k));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // module cards: one calm rounded panel per module, tinted with its colour, with a soft light in the middle
    Object.entries(S.cells).forEach(([c, cell]) => {
      const w = cell.x1 - cell.x0, h = cell.y1 - cell.y0, a = intro * (1 - 0.85 * S.chFade);
      if (a < 0.01) return;
      const cx = (cell.x0 + cell.x1) / 2, cy = (cell.y0 + cell.y1) / 2;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7);
      g.addColorStop(0, hexA(col.cl[c], 0.075 * a)); g.addColorStop(1, hexA(col.cl[c], 0.02 * a));
      roundRect(ctx, cell.x0, cell.y0, w, h, 36);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = hexA(col.cl[c], 0.2 * a); ctx.lineWidth = 1.2 / k; ctx.setLineDash([]); ctx.stroke();
    });

    S.intro = intro;   // cluster titles are drawn in the label pass, so they take part in the overlap check

    // links
    S.heads = []; S.chips = [];
    const me = S.hover || S.sel;
    if (me && me.side === 0) {   // chips leave room for the name of the node you are looking at
      const [sx, sy] = toScreen(me.x, me.y), hw = me.label.length * 4.4 + 8, top = sy + nodeR(me, k) * k;
      S.chips.push([sx - hw, top, sx + hw, top + 32]);
    }
    const chips = [];   // drawn after every line, so no line crosses a chip
    for (const e of S.links) {
      const rev = S.t0 == null ? 0 : E.inOutCubic(clamp((now - S.t0 - Math.max(e.a.delay, e.b.delay) - 380) / 850, 0, 1));
      const show = e.chShow ? E.inOutCubic(clamp((now - e.chShow) / 900, 0, 1)) : 0;
      const vis = Math.max(rev * (1 - S.chFade), show);
      if (vis < 0.01 || e.a.sc < 0.05 || e.b.sc < 0.05) continue;
      const dimE = Math.max(e.a.dim, e.b.dim) * (1 - e.hl);
      const base = S.know ? 0.09 : 0.26;
      const cross = e.a.c !== e.b.c ? 0.14 : 1;   // links between clusters stay faint until you focus on them
      const alpha = (base * cross + 0.72 * e.hl) * (1 - 0.82 * dimE) * vis;
      if (alpha < 0.01) continue;
      const g = linkGeom(e), c = e.chShow ? col.accent : col.lt[e.t], T = TYPES[e.t];
      const tEnd = 1 - (nodeR(e.b, k) * e.b.sc + 3 / k) / g.len;
      const aSize = (7 + 17 * e.hl) / k;   // 7 px at rest, 24 px when the link is highlighted
      const lineEnd = T.arrow ? tEnd - arrowBack(g, aSize) : 1;
      ctx.globalAlpha = alpha; ctx.strokeStyle = c;
      if (e.hl > 0.05) {   // glow underlay on highlighted links
        ctx.lineWidth = (6 + 4 * e.hl) / k; ctx.globalAlpha = alpha * 0.18 * e.hl; ctx.setLineDash([]);
        strokeCurve(ctx, g, 0, vis < 1 ? vis : lineEnd);
        ctx.globalAlpha = alpha;
      }
      ctx.lineWidth = (1.1 + 1.9 * e.hl) / k;
      ctx.setLineDash(T.dash.map(v => v / k));
      ctx.lineDashOffset = T.flow && !S.calm ? -now * 0.03 / k : 0;
      strokeCurve(ctx, g, 0, vis < 1 ? vis : lineEnd);
      ctx.setLineDash([]);
      if (T.arrow && vis >= 1) {
        ctx.globalAlpha = Math.min(1, alpha * 1.25); arrowHead(ctx, g, tEnd, aSize, c, k);
        const focus = S.sel || S.hover;
        if (e.hl > 0.5 && focus === e.a) arrowNear(ctx, g, nodeR(e.a, k) * e.a.sc + 3 / k, aSize, c, k);
        ctx.globalAlpha = alpha;
      }
      if (e.hl > 0.25 || show > 0.5) {
        const [mx, my] = chipSpot(g, k);
        chips.push([mx, my, T.label, c, Math.max(e.hl, show) * (1 - 0.8 * dimE)]);
      }
      ctx.globalAlpha = 1;
    }
    chips.forEach(([x, y, text, c, a]) => {
      chip(ctx, x, y, text, c, a, k);
      const [sx, sy] = toScreen(x, y); S.heads.push([sx - 32, sy - 10, sx + 32, sy + 10]);   // names keep clear of chips too
    });

    // goal path: a glowing highway that draws itself between consecutive stops
    if (S.path) S.path.edges.forEach(pe => {
      const p = E.inOutCubic(clamp((now - pe.t0) / 900, 0, 1));
      const g = pe.link ? linkGeom(pe.link) : edgeGeom(pe.a, pe.b, 0.18), rev = pe.link && pe.link.a !== pe.a;
      const line = () => rev ? strokeCurve(ctx, g, 1 - p, 1) : strokeCurve(ctx, g, 0, p);
      ctx.strokeStyle = col.accent; ctx.setLineDash([]);
      ctx.globalAlpha = 0.18; ctx.lineWidth = 12 / k; line();
      ctx.globalAlpha = 0.95; ctx.lineWidth = 3 / k;
      if (p >= 1 && !S.calm) { ctx.setLineDash([10 / k, 8 / k]); ctx.lineDashOffset = (rev ? 1 : -1) * now * 0.04 / k; }
      line();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    });

    // challenge: links the learner drew
    if (S.ch) {
      S.ch.user.forEach(u => {
        const g = edgeGeom(u.a, u.b, 0.1), p = E.outCubic(clamp((now - u.t0) / 450, 0, 1));
        const c = u.res === 'ok' ? col.ok : u.res === 'flip' || u.res === 'type' ? col.warn : u.res === 'no' ? col.err : col.ink;
        const fade = u.res === 'no' ? 1 - 0.6 * E.outCubic(clamp((now - S.ch.checkedAt) / 1200, 0, 1)) : 1;
        ctx.globalAlpha = 0.9 * fade; ctx.strokeStyle = c; ctx.lineWidth = 2.4 / k;
        ctx.setLineDash(TYPES[u.t].dash.map(v => v / k));
        const tEnd = 1 - (nodeR(u.b, k) + 3 / k) / g.len, aSize = 18 / k;
        strokeCurve(ctx, g, 0, p * (TYPES[u.t].arrow ? tEnd - arrowBack(g, aSize) : 1));
        ctx.setLineDash([]);
        if (p >= 1 && TYPES[u.t].arrow) arrowHead(ctx, g, tEnd, aSize, c, k);
        if (p >= 1) chip(ctx, ...pointAt(g, 0.5), TYPES[u.t].label, c, fade, k);
        ctx.globalAlpha = 1;
      });
      if (S.linkDrag) {   // rubber band that sags a little, like a cable
        const a = S.linkDrag.from, [wx, wy] = S.linkDrag.w;
        const dx = wx - a.x, dy = wy - a.y, sag = Math.min(60, Math.hypot(dx, dy) * 0.15);
        ctx.strokeStyle = col.accent; ctx.lineWidth = 2.5 / k; ctx.setLineDash([6 / k, 5 / k]); ctx.lineDashOffset = -now * 0.05 / k;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + wx) / 2, (a.y + wy) / 2 + sag, wx, wy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(wx, wy, 4 / k, 0, TAU); ctx.fill();
      }
    }

    // sparks
    for (const s of S.sparks) {
      if (now < s.t0) continue;
      const p = clamp((now - s.t0) / s.dur, 0, 1), fade = p >= 1 ? 1 - clamp(((now - s.t0) / s.dur - 1) / 0.25, 0, 1) : 1;
      const vis = Math.max(s.e.a.sc, 0) * (1 - Math.max(s.e.a.dim, s.e.b.dim) * 0.85);
      if (vis < 0.05) continue;
      const g = linkGeom(s.e);
      for (let i = 5; i >= 0; i--) {
        let t = E.inOutCubic(clamp(p - i * 0.035, 0, 1)); if (!s.fwd) t = 1 - t;
        const [x, y] = pointAt(g, t);
        const r = (2.6 + 2.4 * s.a) * (1 - i * 0.14) / k;
        if (i === 0) {
          const gr = ctx.createRadialGradient(x, y, 0, x, y, r * 4.5);
          gr.addColorStop(0, hexA(s.color, 0.55 * s.a * fade * vis)); gr.addColorStop(1, hexA(s.color, 0));
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r * 4.5, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = hexA(i === 0 ? col.ink : s.color, (i === 0 ? 0.95 : 0.5 * (1 - i / 6)) * s.a * fade * vis + (i === 0 ? 0 : 0.05));
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
    }

    // nodes, dimmed first so focused ones sit on top
    const order = S.nodes.slice().sort((a, b) => (b.dim - a.dim) || (a.h - b.h));
    for (const n of order) drawNode(ctx, n, k);
    drawLabels(ctx, S.dt || 16);
  }

  function drawNode(ctx, n, k) {
    const { col, now } = S;
    const hidden = S.ch && !S.ch.set.has(n) ? S.chFade : 0;
    const sc = n.sc * (1 + 0.28 * n.h + 0.18 * n.fire) * (1 - 0.6 * hidden);
    if (sc < 0.02) return;
    const quiet = n.kind === 'problem' && S.mode !== 'problems' && n.h < 0.3 && n.dim < 0.5 && !S.sel ? 0.5 : 1;   // problems step back outside Problems mode
    const alpha = (1 - 0.86 * n.dim * (1 - hidden)) * (1 - 0.96 * hidden) * quiet;
    if (alpha < 0.01) return;
    const r = nodeR(n, k) * sc, c = col.cl[n.c];
    const m = S.know ? (n.kind === 'problem' ? undefined : S.mast[n.l]) : undefined;
    const known = S.know && n.kind !== 'problem' && m != null;
    const unknown = S.know && n.kind !== 'problem' && m == null;
    const breathe = S.calm ? 0 : Math.sin(now * 0.0012 + n.ph) * 0.06;

    // halo
    const haloA = ((S.know ? (known ? 0.15 + 0.55 * m : 0.02) : 0.16) + 0.35 * n.h + 0.55 * n.fire + breathe * 0.08) * alpha;
    const hr = r * (2.3 + 1.4 * n.h + 2.4 * n.fire + (known ? 1.2 * m : 0));
    const g = ctx.createRadialGradient(n.x, n.y, r * 0.4, n.x, n.y, hr);
    g.addColorStop(0, hexA(c, haloA)); g.addColorStop(1, hexA(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, hr, 0, TAU); ctx.fill();

    // "What I know" stays lit: while the toggle is on, every node you know keeps a breathing glow in its
    // strength colour and sends out a slow sonar ring, so what you know stays visible at a glance.
    if (known) {
      const kc = m >= 0.7 ? col.ok : m >= 0.4 ? col.warn : col.err;
      const pulse = S.calm ? 0.6 : 0.5 + 0.5 * Math.sin(now * 0.0028 + n.ph * 2);
      const gr = r * (2.4 + 1.8 * pulse) + 6 / k;
      const ga = (0.2 + 0.35 * m) * (0.55 + 0.45 * pulse) * alpha;
      const kg = ctx.createRadialGradient(n.x, n.y, r * 0.6, n.x, n.y, gr);
      kg.addColorStop(0, hexA(kc, ga)); kg.addColorStop(1, hexA(kc, 0));
      ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(n.x, n.y, gr, 0, TAU); ctx.fill();
      if (!S.calm) {
        const per = 2800, ph = ((now + n.ph * 900) % per) / per;
        ctx.strokeStyle = hexA(kc, (1 - ph) * (1 - ph) * (0.35 + 0.4 * m) * alpha);
        ctx.lineWidth = (2 * (1 - ph) + 0.5) / k;
        ctx.beginPath(); ctx.arc(n.x, n.y, r + (5 + 26 * E.outCubic(ph)) / k, 0, TAU); ctx.stroke();
      }
    }

    // firing rings
    n.rings.forEach(rg => {
      const p = (now - rg.t0) / 1000, ep = E.outCubic(p);
      ctx.strokeStyle = hexA(rg.color || c, (1 - p) * (1 - p) * rg.a * alpha);
      ctx.lineWidth = (2.4 * (1 - p) + 0.4) / k;
      ctx.beginPath(); ctx.arc(n.x, n.y, r + (6 + 38 * ep) / k * (n.kind === 'lesson' ? 1.2 : 1), 0, TAU); ctx.stroke();
    });

    ctx.globalAlpha = alpha * (unknown ? 0.5 : 1);
    if (n.kind === 'problem') {
      ctx.beginPath(); ctx.moveTo(n.x, n.y - r * 1.25); ctx.lineTo(n.x + r * 1.25, n.y); ctx.lineTo(n.x, n.y + r * 1.25); ctx.lineTo(n.x - r * 1.25, n.y); ctx.closePath();
      ctx.fillStyle = hexA(c, 0.18 + 0.3 * n.h); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2 / k; ctx.stroke();
    } else if (n.kind === 'lesson') {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = hexA('#ffffff', 0.22); ctx.beginPath(); ctx.arc(n.x - r * 0.3, n.y - r * 0.3, r * 0.42, 0, TAU); ctx.fill();
      ctx.strokeStyle = col.panel; ctx.lineWidth = 2 / k; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, TAU); ctx.stroke();
    } else {
      ctx.fillStyle = col.panel; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 2.2 / k; ctx.stroke();
      ctx.fillStyle = hexA(c, 0.35 + 0.4 * n.fire); ctx.beginPath(); ctx.arc(n.x, n.y, r * 0.42, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = alpha;

    // "What I know": a ring that fills with how much you still remember; dashed = not started yet
    if (S.know && n.kind !== 'problem') {
      const rr = r + 4.5 / k;
      ctx.lineWidth = 2.6 / k;
      if (known) {
        ctx.strokeStyle = hexA(col.ink3, 0.25); ctx.beginPath(); ctx.arc(n.x, n.y, rr, 0, TAU); ctx.stroke();
        const shown = m * E.outCubic(clamp((now - S.knowT) / 1100, 0, 1));
        ctx.strokeStyle = m >= 0.7 ? col.ok : m >= 0.4 ? col.warn : col.err;
        ctx.beginPath(); ctx.arc(n.x, n.y, rr, -Math.PI / 2, -Math.PI / 2 + TAU * shown); ctx.stroke();
      } else {
        ctx.strokeStyle = hexA(col.ink3, 0.55); ctx.setLineDash([2.5 / k, 3.5 / k]);
        ctx.beginPath(); ctx.arc(n.x, n.y, rr, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      }
    }

    ctx.globalAlpha = 1;
    n.drawR = n.kind === 'problem' ? r * 1.25 : r; n.drawA = alpha * clamp(n.sc, 0, 1);   // read by the label pass
  }

  /* ---------------- labels ----------------
     Labels are placed in screen space after the nodes, most important first. Each label tries four spots
     (below, right, left, above) and is skipped if it would overlap a label already placed or another node.
     Every label must also stay inside its own module card (or the problems column): if one line is too wide it
     wraps onto two, and text eases from 10 px when zoomed out up to full size when zoomed in. A label that still
     does not fit waits for you to zoom in. Skipped labels fade out instead of popping, and a label that was showing
     gets a small priority bonus, so labels don't flicker while the nodes drift. */
  const LBL = {
    lesson: { size: 13, weight: 650 }, concept: { size: 11.5, weight: 500 }, problem: { size: 12, weight: 600 }
  };
  const labelSize = (n, k) => clamp(LBL[n.kind].size * (0.78 + 0.32 * k), 10, LBL[n.kind].size + 1);
  function labelFont(n, hot, size) { const s = LBL[n.kind]; return `${hot ? 700 : s.weight} ${(size || s.size).toFixed(1)}px Inter, system-ui, sans-serif`; }
  // one-line and two-line versions of a label (split at the space nearest the middle), measured at the given size
  function labelShapes(ctx, n, size) {
    const key = n.label + '|' + size.toFixed(1);
    if (n._shapeKey === key) return n._shapes;
    ctx.font = labelFont(n, true, size);
    const one = [n.label], shapes = [[one, ctx.measureText(n.label).width]];
    const sp = [...n.label.matchAll(/ /g)].map(m => m.index);
    if (sp.length) {
      const mid = n.label.length / 2, at = sp.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a);
      const two = [n.label.slice(0, at), n.label.slice(at + 1)];
      shapes.push([two, Math.max(...two.map(t => ctx.measureText(t).width))]);
    }
    n._shapeKey = key; n._shapes = shapes;
    return shapes;
  }
  function boxOf(n) {   // the card a node lives in, in screen space, inset so labels keep a margin from the border
    const cell = S.cells[n.c]; if (!cell) return null;
    const [x0, y0] = toScreen(cell.x0, cell.y0), [x1, y1] = toScreen(cell.x1, cell.y1), m = 6;
    return [x0 + m, y0 + m, x1 - m, y1 - m];
  }
  const inside = (r, b) => !b || (r[0] >= b[0] && r[1] >= b[1] && r[2] <= b[2] && r[3] <= b[3]);
  const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  function drawLabels(ctx, dt) {
    const { col, dpr } = S, k = S.cam.k;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const focusOn = !!(S.hover || S.sel || S.path || S.ch || S.typeFocus);
    const cand = [];
    for (const n of S.nodes) {
      n.lblT = 0;
      if (!n.drawA || n.drawA < 0.08) continue;
      const inFocus = focusOn && n.dim < 0.5;
      let pri = -1;
      if (n.h > 0.3) pri = 100;
      else if (focusOn) pri = inFocus ? (n.kind === 'lesson' ? 70 : 60) : -1;   // while focusing, only the focused group is named
      else if (n.kind === 'lesson') pri = 40;   // always a candidate; the overlap check decides what fits
      else if (n.kind === 'problem') pri = 30;
      else if (n.kind === 'concept' && k > 0.55) pri = 20;
      if (pri < 0) continue;
      cand.push([pri + (n.lblOn ? 4 : 0), n]);
    }
    cand.sort((a, b) => b[0] - a[0]);
    const obstacles = [];
    for (const n of S.nodes) {
      if (!n.drawA || n.drawA < 0.3) continue;
      const [x, y] = toScreen(n.x, n.y), r = n.drawR * k + 1.5;
      obstacles.push([x - r, y - r, x + r, y + r, n]);
    }
    const HEAD = { kind: 'head' };
    (S.heads || []).forEach(h => obstacles.push([h[0], h[1], h[2], h[3], HEAD]));
    const placed = [];
    // module titles first: top-left inside each card, they claim their space before any node label
    const titles = [];
    const ta = 0.9 * (S.intro || 0) * (1 - S.chFade);
    if (ta > 0.02) {
      ctx.font = '700 13px Inter, system-ui, sans-serif';
      Object.entries(S.cells).forEach(([c, cell]) => {
        const text = cell.label.toUpperCase();
        const [sx, sy] = toScreen(cell.x0, cell.y0), pad = Math.max(12, 30 * k);
        // the title shrinks to fit its card at overview zoom, so it never runs into the next module;
        // if it would have to go below 10 px on one line, it wraps onto two lines instead (never cut off)
        const room = (cell.x1 - cell.x0) * k - pad * 2, wOf = s => ctx.measureText(s).width + s.length * 1.6;
        let lines = [text];
        const sp = [...text.matchAll(/ /g)].map(m => m.index);
        if (sp.length && wOf(text) * 10 / 13 > room) {
          const mid = text.length / 2, at = sp.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a);
          lines = [text.slice(0, at), text.slice(at + 1)];
        }
        const w13 = Math.max(...lines.map(wOf));
        const size = clamp(Math.min(13 * room / w13, 11 + 5 * k), 8.5, 16), w = w13 * size / 13 + 8;   // grows a little as you zoom in
        const tall = size * 1.3 * lines.length + size * 0.3;
        // on a small screen the strip above the first nodes is thinner than the title, so the title moves up
        // and sits across the card's top edge, like the name on a form, instead of covering them
        const first = obstacles.reduce((m, o) => o[4].c === c && o[0] < sx + pad + w && o[2] > sx + pad ? Math.min(m, o[1]) : m, Infinity);
        const ty = Math.min(sy + pad, Math.max(first - tall - 2, sy - tall + 4)), rect = [sx + pad, ty, sx + pad + w, ty + tall];
        titles.push([rect, lines, c, size, ty < sy]); placed.push(rect);
      });
    }
    const spotsFor = (n, x, y, r, w, h, gap) => [
      [x - w / 2, y + r + gap + drop(n, r)], [x + r + gap, y - h / 2], [x - r - gap - w, y - h / 2], [x - w / 2, y - r - gap - h],
      [x - w / 2, y + r + gap]   // 4: right under the node, even if that hides a concept of its own
    ];
    // Labels below or above a node may slide sideways to stay inside the card (a node near the card's edge
    // would otherwise lose its name), as long as the label still sits under or over the node.
    const slide = (si, lx, w, x, r, box) => {
      if (!box || si === 1 || si === 2) return lx;
      const lo = Math.max(box[0], x + r - w + 4), hi = Math.min(box[2] - w, x - r - 4);
      return lo <= hi ? clamp(lx, lo, hi) : lx;
    };
    // Zoomed out, a lesson's name moves from under its dot to under its whole orbit, so it never hides its own concepts.
    const drop = (n, r) => n.hang > 0 && n.h < 0.3 ? clamp((0.62 - k) / 0.2, 0, 1) * Math.max(0, n.hang * k + 5 - r) : 0;
    const tryPlace = (n, x, y, r, size, lh, box, order, opts) => {
      for (const [lines, tw] of labelShapes(ctx, n, size)) {   // one line first; two lines only if one line fits nowhere
        const w = tw + 14, h = lines.length * lh + 8, spots = spotsFor(n, x, y, r, w, h, 5);
        for (const si of order) {
          const ly = spots[si][1], lx = slide(si, spots[si][0], w, x, r, box), dx = lx - spots[si][0];
          // a label already showing in this spot gets a few pixels of slack, so drift alone never flips it off and on
          const ins = n.lblOn && si === n.lblPos ? 5 : 0, rect = [lx + ins, ly + ins, lx + w - ins, ly + h - ins];
          if (rect[2] < 0 || rect[0] > S.W || rect[3] < 0 || rect[1] > S.H) continue;
          if (!inside([lx, ly, lx + w, ly + h], box)) continue;   // never spill out of the card
          if (placed.some(p => overlaps(p, rect))) continue;
          // lesson names may cover a small concept dot; nothing may cover a lesson or a problem
          if (obstacles.some(o => o[4] !== n && (!opts.heads || o[4].kind !== 'head') && (n.kind !== 'lesson' || o[4].kind !== 'concept') && overlaps(o, rect))) continue;
          return { si, lines, w, h, dx };
        }
      }
      return null;
    };
    for (const [pri, n] of cand) {
      const [x, y] = toScreen(n.x, n.y), r = n.drawR * k;
      const size = labelSize(n, k), lh = size * 1.25, box = boxOf(n);
      // preferred spot first: the side facing away from the lesson (js/map/map-layout.js), then the others
      const pref = [n.side, ...(n.side === 0 ? [3, 1, 2] : n.side === 3 ? [0, 1, 2] : [3, 0, 3 - n.side])];
      if (n.kind === 'lesson') pref.push(4);
      // keep the current spot so names don't jump around, unless the zoom has changed enough to choose again
      const settled = Math.abs(S.tgt.k / k - 1) < 0.01, stale = settled && n.lblK && Math.abs(n.lblK / k - 1) > 0.12;
      if (stale || !n.lblK) n.lblK = k;
      const order = (n.lblPos != null && !stale ? [n.lblPos, ...pref] : pref).filter((v, i, a) => a.indexOf(v) === i);
      const named = pri >= 60;   // hovered, selected, or part of the group you are focusing on: these must be named
      let got = tryPlace(n, x, y, r, size, lh, box, order, {});
      // a focused node may let its label sit over an arrowhead rather than go unnamed
      if (!got && named) got = tryPlace(n, x, y, r, size, lh, box, order, { heads: true });
      if (!got && named) {   // last resort: whichever spot covers the least of the names already placed, slid inside the card
        let least = Infinity;
        for (const [lines, tw] of labelShapes(ctx, n, size)) for (const si of pref) {
          const w = tw + 14, h = lines.length * lh + 8, sp = spotsFor(n, x, y, r, w, h, 5)[si];
          const lx = box ? clamp(sp[0], box[0], Math.max(box[0], box[2] - w)) : sp[0], ly = sp[1];
          const hidden = placed.reduce((s, p) => s + Math.max(0, Math.min(p[2], lx + w) - Math.max(p[0], lx)) * Math.max(0, Math.min(p[3], ly + h) - Math.max(p[1], ly)), 0)
            + obstacles.reduce((s, o) => s + (o[4].dim < 0.5 && overlaps(o, [lx, ly, lx + w, ly + h]) ? w * h : 0), 0);   // and stay off the nodes in focus
          if (hidden < least - 1) { least = hidden; got = { si, lines, w, h, dx: lx - sp[0] }; }
        }
      }
      // minimum dwell: a label that just appeared stays at least 1.5 s, one that just hid stays hidden 0.8 s
      if (!got && n.lblOn && S.now - n.lblSince < 1500 && n.lblRect) got = { si: n.lblPos, lines: n.lblLines, w: n.lblRect[2], h: n.lblRect[3], dx: n.lblDx || 0 };
      if (got && !n.lblOn && S.now - (n.lblSince || -1e9) < 800 && !named) got = null;
      if (!got) continue;
      const sp = spotsFor(n, x, y, r, got.w, got.h, 5)[got.si], lx = sp[0] + got.dx, ly = sp[1];
      n.lblRect = [lx, ly, got.w, got.h]; n.lblPos = got.si; n.lblDx = got.dx; n.lblLines = got.lines; n.lblSize = size; n.lblT = 1;
      placed.push([lx - 3, ly - 2, lx + got.w + 3, ly + got.h + 2]);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 12.5px Inter, system-ui, sans-serif';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1.6px';
    titles.forEach(([r, lines, c, size, across]) => {
      if (across) { ctx.globalAlpha = ta; ctx.fillStyle = S.col.bg; ctx.fillRect(r[0] - 4, r[1], r[2] - r[0] + 2, r[3] - r[1]); }
      ctx.font = `700 ${size.toFixed(1)}px Inter, system-ui, sans-serif`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = (1.6 * size / 13).toFixed(2) + 'px';
      ctx.globalAlpha = ta; ctx.fillStyle = S.col.cl[c];
      ctx.textAlign = 'left';
      lines.forEach((t, i) => ctx.fillText(t, r[0], r[1] + size * 0.8 + i * size * 1.3));
    });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    const f = 1 - Math.exp(-dt / 140);
    for (const n of S.nodes) {
      n.lblA = (n.lblA || 0) + (n.lblT - (n.lblA || 0)) * f;
      if ((n.lblT === 1) !== !!n.lblOn) n.lblSince = S.now;
      n.lblOn = n.lblT === 1;
      if (n.lblA < 0.02 || !n.lblRect) continue;
      // keep the faded label glued to its node while it fades out
      const [x, y] = toScreen(n.x, n.y), r = n.drawR * k, [, , w, h] = n.lblRect, gap = 5;
      const spot0 = spotsFor(n, x, y, r, w, h, gap)[n.lblPos || 0];
      const spot = [spot0[0] + (n.lblDx || 0), spot0[1]];
      const a = n.lblA * Math.max(n.drawA, n.h > 0.3 ? 1 : 0);
      const hot = n.h > 0.3, c = S.col.cl[n.c];
      ctx.globalAlpha = a;
      ctx.fillStyle = hexA(col.bg, hot ? 0.92 : 0.72);
      const lines = n.lblLines || [n.label], size = n.lblSize || LBL[n.kind].size, lh = size * 1.25;
      roundRect(ctx, spot[0], spot[1], w, h, Math.min(h / 2, 11)); ctx.fill();
      if (hot || n === S.sel) { ctx.strokeStyle = hexA(c, 0.9); ctx.lineWidth = 1.2; ctx.stroke(); }
      ctx.font = labelFont(n, hot, size);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = n.kind === 'problem' ? c : n.kind === 'concept' && !hot ? col.ink2 : col.ink;
      const top = spot[1] + h / 2 - (lines.length - 1) * lh / 2 + 0.5;
      lines.forEach((t, i) => ctx.fillText(t, spot[0] + w / 2, top + i * lh));
    }
    ctx.globalAlpha = 1;
  }

  /* ---------------- loop ---------------- */
  function frame(ts) {
    if (!S) return;
    step(ts + (S.off || 0));
    S.raf = requestAnimationFrame(frame);
  }
  // Test hook: run the animation forward without a visible tab (background pages get no animation frames).
  function advance(ms) {
    if (!S) return;
    let t = performance.now() + (S.off || 0);
    const t0 = t;
    for (const end = t + ms; t < end;) { t += 16; step(t); }
    // GSAP tweens on the camera are time-based; snap the camera to where they would end.
    if (window.gsap) { window.gsap.getTweensOf(S.tgt).forEach(tw => tw.progress(1)); }
    for (let i = 0; i < 60; i++) { t += 16; step(t); }
    S.off = (S.off || 0) + (t - t0);   // later real frames continue from the simulated clock
    S.last = null;
  }
  function step(ts) {
    const dt = clamp(ts - (S.last || ts), 0, 50); S.last = ts; S.now = ts; S.dt = dt;
    if (S.t0 == null) { S.t0 = ts; }
    tick(true);
    const f = 1 - Math.exp(-dt / 110);
    S.cam.x += (S.tgt.x - S.cam.x) * f; S.cam.y += (S.tgt.y - S.cam.y) * f; S.cam.k += (S.tgt.k - S.cam.k) * f;
    update(dt);
    draw();
  }

  /* ---------------- hit testing and pointer ---------------- */
  function hit(sx, sy) {
    const [wx, wy] = toWorld(sx, sy);
    let best = null, bd = Infinity;
    for (const n of S.nodes) {
      if (!visibleNode(n) || n.sc < 0.5) continue;
      const d = Math.hypot(n.x - wx, n.y - wy), lim = nodeR(n, S.cam.k) * (1 + 0.28 * n.h) + 8 / S.cam.k;
      if (d < lim && d < bd) { best = n; bd = d; }
    }
    return best;
  }
  // The line under the pointer. With a concept selected only its own lines count, because the others are faded out.
  function hitLink(sx, sy) {
    if (S.ch || S.path) return null;
    const [wx, wy] = toWorld(sx, sy), lim = 7 / S.cam.k;
    let best = null, bd = lim;
    for (const e of S.sel ? S.sel.adj : S.typeFocus ? S.links.filter(l => l.t === S.typeFocus) : S.links) {
      if (!visibleNode(e.a) || !visibleNode(e.b)) continue;
      const p = linkGeom(e).pts;
      for (let i = 1; i < p.length; i++) {
        const [x1, y1] = p[i - 1], dx = p[i][0] - x1, dy = p[i][1] - y1, t = clamp(((wx - x1) * dx + (wy - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const d = Math.hypot(x1 + dx * t - wx, y1 + dy * t - wy); if (d < bd) { bd = d; best = e; }
      }
    }
    return best;
  }
  function wirePointer() {
    const cv = S.cv;
    let down = null, pinch = null;
    const fingers = new Map();   // pointer id -> where it is
    const pos = ev => { const r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    cv.addEventListener('pointerdown', ev => {
      if (ev.button !== 0) return;
      cv.setPointerCapture(ev.pointerId);
      const [sx, sy] = pos(ev), n = hit(sx, sy);
      fingers.set(ev.pointerId, [sx, sy]);
      if (fingers.size === 2) {   // a second finger: what the first one started is off, and the two of them zoom
        const [a, b] = [...fingers.values()];
        if (window.gsap) window.gsap.killTweensOf(S.tgt);
        if (S.dragNode) S.dragNode.vx = S.dragNode.vy = 0;
        down = null; S.dragNode = S.linkDrag = S.hover = null; cv.classList.remove('grabbing');
        pinch = { d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), k: S.tgt.k, at: toWorld((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, S.tgt) };
        return;
      }
      if (fingers.size > 2) return;
      down = { sx, sy, n, moved: false, cam: { x: S.tgt.x, y: S.tgt.y } };
      if (window.gsap) window.gsap.killTweensOf(S.tgt);
      if (S.ch && n && !S.ch.checked) { S.linkDrag = { from: n, w: toWorld(sx, sy) }; hidePicker(); }
    });
    cv.addEventListener('pointermove', ev => {
      const [sx, sy] = pos(ev);
      if (fingers.has(ev.pointerId)) fingers.set(ev.pointerId, [sx, sy]);
      if (pinch) {   // the spot between the fingers stays between them
        const [a, b] = [...fingers.values()], k = clamp(pinch.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, 0.1, 3);
        S.tgt.k = k; S.tgt.x = pinch.at[0] - ((a[0] + b[0]) / 2 - S.W / 2) / k; S.tgt.y = pinch.at[1] - ((a[1] + b[1]) / 2 - S.H / 2) / k;
        return;
      }
      if (down) {
        if (Math.hypot(sx - down.sx, sy - down.sy) > 4) down.moved = true;
        if (S.linkDrag) { S.linkDrag.w = toWorld(sx, sy); const m = hit(sx, sy); S.hover = m && m !== S.linkDrag.from ? m : null; return; }
        if (down.n && down.moved && !S.path) {   // drag a node; its neighbours follow on their springs
          S.dragNode = down.n; const [wx, wy] = toWorld(sx, sy); down.n.x = wx; down.n.y = wy; return;
        }
        if (!down.n && down.moved) { S.tgt.x = down.cam.x - (sx - down.sx) / S.tgt.k; S.tgt.y = down.cam.y - (sy - down.sy) / S.tgt.k; cv.classList.add('grabbing'); }
        return;
      }
      const n = hit(sx, sy);
      const line = n ? null : hitLink(sx, sy);
      if (n !== S.hover) { S.hover = n; if (n) ring(n, 0.5); }
      if (!S.ch) S.hoverLink = line || (n ? null : S.openLink);
      cv.style.cursor = n || line ? 'pointer' : '';
    });
    // a finger leaves: with one left, that one goes on moving the map
    const lift = ev => {
      fingers.delete(ev.pointerId);
      if (!pinch) return;
      if (fingers.size >= 2) return;
      pinch = null;
      const [f] = fingers.values(); if (f) down = { sx: f[0], sy: f[1], n: null, moved: true, cam: { x: S.tgt.x, y: S.tgt.y } };
    };
    const end = ev => {
      const zoomed = pinch; lift(ev);
      if (!down || zoomed) return;
      const [sx, sy] = pos(ev);
      cv.classList.remove('grabbing');
      if (S.linkDrag) {
        const to = hit(sx, sy), from = S.linkDrag.from;
        S.linkDrag = null; S.hover = null;
        if (to && to !== from && S.ch.set.has(to)) showPicker(from, to);
        down = null; return;
      }
      if (S.dragNode) { S.dragNode.vx = S.dragNode.vy = 0; S.dragNode = null; down = null; return; }
      if (!down.moved) {
        const line = down.n ? null : hitLink(sx, sy);
        if (down.n) select(down.n, true);
        else if (line) selectLink(line);
        else if (!S.ch) deselect();
      }
      down = null;
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', ev => { down = null; lift(ev); S.linkDrag = null; S.dragNode = null; });
    cv.addEventListener('pointerleave', () => { if (!down) { S.hover = null; S.hoverLink = S.openLink; } });
    cv.addEventListener('dblclick', ev => { const [sx, sy] = pos(ev), n = hit(sx, sy); if (n && !S.ch) { const h = lessonHref(n); if (h) location.hash = h; } });
    cv.addEventListener('wheel', ev => {
      ev.preventDefault();
      if (window.gsap) window.gsap.killTweensOf(S.tgt);
      const [sx, sy] = pos(ev);
      const [wx, wy] = toWorld(sx, sy, S.tgt);
      const nk = clamp(S.tgt.k * Math.exp(-ev.deltaY * 0.0016), 0.1, 3);
      S.tgt.k = nk; S.tgt.x = wx - (sx - S.W / 2) / nk; S.tgt.y = wy - (sy - S.H / 2) / nk;
    }, { passive: false });
  }

  /* ---------------- DOM shell ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = sel => S.root.querySelector(sel);
  function lessonHref(n) {
    if (n.kind === 'lesson') return `#/lesson/${n.id}`;
    if (n.kind === 'concept' && n.l) return window.DE_GRAPH.hrefOf(n);
    return null;
  }
  const dashSvg = t => `<svg width="34" height="10" aria-hidden="true"><line x1="2" y1="5" x2="${TYPES[t].arrow ? 26 : 32}" y2="5" stroke="var(--l-${t})" stroke-width="2" stroke-linecap="round" stroke-dasharray="${TYPES[t].dash.join(' ')}"/>${TYPES[t].arrow ? `<path d="M26 1.5 32 5l-6 3.5z" fill="var(--l-${t})"/>` : ''}</svg>`;

  function shell() {
    S.root.innerHTML = `
      <canvas class="cmap-canvas" aria-label="Concept map of data engineering and AI. Use the panels to explore it as text."></canvas>
      <div class="cmap-bar glass" role="toolbar" aria-label="Map controls">
        ${S.api.from ? `<a class="cmap-icon cmap-back" data-up href="${esc(S.api.from.href)}" title="Back to ${esc(S.api.from.label)}" aria-label="Back to ${esc(S.api.from.label)}">${S.api.icon('back', 16)}</a>` : ''}
        <div class="cmap-modes" role="tablist">
          ${[['explore', 'Explore'], ['problems', 'Problems'], ['paths', 'Paths'], ['challenge', 'Challenge']].map(([m, l]) => `<button role="tab" data-mode="${m}" aria-selected="false">${l}</button>`).join('')}
          <i class="cmap-modes-ink" aria-hidden="true"></i>
        </div>
        <div class="cmap-search"><input type="search" placeholder="Find" aria-label="Find a concept" autocomplete="off"><div class="cmap-results" hidden></div></div>
        <button class="cmap-toggle" data-act="know" aria-pressed="false" title="Colour nodes by how well you remember them"><span class="sw" aria-hidden="true"></span>What I know</button>
        <button class="cmap-icon" data-act="fit" title="Show everything" aria-label="Show everything"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
        <button class="cmap-icon" data-act="focus" title="Focus mode for recording (F)" aria-label="Focus mode"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/></svg></button>
      </div>
      <aside class="cmap-drawer glass sheet"><div class="sheet-body" aria-live="polite"></div><div class="sheet-grip" role="separator" aria-orientation="vertical" aria-label="Drag to resize the list" title="Drag to resize · double-click to reset"></div><button class="sheet-min" data-act="drawer-min" aria-label="Hide the list" title="Hide the list"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button></aside>
      <aside class="cmap-panel glass sheet"><div class="sheet-body" aria-live="polite"></div><div class="sheet-grip" role="separator" aria-orientation="vertical" aria-label="Drag to resize the details" title="Drag to resize · double-click to reset"></div></aside>
      <div class="cmap-legend glass">
        <div class="lg-types">${ORDER.map(t => `<button data-type="${t}" title="Highlight every '${TYPES[t].label}' link">${dashSvg(t)}<span>${TYPES[t].label}</span></button>`).join('')}</div>
        <div class="lg-know" hidden><span><i class="k-ok"></i>strong</span><span><i class="k-warn"></i>fading</span><span><i class="k-err"></i>weak</span><span><i class="k-none"></i>not started</span></div>
      </div>
      <div class="cmap-caption" hidden></div>
      <div class="cmap-picker glass" hidden></div>
      <div class="cmap-hint">${matchMedia('(pointer: coarse)').matches ? 'Drag to move around · two fingers to zoom · tap any concept or line' : 'Drag to move around · scroll to zoom · click any concept or line'}</div>
      <button class="cmap-exitfocus" hidden>Exit focus (F)</button>`;
    S.cv = $('.cmap-canvas'); S.ctx = S.cv.getContext('2d');
    S.root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));
    S.root.querySelectorAll('.lg-types button').forEach(b => b.onclick = () => toggleType(b.dataset.type));
    $('[data-act="know"]').onclick = toggleKnow;
    $('[data-act="fit"]').onclick = () => { deselect(); fit(visibleNodes(), 1.3); };
    $('[data-act="focus"]').onclick = toggleFocus;
    $('.cmap-exitfocus').onclick = toggleFocus;
    $('[data-act="drawer-min"]').onclick = () => { S.root.classList.toggle('drawer-min'); };
    wireSheets();
    wireSearch();
    S.hintTimer = setTimeout(() => { const h = $('.cmap-hint'); if (h) h.classList.add('gone'); }, 7000);
  }
  const visibleNodes = () => S.nodes.filter(visibleNode);

  /* Side sheets: drag the inner edge to resize (remembered), double-click it to reset. */
  const SHEET = { drawer: { def: 420, min: 340, v: '--dw' }, panel: { def: 440, min: 360, v: '--pw' } };
  function wireSheets() {
    const saved = S.api.store.get('mapSheets', {});
    Object.entries(SHEET).forEach(([which, cfg]) => {
      const el = S.root.querySelector('.cmap-' + which), grip = el.querySelector('.sheet-grip');
      const set = w => { const max = Math.min(680, S.W * 0.46); w = clamp(w, cfg.min, Math.max(cfg.min, max)); S.root.style.setProperty(cfg.v, w + 'px'); return w; };
      if (saved[which]) set(saved[which]);
      grip.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); grip.setPointerCapture(e.pointerId);
        const x0 = e.clientX, w0 = el.offsetWidth, sign = which === 'drawer' ? 1 : -1;
        S.root.classList.add('sheet-resizing');
        const move = ev => set(w0 + (ev.clientX - x0) * sign);
        const up = () => {
          grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up);
          S.root.classList.remove('sheet-resizing');
          const all = S.api.store.get('mapSheets', {}); all[which] = el.offsetWidth; S.api.store.set('mapSheets', all);
        };
        grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
      });
      grip.addEventListener('dblclick', () => { set(cfg.def); const all = S.api.store.get('mapSheets', {}); delete all[which]; S.api.store.set('mapSheets', all); });
    });
  }

  function moveInk() {   // the sliding highlight under the active mode tab
    const on = $(`[data-mode="${S.mode}"]`), ink = $('.cmap-modes-ink');
    if (!on || !ink) return;
    ink.style.width = on.offsetWidth + 'px'; ink.style.transform = `translateX(${on.offsetLeft - 4}px)`;
  }

  function setMode(m) {
    if (S.mode === m && m !== 'explore') return;
    stopPath(); endChallenge(); S.typeFocus = null; syncLegend();
    S.mode = m;
    S.root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === m));
    moveInk();
    const dr = $('.cmap-drawer .sheet-body');
    $('.cmap-drawer').classList.remove('ch-active');
    if (m === 'explore') { S.root.classList.remove('drawer-open'); dr.innerHTML = ''; return; }
    S.root.classList.remove('drawer-min');
    deselect();
    S.root.classList.add('drawer-open');
    if (m === 'problems') {
      dr.innerHTML = `<h2>Start from a problem</h2><p class="dr-sub">Real engineers start from what hurts. Pick one to see what fixes it.</p>
        <div class="dr-list">${G.problems.map((p, i) => `<button class="dr-card" data-node="${p.id}" style="--d:${i * 45}ms"><b>${esc(p.label)}</b><span>${esc(p.d)}</span></button>`).join('')}</div>`;
      dr.querySelectorAll('[data-node]').forEach(b => b.onclick = () => { dr.querySelectorAll('.dr-card').forEach(x => x.classList.toggle('on', x === b)); select(S.byId[b.dataset.node], true); });
    } else if (m === 'paths') {
      dr.innerHTML = `<h2>Goal paths</h2><p class="dr-sub">Pick something to build. The map walks you through it, one concept at a time. Press F for a clean screen to record.</p>
        <div class="dr-list">${G.goals.map((g, i) => `<button class="dr-card goal" data-goal="${g.id}" style="--d:${i * 60}ms"><b>${esc(g.title)}</b><span>${esc(g.why)}</span><ol class="dr-stops">${g.path.map(([id]) => `<li>${esc(S.byId[id] ? S.byId[id].label : id)}</li>`).join('')}</ol><em><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>Play · ${g.path.length} stops</em></button>`).join('')}</div>`;
      dr.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => playGoal(G.goals.find(g => g.id === b.dataset.goal)));
    } else if (m === 'challenge') {
      const best = S.api.store.get('mapch', {});
      dr.innerHTML = `<h2>Build it yourself</h2><p class="dr-sub">A few concepts, no links. Drag from one to another and say how they relate. Drawing the map yourself is what makes it stick.</p>
        <div class="dr-list">${G.challenges.map((c, i) => `<button class="dr-card" data-ch="${c.id}" style="--d:${i * 60}ms"><b>${esc(c.title)}</b><span>${c.nodes.map(id => esc(S.byId[id] ? S.byId[id].label : id)).join(' · ')}</span>${best[c.id] != null ? `<em>Best: ${Math.round(best[c.id] * 100)}%</em>` : ''}</button>`).join('')}</div>`;
      dr.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => startChallenge(G.challenges.find(c => c.id === b.dataset.ch)));
    }
    setTimeout(() => fit(visibleNodes(), 1.1), 30);
  }

  /* ---------------- selection panel ---------------- */
  // Press a line: both ends stay in view and the panel opens at the reason for it.
  function selectLink(e) {
    const keep = S.sel && (e.a === S.sel || e.b === S.sel) ? S.sel : e.a;
    select(keep, false, e);
    if (S.sel === keep) { fit([e.a, e.b], 1.1, 160); spark(e, true, S.now, 900, S.col.accent, 1, () => ring(e.b, 0.8, S.col.accent)); }
  }
  function select(n, doFire, link) {
    if (S.ch) return;
    if (S.path) stopPath();
    S.sel = n; S.openLink = S.hoverLink = null;
    if (doFire) fire(n);
    S.root.classList.add('panel-open');
    renderPanel(n, link);
    if (!link) flyTo(n.x, n.y, Math.max(S.tgt.k, n.kind === 'concept' ? 1.25 : 1.05), 1.1);
    S.api.store.set('mapSel', n.id);
  }
  function deselect() {
    S.sel = null; S.hoverLink = S.openLink = null;
    S.root.classList.remove('panel-open');
  }
  function renderPanel(n, link) {
    const p = $('.cmap-panel .sheet-body'), api = S.api;
    const L = n.l ? api.byId[n.l] : null;
    const clusterLabel = n.kind === 'problem' ? 'Business problem' : (S.cl[n.c] || {}).label;
    const kind = n.kind === 'lesson' ? 'Lesson' : n.kind === 'concept' ? 'Concept' : 'Problem';
    const m = n.l ? S.api.mastery(n.l) : null;
    const rows = [];
    ORDER.forEach(t => n.adj.filter(e => e.t === t).forEach(e => rows.push(e)));
    let open = '';
    if (n.kind === 'lesson') open = `<a class="btn primary" href="#/lesson/${n.id}">Open the lesson</a>`;
    else if (n.kind === 'concept' && L) { const st = L.steps[n.s]; open = `<a class="btn primary" href="${window.DE_GRAPH.hrefOf(n)}">${n.deep ? 'Read the deep dive' : `Watch step ${n.s + 1}${st ? ': ' + esc(api.T(st.title)) : ''}`}</a>`; }
    p.innerHTML = `
      <button class="cp-close" aria-label="Close">×</button>
      <div class="cp-head" style="--cc: var(--m-${n.c})">
        <span class="cp-cluster"><i></i>${esc(clusterLabel)} · ${kind}</span>
        <h2>${esc(n.label)}</h2>
        ${n.d ? `<p class="cp-d">${esc(n.d)}</p>` : ''}
        ${n.kind === 'concept' && L ? `<p class="cp-from">Explained in <a href="#/lesson/${L.id}">${esc(api.T(L.title))}</a></p>` : ''}
        ${m != null ? `<div class="cp-mast"><div class="bar"><i style="width:${Math.round(m * 100)}%"></i></div><span>You remember about ${Math.round(m * 100)}%</span></div>` : ''}
      </div>
      <div class="cp-actions">${open}<button class="btn" data-act="refire">Fire again</button></div>
      <h3>${rows.length} connection${rows.length === 1 ? '' : 's'}</h3>
      <p class="cp-tip">Press one, or a line on the map, to see why it is there.</p>
      <div class="cp-rows">${rows.map((e, i) => {
        const o = other(e, n), out = e.a === n, T = TYPES[e.t];
        return `<div class="cp-row" data-link="${e.i}" style="--d:${Math.min(i, 12) * 35}ms; --lc: var(--l-${e.t})">
          <button class="cp-open" aria-expanded="false" aria-controls="cpw${e.i}"><span class="cp-rel"><span class="cp-chip">${out ? T.fwd : T.back}</span><b>${esc(o.label)}</b></span>
          <span class="cp-s">${esc(e.s)}</span></button>
          <div class="cp-why" id="cpw${e.i}" hidden><p class="cp-ask">${esc(window.DE_GRAPH_ASK(e.t, e.a.label, e.b.label))}</p><p>${esc(e.why)}</p><button class="btn sm" data-go="${o.id}">Go to ${esc(o.label)}</button></div></div>`;
      }).join('')}</div>`;
    p.querySelector('.cp-close').onclick = deselect;
    p.querySelector('[data-act="refire"]').onclick = () => fire(n);
    p.querySelectorAll('.cp-row').forEach(b => {
      const e = S.links[+b.dataset.link];
      b.onmouseenter = () => { S.hoverLink = e; };
      b.onmouseleave = () => { S.hoverLink = S.openLink; };
      b.querySelector('.cp-open').onclick = () => openRow(S.openLink === e ? null : e);
      b.querySelector('[data-go]').onclick = ev => select(S.byId[ev.currentTarget.dataset.go], true);
    });
    p.scrollTop = 0;
    if (link) openRow(link);
    p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap');
  }

  // One reason open at a time; its line stays lit on the map.
  function openRow(e) {
    S.openLink = S.hoverLink = e;
    S.root.querySelectorAll('.cp-row').forEach(b => {
      const on = !!e && +b.dataset.link === e.i;
      b.classList.toggle('on', on); b.querySelector('.cp-why').hidden = !on; b.querySelector('.cp-open').setAttribute('aria-expanded', on);
      if (on) b.scrollIntoView({ block: 'nearest', behavior: S.calm ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- search ---------------- */
  function wireSearch() {
    const inp = $('.cmap-search input'), box = $('.cmap-results');
    let hits = [];
    const show = () => {
      const q = inp.value.trim().toLowerCase();
      hits = q ? S.nodes.filter(n => n.label.toLowerCase().includes(q) || (n.en || '').toLowerCase().includes(q) || n.id.includes(q)).slice(0, 7) : [];
      box.hidden = !hits.length;
      box.innerHTML = hits.map((n, i) => `<button data-i="${i}" style="--cc: var(--m-${n.c})"><i></i>${esc(n.label)}<small>${n.kind}</small></button>`).join('');
      box.querySelectorAll('button').forEach(b => b.onclick = () => go(hits[+b.dataset.i]));
    };
    const go = n => { if (!n) return; inp.value = ''; box.hidden = true; inp.blur(); if (S.mode !== 'explore') setMode('explore'); select(n, true); };
    inp.oninput = show;
    inp.onkeydown = e => { if (e.key === 'Enter') go(hits[0]); if (e.key === 'Escape') { inp.value = ''; box.hidden = true; inp.blur(); } };
    inp.onblur = () => setTimeout(() => { box.hidden = true; }, 150);
  }

  /* ---------------- legend, knowledge, focus ---------------- */
  function toggleType(t) {
    if (S.ch || S.path) return;
    S.typeFocus = S.typeFocus === t ? null : t;
    if (S.typeFocus) { deselect(); S.links.filter(e => e.t === t).forEach((e, i) => spark(e, true, S.now + i * 25, 700, S.col.lt[t], 0.6)); }
    syncLegend();
  }
  function syncLegend() { S.root.querySelectorAll('.lg-types button').forEach(b => b.classList.toggle('on', b.dataset.type === S.typeFocus)); }
  function toggleKnow() {
    S.know = !S.know; S.knowT = S.now;
    S.mast = {};
    Object.keys(S.api.byId).forEach(id => { S.mast[id] = S.api.mastery(id); });
    $('[data-act="know"]').setAttribute('aria-pressed', S.know);
    $('.lg-know').hidden = !S.know;
    if (S.know) {   // known lessons light up one after another, strongest first
      const known = S.nodes.filter(n => n.kind !== 'problem' && S.mast[n.l] != null).sort((a, b) => S.mast[b.l] - S.mast[a.l]);
      known.forEach((n, i) => setTimeout(() => { if (S && S.know) { n.fire = Math.max(n.fire, 0.4 + 0.6 * S.mast[n.l]); ring(n, 0.8); } }, i * 45));
      const lessons = Object.values(S.mast), strong = lessons.filter(v => v != null && v >= 0.7).length, started = lessons.filter(v => v != null).length;
      toastMsg(started ? `${strong} of ${lessons.length} lessons strong · ${started} started` : 'Nothing yet: take a quiz and this map starts lighting up.');
    }
  }
  function toggleFocus() {
    const on = !document.body.classList.contains('map-focus');
    document.body.classList.toggle('map-focus', on);
    $('.cmap-exitfocus').hidden = !on;
    setTimeout(resize, 20);
  }
  function toastMsg(text) {
    let t = $('.cmap-toast');
    if (!t) { t = document.createElement('div'); t.className = 'cmap-toast glass'; S.root.appendChild(t); }
    t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(S.toastT); S.toastT = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* ---------------- goal paths ---------------- */
  function playGoal(g) {
    stopPath(); deselect();
    const nodes = g.path.map(p => S.byId[p[0]]).filter(Boolean);
    S.path = { g, nodes, i: -1, edges: [], playing: true, timer: null };
    S.root.classList.remove('drawer-open');   // a clean, cinematic view while the path plays; the list comes back after
    S.root.querySelectorAll('[data-goal]').forEach(b => b.classList.toggle('on', b.dataset.goal === g.id));
    fit(nodes, 1.4, 120);
    caption(`<span class="cc-k">Goal</span><h3>${esc(g.title)}</h3><p>${esc(g.why)}</p>`, true);
    S.path.timer = setTimeout(() => pathStep(0), 2600);
  }
  function pathStep(i) {
    const P = S.path; if (!P) return;
    clearTimeout(P.timer);
    if (i >= P.nodes.length) { pathEnd(); return; }
    if (i < 0) i = 0;
    P.i = i;
    P.edges = P.edges.filter(pe => pe.idx < i);
    if (i > 0 && !P.edges.some(pe => pe.idx === i - 1)) {
      const a = P.nodes[i - 1], b = P.nodes[i];
      P.edges.push({ a, b, t0: S.now, idx: i - 1, link: a.adj.find(e => other(e, a) === b) });   // follow the real link when there is one
    }
    const n = P.nodes[i], line = P.g.path[i][1];
    setTimeout(() => { if (S && S.path === P && P.i === i) fire(n, 1); }, i > 0 ? 650 : 0);
    flyTo(n.x, n.y, 1.35, 1.3);
    caption(`<span class="cc-k">${i + 1} / ${P.nodes.length}</span><h3 style="--cc: var(--m-${n.c})">${esc(n.label)}</h3><p>${esc(line)}</p>`);
    if (P.playing) P.timer = setTimeout(() => pathStep(i + 1), 2600 + line.length * 42);
  }
  function pathEnd() {
    const P = S.path; P.i = P.nodes.length; P.playing = false;
    fit(P.nodes, 1.6, 120);
    P.nodes.forEach((n, j) => setTimeout(() => { if (S && S.path === P) { n.fire = 1; ring(n, 1, S.col.accent); } }, 300 + j * 140));
    caption(`<span class="cc-k">Done</span><h3>${esc(P.g.title)}</h3><p>${P.nodes.map(n => esc(n.label)).join(' → ')}</p>`);
  }
  function caption(html, intro) {
    const c = $('.cmap-caption'), P = S.path;
    c.hidden = false;
    $('.cmap-hint').classList.add('gone');
    c.innerHTML = `<div class="cc-body">${html}</div>
      <div class="cc-ctrl">
        <button data-c="prev" aria-label="Previous stop">←</button>
        <button data-c="play" aria-label="${P && P.playing ? 'Pause' : 'Play'}">${P && P.playing ? PAUSE_SVG : PLAY_SVG}</button>
        <button data-c="next" aria-label="Next stop">→</button>
        <div class="cc-dots">${P ? P.nodes.map((n, j) => `<i class="${j < P.i ? 'past' : j === P.i ? 'now' : ''}"></i>`).join('') : ''}</div>
        <button data-c="exit" aria-label="Close the path">×</button>
      </div>`;
    c.classList.remove('in'); void c.offsetWidth; c.classList.add('in');
    if (intro) c.classList.add('intro'); else c.classList.remove('intro');
    c.querySelector('[data-c="prev"]').onclick = () => pathStep(Math.max(0, S.path.i - 1));
    c.querySelector('[data-c="next"]').onclick = () => pathStep(S.path.i + 1);
    c.querySelector('[data-c="play"]').onclick = togglePathPlay;
    c.querySelector('[data-c="exit"]').onclick = () => { stopPath(); fit(visibleNodes(), 1.2); };
  }
  function togglePathPlay() {
    const P = S.path; if (!P) return;
    P.playing = !P.playing;
    if (P.playing) pathStep(P.i >= P.nodes.length - 1 ? 0 : P.i + 1); else { clearTimeout(P.timer); const b = $('[data-c="play"]'); if (b) { b.innerHTML = PLAY_SVG; b.setAttribute('aria-label', 'Play'); } }
  }
  function stopPath() {
    if (!S.path) return;
    clearTimeout(S.path.timer); S.path = null;
    if (S.mode === 'paths') S.root.classList.add('drawer-open');
    const c = $('.cmap-caption'); if (c) { c.hidden = true; c.innerHTML = ''; }
    S.root.querySelectorAll('[data-goal]').forEach(b => b.classList.remove('on'));
  }

  /* ---------------- challenge ---------------- */
  function startChallenge(def) {
    endChallenge(); deselect();
    const set = new Set(def.nodes.map(id => S.byId[id]).filter(Boolean));
    const ns = [...set];
    const b = bbox(ns), R = 230;
    const order = ns.slice().sort(() => Math.random() - 0.5);   // a shuffled ring, so the layout never gives the answer away
    order.forEach((n, i) => { const a = -Math.PI / 2 + i * TAU / ns.length; n.pin = { x: b.cx + Math.cos(a) * R, y: b.cy + Math.sin(a) * R }; });
    const answer = S.links.filter(e => set.has(e.a) && set.has(e.b));
    S.ch = { def, set, user: [], answer, checked: false };
    S.root.querySelectorAll('[data-ch]').forEach(x => x.classList.toggle('on', x.dataset.ch === def.id));
    setTimeout(() => { if (S.ch) fit(order.map(n => ({ x: n.pin.x, y: n.pin.y })), 1.2, 140); }, 50);
    renderChallenge();
  }
  function renderChallenge() {
    const C = S.ch, dr = $('.cmap-drawer .sheet-body');
    let box = dr.querySelector('.ch-box');
    $('.cmap-drawer').classList.toggle('ch-active', !!C);   // the challenge list steps aside while one is being played
    if (!box) { box = document.createElement('div'); box.className = 'ch-box'; dr.appendChild(box); }
    if (!C) { box.remove(); return; }
    const res = { ok: 'Right', flip: 'Right link, flipped', type: 'Wrong type', no: 'Not a direct link' };
    box.innerHTML = `<h3>${esc(C.def.title)}</h3>
      <p class="dr-sub">${C.checked ? '' : `There are <b>${C.answer.length}</b> links to find. Drag from one concept to another.`}</p>
      <ul class="ch-list">${C.user.map((u, i) => `<li class="${u.res || ''}"><span>${esc(u.a.label)} <em>${TYPES[u.t].fwd}</em> ${esc(u.b.label)}</span>${C.checked ? `<small>${res[u.res]}${u.match && u.res !== 'ok' ? ': ' + esc(u.match.a.label) + ' ' + TYPES[u.match.t].fwd + ' ' + esc(u.match.b.label) : ''}</small>` : `<button data-rm="${i}" aria-label="Remove">×</button>`}</li>`).join('')}
        ${C.checked ? C.answer.filter(e => !C.user.some(u => u.match === e)).map(e => `<li class="missed"><span>${esc(e.a.label)} <em>${TYPES[e.t].fwd}</em> ${esc(e.b.label)}</span><small>Missed: ${esc(e.s)}</small></li>`).join('') : ''}</ul>
      ${C.checked ? `<div class="ch-score"><b>${Math.round(C.score * 100)}%</b><span>${C.score >= 0.99 ? 'Perfect map.' : C.score >= 0.6 ? 'Good. Check the ones in amber.' : 'Read the missed links, then try again.'}</span></div>
        <div class="ch-actions"><button class="btn primary" data-a="again">Try again</button><button class="btn" data-a="back">Other challenges</button></div>`
        : `<div class="ch-actions"><button class="btn primary" data-a="check" ${C.user.length ? '' : 'disabled'}>Check my map</button><button class="btn" data-a="back">Back</button></div>`}`;
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { C.user.splice(+b.dataset.rm, 1); renderChallenge(); });
    const a = sel => box.querySelector(`[data-a="${sel}"]`);
    if (a('check')) a('check').onclick = checkChallenge;
    if (a('again')) a('again').onclick = () => startChallenge(C.def);
    a('back').onclick = () => { endChallenge(); setMode('challenge'); };
    box.scrollIntoView({ block: 'nearest' });
  }
  function showPicker(a, b) {
    const pk = $('.cmap-picker');
    const [sx1, sy1] = toScreen(a.x, a.y), [sx2, sy2] = toScreen(b.x, b.y);
    let from = a, to = b;
    const paint = () => {
      pk.innerHTML = `<p>How do they relate?</p>${['needs', 'part', 'feeds', 'vs'].map(t => `<button data-t="${t}" style="--lc: var(--l-${t})"><b>${esc(from.label)}</b> <em>${TYPES[t].fwd}</em> <b>${esc(to.label)}</b></button>`).join('')}
        <div class="pk-row"><button data-flip>Flip direction</button><button data-cancel>Cancel</button></div>`;
      pk.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { addUserLink(from, to, x.dataset.t); hidePicker(); });
      pk.querySelector('[data-flip]').onclick = () => { [from, to] = [to, from]; paint(); };
      pk.querySelector('[data-cancel]').onclick = hidePicker;
    };
    paint();
    pk.hidden = false;
    const x = clamp((sx1 + sx2) / 2, 160, S.W - 160), y = clamp((sy1 + sy2) / 2, 120, S.H - 160);
    pk.style.left = x + 'px'; pk.style.top = y + 'px';
    pk.classList.remove('in'); void pk.offsetWidth; pk.classList.add('in');
  }
  function hidePicker() { const pk = $('.cmap-picker'); if (pk) pk.hidden = true; }
  function addUserLink(a, b, t) {
    const C = S.ch; if (!C) return;
    C.user = C.user.filter(u => !((u.a === a && u.b === b) || (u.a === b && u.b === a)));
    C.user.push({ a, b, t, t0: S.now });
    ring(a, 0.7, S.col.accent); ring(b, 0.7, S.col.accent);
    renderChallenge();
  }
  function checkChallenge() {
    const C = S.ch; C.checked = true; C.checkedAt = S.now;
    let pts = 0;
    C.user.forEach((u, i) => {
      const e = C.answer.find(x => (x.a === u.a && x.b === u.b) || (x.a === u.b && x.b === u.a));
      u.match = e || null;
      if (!e) u.res = 'no';
      else if (e.t !== u.t) u.res = 'type';
      else if (e.t !== 'vs' && e.a !== u.a) { u.res = 'flip'; pts += 0.5; }
      else { u.res = 'ok'; pts += 1; }
      if (u.res === 'ok') setTimeout(() => { if (S && S.ch === C) { const fake = { a: u.a, b: u.b, bend: 0.1 }; spark(fake, true, S.now, 600, S.col.ok, 1, () => ring(u.b, 1, S.col.ok)); } }, i * 160);
    });
    const wrong = C.user.filter(u => u.res === 'no').length;
    C.score = clamp((pts - wrong * 0.25) / C.answer.length, 0, 1);
    C.answer.filter(e => !C.user.some(u => u.match === e)).forEach((e, i) => { e.chShow = S.now + 700 + i * 300; });
    // every link drawn or missed is also a card in Practice, Connections
    const cards = S.api.store.get('linkCards', {});
    C.answer.forEach(e => { const u = C.user.find(x => x.match === e), k = `${e.a.id}>${e.b.id}`; cards[k] = window.FSRS.review(cards[k], u && u.res === 'ok' ? 3 : u ? 2 : 1); });
    S.api.store.set('linkCards', cards);
    const best = S.api.store.get('mapch', {});
    best[C.def.id] = Math.max(best[C.def.id] || 0, C.score); S.api.store.set('mapch', best);
    renderChallenge();
  }
  function endChallenge() {
    if (!S.ch) return;
    S.ch.set.forEach(n => { n.pin = null; });
    S.links.forEach(e => { e.chShow = 0; });
    S.ch = null; hidePicker(); renderChallenge();
  }

  /* ---------------- sizing and lifecycle ---------------- */
  function resize() {
    if (!S) return;
    const top = S.root.getBoundingClientRect().top + window.scrollY;
    const off = document.body.classList.contains('map-focus') ? 0 : Math.round(top);
    S.root.style.height = `max(420px, calc(100dvh - ${off}px))`;
    const r = S.root.getBoundingClientRect();
    S.W = r.width; S.H = r.height; S.dpr = Math.min(2, window.devicePixelRatio || 1);
    S.cv.width = Math.round(S.W * S.dpr); S.cv.height = Math.round(S.H * S.dpr);
    S.cv.style.width = S.W + 'px'; S.cv.style.height = S.H + 'px';
    moveInk();
  }
  function onKey(e) {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'Escape') { if (S.path) { stopPath(); fit(visibleNodes(), 1.2); } else if (!$('.cmap-picker').hidden) hidePicker(); else if (S.sel) deselect(); else if (document.body.classList.contains('map-focus')) toggleFocus(); }
    else if (e.key === 'f' || e.key === 'F') toggleFocus();
    else if (e.key === '/') { e.preventDefault(); $('.cmap-search input').focus(); }
    else if (S.path && e.key === 'ArrowRight') pathStep(S.path.i + 1);
    else if (S.path && e.key === 'ArrowLeft') pathStep(Math.max(0, S.path.i - 1));
    else if (S.path && e.code === 'Space') { e.preventDefault(); togglePathPlay(); }
  }

  function mount(root, api) {
    unmount();
    const g0 = build(api);
    S = Object.assign(g0, {
      root, api, mode: 'explore', cam: { x: 0, y: 0, k: 0.3 }, tgt: { x: 0, y: 0, k: 0.3 }, sparks: [], nextAmb: 0, chFade: 0,
      calm: matchMedia('(prefers-reduced-motion: reduce)').matches,   // calms only the ambient motion (drift, idle sparks, flowing dashes); clicks still animate
      know: false, mast: {}, knowT: 0, t0: null, now: 0
    });
    S.cl = Object.fromEntries(G.clusters.map(c => [c.id, c]));
    shell(); readColors(); resize(); layout();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (S) S.nodes.forEach(n => { n._shapeKey = null; }); });
    // entrance: nodes bloom outward from the middle in a wave, then their links draw themselves in
    const hb = bbox(S.nodes.map(n => ({ x: n.hx, y: n.hy })));
    S.nodes.forEach(n => { n.delay = Math.hypot(n.hx - hb.cx, n.hy - hb.cy) * 0.3 + Math.random() * 120 + (n.kind === 'problem' ? 300 : 0); });
    const b = bbox(Object.values(S.cells).flatMap(c => [{ x: c.x0, y: c.y0 }, { x: c.x1, y: c.y1 }]));
    S.cam.x = S.tgt.x = b.cx; S.cam.y = S.tgt.y = b.cy;
    const kFit = Math.min(S.W / (b.w + 120), (S.H - 150) / (b.h + 120), 1.4);
    S.cam.k = S.tgt.k = kFit * 0.7;
    flyTo(b.cx, b.cy, kFit, 2.2);
    wirePointer();
    S.onResize = () => resize();
    window.addEventListener('resize', S.onResize);
    document.addEventListener('keydown', onKey);
    S.mo = new MutationObserver(readColors); S.mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    S.mq = matchMedia('(prefers-color-scheme: dark)'); S.mqf = () => readColors(); S.mq.addEventListener('change', S.mqf);
    setMode('explore');
    S.raf = requestAnimationFrame(frame);
    // #/map/<node> opens with that node selected; #/map/path-<goal> plays a goal path
    const sub = api.sub;
    if (sub) S.subTimer = setTimeout(() => {
      if (!S || S.sel || S.mode !== 'explore') return;   // you already opened something yourself
      if (sub.startsWith('path-')) { const g = G.goals.find(x => x.id === sub.slice(5)); if (g) { setMode('paths'); playGoal(g); } }
      else if (S.byId[sub]) select(S.byId[sub], true);
    }, 1700);
  }
  function unmount() {
    if (!S) return;
    cancelAnimationFrame(S.raf);
    if (S.path) clearTimeout(S.path.timer);
    clearTimeout(S.hintTimer); clearTimeout(S.toastT); clearTimeout(S.subTimer);
    if (window.gsap) window.gsap.killTweensOf(S.tgt);
    window.removeEventListener('resize', S.onResize);
    document.removeEventListener('keydown', onKey);
    if (S.mo) S.mo.disconnect();
    if (S.mq) S.mq.removeEventListener('change', S.mqf);
    document.body.classList.remove('map-focus');
    S = null;
  }

  // For tools/validate-style checks: every link resolves, every concept points at a real
  // lesson step, and the layout is clean (nothing piled up, no line running through a node).
  function audit(lessonsById) {
    const g0 = build({ byId: lessonsById, T: v => (v && v.en) || v });
    const out0 = [];
    for (let i = 0; i < Layout.count; i++) out0.push(...Layout.check(g0.nodes, g0.links, Layout.compute(g0.nodes, g0.links, G.clusters, i)).map(m => `arrangement ${i + 1}: ${m}`));
    const ids = new Set([...Object.keys(lessonsById), ...G.concepts.map(c => c.id), ...G.problems.map(p => p.id)]);
    const out = out0;
    G.concepts.forEach(c => { const L = lessonsById[c.l]; if (!L) out.push(`concept ${c.id}: no lesson ${c.l}`); else if (c.deep ? !(L.deep || []).length : !L.steps[c.s]) out.push(`concept ${c.id}: ${c.l} has no step ${c.s}`); });
    G.links.forEach(([a, t, b]) => { if (!ids.has(a)) out.push(`link: unknown ${a}`); if (!ids.has(b)) out.push(`link: unknown ${b}`); if (!TYPES[t]) out.push(`link: bad type ${t}`); });
    G.goals.forEach(g => g.path.forEach(([id]) => { if (!ids.has(id)) out.push(`goal ${g.id}: unknown ${id}`); }));
    G.challenges.forEach(c => {
      c.nodes.forEach(id => { if (!ids.has(id)) out.push(`challenge ${c.id}: unknown ${id}`); });
      const ls = G.links.filter(l => c.nodes.includes(l[0]) && c.nodes.includes(l[2]));
      if (ls.length < 5) out.push(`challenge ${c.id}: only ${ls.length} links`);
      if (ls.some(l => l[1] === 'solves')) out.push(`challenge ${c.id}: a "solves" link cannot be drawn`);
      c.nodes.forEach(id => { if (!ls.some(l => l[0] === id || l[2] === id)) out.push(`challenge ${c.id}: nothing links to ${id}`); });
    });
    const why = window.DE_GRAPH_WHY || {}, keys = new Set(G.links.map(l => `${l[0]}>${l[2]}`));
    if (keys.size !== G.links.length) out.push('two links join the same two ideas in the same direction');
    keys.forEach(k => { if (!why[k] || why[k].length < 60) out.push(`no reason for link ${k} in js/map/graph-why.js`); });
    Object.keys(why).forEach(k => { if (!keys.has(k)) out.push(`reason without a link: ${k}`); });
    const linked = new Set(G.links.flatMap(l => [l[0], l[2]]));
    ids.forEach(id => { if (!linked.has(id)) out.push(`orphan: ${id}`); });
    return out;
  }

  window.DEMap = { mount, unmount, audit, advance, state: () => S };
})();
