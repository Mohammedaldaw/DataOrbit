/* DataOrbit concept map layout: where every node sits and which way every link runs. js/map/map.js draws the result.
   Pure geometry: no DOM, no randomness, so the same graph always gives the same map.

   1. Cards. Modules sit in two bands; the cards of a band share its height, and lessons spread over the whole card.
   2. Orbits. Each lesson is a hub with its concepts on a full ring around it, turned to face what they link to.
   3. Routes. Every link finds its own way (A* on a grid). Nodes are walls, names and other cards cost extra, and a
      lane that is already taken costs more than an empty one, so lines go around things and stay apart.
   Why: crossings, and lines that run through nodes they do not touch, are what make a node-link drawing hard to
   read (see docs/research/interactive-learning/report.md). */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  // Bands of cards, left to right. A nested list is a stack of cards that share one column.
  // Two arrangements: one for wide screens, one for squarer ones. The one that shows up larger wins.
  const BANDS = [
    [['history', 'foundations', 'modeling', 'pipelines'], ['streaming', 'storage', ['quality', 'interviews'], 'ai']],
    [['foundations', 'modeling'], ['pipelines', 'streaming', ['quality', 'interviews']], ['history', 'storage', 'ai']]
  ];
  const BAND_ROWS = 3;                            // rows of lessons in a full card
  const SLOT_W = 600, SLOT_H = 470;               // room for one lesson and its orbit
  const PAD = 50, FOOT = 95, TITLE_H = 90, GAP = 190;   // FOOT: room for the names under the last row; GAP is the street between cards, where long links run
  const PROBLEM_W = 800;
  const STEP = 26;                                // routing grid; also the distance between two lanes
  const R = { lesson: 15, concept: 8, problem: 14 };

  const orbit = m => ({ rx: 158 + 9 * Math.max(0, m - 4), ry: 122 + 9 * Math.max(0, m - 4) });
  const textW = (n, px) => n.label.length * px * 0.56 + 14;

  /* ---------------- cards and lessons ---------------- */
  // n lessons over r rows, as even as possible, fuller rows first: 13 over 3 is 5, 4, 4
  const spread = (n, r) => Array.from({ length: r }, (_, i) => Math.floor(n / r) + (i < n % r ? 1 : 0)).filter(Boolean);

  function placeCards(nodes, clusters, bands) {
    const lessonsOf = c => nodes.filter(n => n.kind === 'lesson' && n.c === c).sort((a, b) => a.ord - b.ord);
    const label = Object.fromEntries(clusters.map(c => [c.id, c.label]));
    const size = {};
    bands.flat(2).forEach(c => {
      const n = lessonsOf(c).length;
      size[c] = { rows: spread(n, n <= 2 ? n : n <= 4 ? 2 : BAND_ROWS), n };
      size[c].cols = Math.max(1, ...size[c].rows);
    });
    const colW = col => Math.max(...[].concat(col).map(c => Math.max(size[c].cols * SLOT_W + PAD * 2, 1000)));
    // a stack squeezes its rows a little instead of making the whole band taller
    const colH = (col, rowH) => [].concat(col).reduce((s, c) => s + TITLE_H + size[c].rows.length * rowH + FOOT, 0) + GAP * ([].concat(col).length - 1);
    const bandH = band => Math.max(...band.map(col => colH(col, Array.isArray(col) ? SLOT_H * 0.82 : SLOT_H)));
    const bandW = bands.map(b => b.reduce((s, col) => s + colW(col), 0) + GAP * (b.length - 1)), maxW = Math.max(...bandW);
    const cells = {}, slots = {};
    let y = 0;
    bands.forEach((band, bi) => {
      const h = bandH(band), stretch = maxW / bandW[bi];
      const free = maxW - GAP * (band.length - 1), used = band.reduce((s, col) => s + colW(col), 0);
      let x = 0;
      band.forEach(col => {
        const stack = [].concat(col), w = colW(col) * (stretch > 1 ? free / used : 1);
        const rowsTotal = stack.reduce((s, c) => s + size[c].rows.length, 0);
        const rowH = (h - GAP * (stack.length - 1) - (TITLE_H + FOOT) * stack.length) / rowsTotal;
        let cy = y;
        stack.forEach(c => {
          const ch = TITLE_H + FOOT + rowH * size[c].rows.length;
          cells[c] = { x0: x, y0: cy, x1: x + w, y1: cy + ch, label: label[c] };
          slots[c] = [];
          size[c].rows.forEach((count, ri) => {
            const sw = (w - PAD * 2) / count;
            for (let i = 0; i < count; i++) slots[c].push([x + PAD + sw * (i + 0.5), cy + TITLE_H + rowH * (ri + 0.5)]);
          });
          cy += ch + GAP;
        });
        x += w + GAP;
      });
      y += h + GAP;
    });
    const height = y - GAP;
    cells.problem = { x0: -PROBLEM_W - GAP, y0: 0, x1: -GAP, y1: height, label: 'Business problems' };
    return { cells, slots, lessonsOf, height, width: maxW + GAP + PROBLEM_W };
  }

  const cross = (a, b, c, d) => {   // do segments ab and cd cross?
    const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  };

  // Start from learning order, then swap two lessons of a card while that makes its links shorter or untangles them.
  // Straying from learning order costs a little too, so the card still reads roughly left to right, top to bottom.
  function placeLessons(plan, nodes, links) {
    const hub = n => n.kind === 'lesson' ? n.id : n.l;
    const at = {}, cards = Object.keys(plan.slots);
    cards.forEach(c => plan.lessonsOf(c).forEach((L, i) => { at[L.id] = plan.slots[c][i]; }));
    const pairs = new Map();
    links.forEach(e => {
      const a = hub(e.a), b = hub(e.b);
      if (a && b && a !== b) { const k = a < b ? a + '|' + b : b + '|' + a; pairs.set(k, (pairs.get(k) || 0) + 1); }
    });
    const all = [...pairs].map(([k, w]) => { const [a, b] = k.split('|'); return { a, b, w }; }).filter(p => at[p.a] && at[p.b]);
    cards.forEach(c => {
      const ls = plan.lessonsOf(c), ids = new Set(ls.map(L => L.id));
      const mine = all.filter(p => ids.has(p.a) || ids.has(p.b)), inner = mine.filter(p => ids.has(p.a) && ids.has(p.b));
      const order = ls.map((L, i) => i);          // order[i] = which slot lesson i takes
      const cost = () => {
        let s = 0;
        ls.forEach((L, i) => { at[L.id] = plan.slots[c][order[i]]; s += Math.abs(order[i] - i) * 40; });
        mine.forEach(p => { s += Math.hypot(at[p.a][0] - at[p.b][0], at[p.a][1] - at[p.b][1]) * p.w * (ids.has(p.a) && ids.has(p.b) ? 1 : 0.25); });
        for (let i = 0; i < inner.length; i++) for (let j = i + 1; j < inner.length; j++) if (cross(at[inner[i].a], at[inner[i].b], at[inner[j].a], at[inner[j].b])) s += 500;
        return s;
      };
      let best = cost(), better = true;
      for (let pass = 0; pass < 8 && better; pass++) {
        better = false;
        for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
          [order[i], order[j]] = [order[j], order[i]];
          const s = cost();
          if (s < best - 1) { best = s; better = true; } else [order[i], order[j]] = [order[j], order[i]];
        }
      }
      cost();
    });
    return at;
  }

  // Concepts spread evenly around their lesson. Each one wants to face what it links to: sort them by that wish,
  // then try turning the ring and keep the turn with the shortest links.
  function placeConcepts(home, nodes) {
    nodes.filter(n => n.kind === 'lesson').forEach(L => {
      const cs = nodes.filter(n => n.kind === 'concept' && n.l === L.id), m = cs.length;
      if (!m) return;
      const [hx, hy] = home[L.id], o = orbit(m);
      const pulls = cs.map(c => c.adj.map(e => e.a === c ? e.b : e.a).filter(v => v !== L).map(v => home[v.id] || home[v.l]).filter(p => p && !(p[0] === hx && p[1] === hy)));
      const wish = pulls.map((ps, i) => ps.length ? Math.atan2(ps.reduce((s, p) => s + p[1] - hy, 0), ps.reduce((s, p) => s + p[0] - hx, 0)) : -Math.PI / 2 + i * TAU / m);
      const order = cs.map((c, i) => i).sort((a, b) => wish[a] - wish[b] || a - b);
      const spot = (k, turn) => { const a = -Math.PI / 2 + turn + k * TAU / m; return [hx + Math.cos(a) * o.rx, hy + Math.sin(a) * o.ry, a]; };
      let best = null;
      for (let shift = 0; shift < m; shift++) for (const turn of [0, TAU / m / 2]) {
        let s = 0;
        order.forEach((ci, k) => {
          const p = spot((k + shift) % m, turn);
          pulls[ci].forEach(q => { s += Math.hypot(p[0] - q[0], p[1] - q[1]); });
          if (Math.abs(Math.cos(p[2])) < 0.05 && Math.sin(p[2]) > 0) s += 60;   // straight down is where the lesson's name goes
        });
        if (!best || s < best.s - 0.5) best = { s, shift, turn };
      }
      order.forEach((ci, k) => { const p = spot((k + best.shift) % m, best.turn); home[cs[ci].id] = p; });
    });
  }

  /* ---------------- names ----------------
     Which side of its node a name prefers (0 below, 1 right, 2 left, 3 above), and the box it will cover. */
  function sideOf(n, p) {
    if (n.kind === 'lesson') return 0;
    if (n.kind === 'problem') return 2;
    const c = Math.cos(p[2]), s = Math.sin(p[2]);
    return Math.abs(c) > 0.5 ? (c > 0 ? 1 : 2) : s < 0 ? 3 : 0;
  }
  function nameBox(n, p, side) {
    const px = n.kind === 'lesson' ? 15 : 13, w = textW(n, px), h = px * 1.25 + 8, r = R[n.kind] + 5;
    const x = side === 1 ? p[0] + r : side === 2 ? p[0] - r - w : p[0] - w / 2;
    const y = side === 0 ? p[1] + r : side === 3 ? p[1] - r - h : p[1] - h / 2;
    return [x, y, x + w, y + h];
  }

  /* ---------------- routes ---------------- */
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const DLEN = DIRS.map(d => Math.hypot(d[0], d[1]));

  function router(nodes, home, cells, sides) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    Object.values(cells).forEach(c => { x0 = Math.min(x0, c.x0); y0 = Math.min(y0, c.y0); x1 = Math.max(x1, c.x1); y1 = Math.max(y1, c.y1); });
    x0 -= GAP; y0 -= GAP; x1 += GAP; y1 += GAP;
    const W = Math.ceil((x1 - x0) / STEP) + 1, H = Math.ceil((y1 - y0) / STEP) + 1, N = W * H;
    const wall = new Int16Array(N).fill(-1), extra = new Float32Array(N), card = new Int8Array(N).fill(-1);
    const lanes = new Uint8Array(N * 4);          // how many links already use this cell, per direction
    const cell = (x, y) => [Math.round((x - x0) / STEP), Math.round((y - y0) / STEP)];
    const paint = (box, f) => {
      const [ax, ay] = cell(box[0], box[1]), [bx, by] = cell(box[2], box[3]);
      for (let j = Math.max(0, ay); j <= Math.min(H - 1, by); j++) for (let i = Math.max(0, ax); i <= Math.min(W - 1, bx); i++) f(j * W + i, i, j);
    };
    const ids = Object.keys(cells);
    ids.forEach((c, ci) => {
      const b = cells[c];
      paint([b.x0, b.y0, b.x1, b.y1], i => { card[i] = ci; });
      if (c !== 'problem') paint([b.x0 + 20, b.y0 + 14, b.x0 + 60 + b.label.length * 15, b.y0 + 60], i => { extra[i] += 8; });   // keep titles clear
    });
    nodes.forEach((n, ni) => {
      const p = home[n.id], clear = R[n.kind] + 20;
      paint(nameBox(n, p, sides[n.id]), i => { extra[i] += n.kind === 'lesson' ? 10 : 5; });
      paint([p[0] - clear, p[1] - clear, p[0] + clear, p[1] + clear], (i, gx, gy) => {
        if (Math.hypot(x0 + gx * STEP - p[0], y0 + gy * STEP - p[1]) <= clear) wall[i] = ni;
      });
    });
    const g = new Float32Array(N), from = new Int32Array(N), dir = new Int8Array(N), mark = new Uint32Array(N), shut = new Uint32Array(N);
    let run = 0;
    // a small binary heap of [priority, cell]
    const hp = [], hc = [];
    const push = (p, c) => { let i = hp.length; hp.push(p); hc.push(c); while (i) { const q = (i - 1) >> 1; if (hp[q] <= p) break; hp[i] = hp[q]; hc[i] = hc[q]; i = q; } hp[i] = p; hc[i] = c; };
    const pop = () => {
      const top = hc[0], p = hp.pop(), c = hc.pop(), n = hp.length;
      if (n) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= n) break; if (k + 1 < n && hp[k + 1] < hp[k]) k++; if (hp[k] >= p) break; hp[i] = hp[k]; hc[i] = hc[k]; i = k; } hp[i] = p; hc[i] = c; }
      return top;
    };
    const claim = (pts) => {   // mark a straight line's cells as taken
      for (let s = 1; s < pts.length; s++) {
        const a = pts[s - 1], b = pts[s], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP), d = Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) / (Math.PI / 4)) + 8;
        for (let i = 0; i <= n; i++) { const [cx, cy] = cell(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n), q = (cy * W + cx) * 4 + d % 4; if (lanes[q] < 255) lanes[q]++; }
      }
    };
    function route(ai, bi) {
      const A = home[nodes[ai].id], B = home[nodes[bi].id];
      const [sx, sy] = cell(A[0], A[1]), [tx, ty] = cell(B[0], B[1]), start = sy * W + sx, goal = ty * W + tx;
      const ca = ids.indexOf(nodes[ai].c), cb = ids.indexOf(nodes[bi].c);
      const guess = (i, j) => { const dx = Math.abs(i - tx), dy = Math.abs(j - ty); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
      run++; hp.length = hc.length = 0;
      g[start] = 0; mark[start] = run; from[start] = -1; dir[start] = -1; push(guess(sx, sy), start);
      while (hp.length) {
        const c = pop();
        if (shut[c] === run) continue;
        shut[c] = run;
        if (c === goal) break;
        const cx = c % W, cy = (c / W) | 0, d0 = dir[c];
        for (let d = 0; d < 8; d++) {
          const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (shut[q] === run || (wall[q] >= 0 && wall[q] !== ai && wall[q] !== bi)) continue;
          const turn = d0 < 0 ? 0 : Math.min((d - d0 + 8) % 8, (d0 - d + 8) % 8);
          if (turn > 2) continue;
          let cost = DLEN[d] + [0, 0.7, 2.6][turn];
          const own = wall[q] === ai || wall[q] === bi;
          if (!own) {
            cost += extra[q];
            const lane = d % 4, l = q * 4;
            for (let k = 0; k < 4; k++) if (lanes[l + k]) cost += k === lane ? 7 * lanes[l + k] : 1.8;   // sharing a lane costs more than crossing it
            if (card[q] >= 0 && card[q] !== ca && card[q] !== cb) cost += 1.6;                            // take the street, not a neighbour's card
          }
          const s = g[c] + cost;
          if (mark[q] !== run || s < g[q]) { mark[q] = run; g[q] = s; from[q] = c; dir[q] = d; push(s + guess(nx, ny), q); }
        }
      }
      if (shut[goal] !== run) return null;
      const line = [];
      for (let c = goal; c !== -1; c = from[c]) {
        line.push([x0 + (c % W) * STEP, y0 + ((c / W) | 0) * STEP]);
        if (from[c] !== -1) { const k = dir[c] % 4; lanes[c * 4 + k]++; lanes[from[c] * 4 + k]++; }
      }
      line.reverse(); line[0] = [A[0], A[1]]; line[line.length - 1] = [B[0], B[1]];
      return line;
    }
    return { route, claim };
  }

  // Drop points that lie on a straight run, then round every corner and sample the result.
  function smooth(line) {
    const keep = line.filter((p, i) => {
      if (!i || i === line.length - 1) return true;
      const a = line[i - 1], b = line[i + 1];
      return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1;
    });
    const out = [keep[0]];
    for (let i = 1; i < keep.length - 1; i++) {
      const p = keep[i], a = keep[i - 1], b = keep[i + 1];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), r = Math.min(46, la / 2, lb / 2);
      const s = [p[0] + (a[0] - p[0]) * r / la, p[1] + (a[1] - p[1]) * r / la], e = [p[0] + (b[0] - p[0]) * r / lb, p[1] + (b[1] - p[1]) * r / lb];
      for (let k = 0; k <= 5; k++) { const t = k / 5, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
    }
    out.push(keep[keep.length - 1]);
    return out;
  }
  // [{x, y}] plus how far along the line each point is, 0 to 1
  function measure(pts) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const len = cum[cum.length - 1] || 1;
    return { pts, frac: cum.map(v => v / len), len };
  }

  const isSpoke = e => (e.a.kind === 'concept' && e.a.l === e.b.id) || (e.b.kind === 'concept' && e.b.l === e.a.id);

  // which arrangement fills a screen of w by h best
  const pick = (nodes, clusters, w, h) => BANDS.map((b, i) => { const p = placeCards(nodes, clusters, b); return [Math.min(w / p.width, h / p.height), -i]; }).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0][1] * -1;

  /* nodes: [{ id, kind, c, l, ord, label, adj }], links: [{ a, b }], clusters: [{ id, label }], which: index from pick()
     returns { cells, home: { id: [x, y] }, sides: { id: 0..3 }, hang: { lesson id: px }, paths: one { pts, frac, len } per link } */
  function compute(nodes, links, clusters, which) {
    const plan = placeCards(nodes, clusters, BANDS[which || 0]);
    const home = placeLessons(plan, nodes, links);
    const probs = nodes.filter(n => n.kind === 'problem'), cell = plan.cells.problem;
    // a problem's links all come from the right, so the diamond sits on the right and its name on the left
    probs.forEach((p, i) => { home[p.id] = [cell.x1 - 60, TITLE_H + (plan.height - TITLE_H - PAD) * (i + 0.5) / probs.length]; });
    placeConcepts(home, nodes);
    const sides = Object.fromEntries(nodes.map(n => [n.id, sideOf(n, home[n.id])]));
    const net = router(nodes, home, plan.cells, sides), index = new Map(nodes.map((n, i) => [n, i]));
    const paths = new Array(links.length);
    const straight = e => [home[e.a.id].slice(0, 2), home[e.b.id].slice(0, 2)];
    links.forEach((e, i) => { if (isSpoke(e)) { const l = straight(e); net.claim(l); paths[i] = measure(l); } });
    const dist = e => Math.hypot(home[e.a.id][0] - home[e.b.id][0], home[e.a.id][1] - home[e.b.id][1]);
    links.map((e, i) => i).filter(i => !paths[i]).sort((a, b) => dist(links[a]) - dist(links[b]) || a - b)   // short links first: they have the fewest ways to go
      .forEach(i => { const e = links[i], l = net.route(index.get(e.a), index.get(e.b)); paths[i] = measure(l ? smooth(l) : straight(e)); });
    // how far an orbit hangs below its lesson: zoomed out, the lesson's name goes under that
    const hang = {};
    nodes.forEach(n => { if (n.kind === 'concept' && Math.abs(home[n.id][0] - home[n.l][0]) < 200) hang[n.l] = Math.max(hang[n.l] || 0, home[n.id][1] - home[n.l][1]); });
    return { cells: plan.cells, home, sides, hang, paths };
  }

  /* Layout problems a reader would notice, as sentences. Runs in CI through DEMap.audit. */
  function check(nodes, links, out) {
    const bad = [], p = id => out.home[id];
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      if (Math.hypot(p(a.id)[0] - p(b.id)[0], p(a.id)[1] - p(b.id)[1]) < 60) bad.push(`${a.id} and ${b.id} are too close together`);
    }
    nodes.forEach(n => {
      const c = out.cells[n.c], [x, y] = p(n.id);
      if (x < c.x0 + 30 || x > c.x1 - 30 || y < c.y0 + 50 || y > c.y1 - 30) bad.push(`${n.id} is outside its card`);
    });
    Object.entries(out.cells).forEach(([id, c]) => {   // content must be centred in its card, not piled up on one side
      const ls = nodes.filter(n => n.c === id && n.kind !== 'concept').map(n => p(n.id)[1]);
      if (!ls.length) return;
      const off = Math.abs((Math.min(...ls) + Math.max(...ls)) / 2 - (c.y0 + TITLE_H + c.y1 - FOOT) / 2) / (c.y1 - c.y0);
      if (off > 0.12) bad.push(`card ${id}: lessons sit to one side`);
    });
    links.forEach((e, i) => {
      const s = out.paths[i].pts;
      nodes.forEach(n => {
        if (n === e.a || n === e.b) return;
        const [x, y] = p(n.id);
        for (let k = 1; k < s.length; k++) {
          const ax = s[k - 1][0], ay = s[k - 1][1], dx = s[k][0] - ax, dy = s[k][1] - ay;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
          if (Math.hypot(ax + dx * t - x, ay + dy * t - y) < R[n.kind] + 3) { bad.push(`link ${e.a.id} to ${e.b.id} runs through ${n.id}`); return; }
        }
      });
    });
    return bad;
  }

  window.DEMapLayout = { compute, check, measure, pick, count: BANDS.length };
})();
