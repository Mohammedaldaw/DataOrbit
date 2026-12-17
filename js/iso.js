/* Isometric scene engine (lessons with view: 'iso').
   Nodes sit on an isometric floor as 3D blocks; edges run along the floor; data packets glow and travel
   along them and keep looping while a step is on screen, so the scene is always alive.
   Tables, notes and node info are HTML cards layered over the stage.

   Authoring (grid units, 1 unit = one tile):
     nodes:  {id, gx, gy, label, sub, icon, tone, size, info:{en,ar}, hidden}
     edges:  {id, from, to, tone, label, route:'xy'|'yx'|'direct', dashed, hidden}
     zones:  {id, gx, gy, gw, gh, label, tone, hidden}           (gx,gy = top corner tile, gw,gh = size in tiles)
     tables: {id, dock:'tl'|'tr'|'bl'|'br'|'ml'|'mr', w, title, sub, cols, rows, hidden}
   Step actions are the same as the flat engine (show, hide, focus, note, flow, rows, metric, state, label, edgeLabel);
   flows loop by default here; pass loop:false for a one-shot. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const TILE = 125;                 // plane units per grid tile
  const HS = 42;                    // half footprint of a block
  const C30 = Math.cos(Math.PI / 6), S30 = 0.5;

  const P = (x, y) => ({ X: (x - y) * C30, Y: (x + y) * S30 });
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pts = arr => arr.map(p => p.X.toFixed(1) + ',' + p.Y.toFixed(1)).join(' ');

  class IsoScene {
    constructor(svg, overlay) {
      this.svg = svg;
      this.overlay = overlay;          // HTML layer: .iso-metrics, .iso-tables, .iso-notes live inside
      this.gen = 0;
      this.timers = [];
      this.lang = 'en';
      this.T = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v.en || '') : (v == null ? '' : v);
    }

    /* ---------- build ---------- */
    load(L) {
      this.L = L;
      const s = this.svg;
      s.innerHTML = '';
      s.classList.add('iso');
      this.items = {};
      const nodes = (L.nodes || []).map(n => Object.assign(n, { _x: n.gx * TILE, _y: n.gy * TILE, _hs: HS * (n.size || 1), _bh: 20 * (n.size || 1) }));

      // camera: fit every node (hidden ones too, so it never jumps) and every zone
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const grow = (X, Y) => { minX = Math.min(minX, X); maxX = Math.max(maxX, X); minY = Math.min(minY, Y); maxY = Math.max(maxY, Y); };
      nodes.forEach(n => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const p = P(n._x + a * n._hs, n._y + b * n._hs); grow(p.X, p.Y - n._bh - 30); grow(p.X, p.Y + 46); }); });
      (L.zones || []).forEach(z => { [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([a, b]) => { const p = P((z.gx - 0.5 + a * z.gw) * TILE, (z.gy - 0.5 + b * z.gh) * TILE); grow(p.X, p.Y); }); });
      const padX = 60, padTop = 50, padBottom = 40;
      this.vb = { x: minX - padX, y: minY - padTop, w: (maxX - minX) + padX * 2, h: (maxY - minY) + padTop + padBottom };
      s.setAttribute('viewBox', `${this.vb.x} ${this.vb.y} ${this.vb.w} ${this.vb.h}`);
      s.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      // text scale: keep labels readable (≥ ~12px on screen) when the diagram is shrunk to fit
      const cw = s.clientWidth || 900, ch = s.clientHeight || 500;
      const fit = Math.min(cw / this.vb.w, ch / this.vb.h);
      this.k = Math.min(1.9, Math.max(1, 0.95 / fit));
      s.style.setProperty('--fs', this.k.toFixed(3));

      const defs = el('defs', null, s);
      defs.innerHTML = `
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>` +
        ['base', 'write', 'read', 'err', 'ok', 'warn', 'muted'].map(t =>
          `<marker id="iarr-${t}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arrow arrow-${t}"/></marker>`).join('');

      this.gFloor = el('g', { class: 'i-floor' }, s);
      this.gZones = el('g', null, s);
      this.gEdges = el('g', null, s);
      this.gFlow = el('g', null, s);
      this.gNodes = el('g', null, s);
      this.gLabels = el('g', { class: 'i-labels' }, s);   // labels on top so blocks in front never hide them
      this.drawFloor(nodes);
      (L.zones || []).forEach(z => this.makeZone(z));
      // draw blocks back-to-front so nearer blocks overlap farther ones
      nodes.slice().sort((a, b) => (a._x + a._y) - (b._x + b._y)).forEach(n => this.makeNode(n));
      (L.edges || []).forEach(e => this.makeEdge(e));

      // HTML overlay
      this.overlay.innerHTML = '<div class="iso-tables"></div><div class="iso-notes"></div><div class="iso-pop" hidden></div>';
      this.tablesEl = this.overlay.querySelector('.iso-tables');
      this.notesEl = this.overlay.querySelector('.iso-notes');
      this.popEl = this.overlay.querySelector('.iso-pop');
      (L.tables || []).forEach(t => this.makeTable(t));
      this.reset();
    }

    drawFloor(nodes) {
      if (!nodes.length) return;
      let gx0 = Infinity, gx1 = -Infinity, gy0 = Infinity, gy1 = -Infinity;
      nodes.forEach(n => { gx0 = Math.min(gx0, n.gx); gx1 = Math.max(gx1, n.gx); gy0 = Math.min(gy0, n.gy); gy1 = Math.max(gy1, n.gy); });
      (this.L.zones || []).forEach(z => { gx0 = Math.min(gx0, z.gx); gy0 = Math.min(gy0, z.gy); gx1 = Math.max(gx1, z.gx + z.gw - 1); gy1 = Math.max(gy1, z.gy + z.gh - 1); });
      const x0 = (gx0 - 1) * TILE, x1 = (gx1 + 1) * TILE, y0 = (gy0 - 1) * TILE, y1 = (gy1 + 1) * TILE;
      el('polygon', { points: pts([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)]), class: 'i-plate' }, this.gFloor);
      const step = TILE / 3;
      for (let x = x0; x <= x1 + 0.1; x += step) { const a = P(x, y0), b = P(x, y1); el('line', { x1: a.X, y1: a.Y, x2: b.X, y2: b.Y, class: 'i-grid' }, this.gFloor); }
      for (let y = y0; y <= y1 + 0.1; y += step) { const a = P(x0, y), b = P(x1, y); el('line', { x1: a.X, y1: a.Y, x2: b.X, y2: b.Y, class: 'i-grid' }, this.gFloor); }
    }

    makeZone(z) {
      const g = el('g', { class: `zone i-zone ztone-${z.tone || 'base'}` }, this.gZones);
      const x0 = (z.gx - 0.5) * TILE, y0 = (z.gy - 0.5) * TILE, x1 = x0 + z.gw * TILE, y1 = y0 + z.gh * TILE;
      el('polygon', { points: pts([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)]), class: 'z-rect' }, g);
      const lp = P(x0, y0);
      const t = el('text', { x: lp.X, y: lp.Y - 10, class: 'z-label', 'text-anchor': 'middle' }, g);
      t.textContent = this.T(z.label);
      this.items[z.id] = { type: 'zone', g, data: z };
    }

    makeNode(n) {
      const { _x: x, _y: y, _hs: hs, _bh: bh } = n;
      const top = P(x - hs, y - hs), right = P(x + hs, y - hs), bottom = P(x + hs, y + hs), left = P(x - hs, y + hs);
      const up = p => ({ X: p.X, Y: p.Y - bh });
      const g = el('g', { class: `node i-node tone-${n.tone || 'proc'}`, tabindex: '0', role: 'button', 'aria-label': `${n.label}${n.sub ? ', ' + n.sub : ''}` }, this.gNodes);
      const inner = el('g', { class: 'i-body' }, g);
      el('polygon', { points: pts([P(x - hs - 12, y - hs - 12), P(x + hs + 12, y - hs - 12), P(x + hs + 12, y + hs + 12), P(x - hs - 12, y + hs + 12)]), class: 'n-ring' }, inner);
      el('ellipse', { cx: P(x, y).X, cy: P(x, y).Y + 6, rx: hs * 1.5, ry: hs * 0.75, class: 'i-shadow', filter: 'url(#soft)' }, inner);
      el('polygon', { points: pts([up(left), up(bottom), bottom, left]), class: 'i-side-l' }, inner);
      el('polygon', { points: pts([up(bottom), up(right), right, bottom]), class: 'i-side-r' }, inner);
      el('polygon', { points: pts([up(top), up(right), up(bottom), up(left)]), class: 'n-card i-top' }, inner);
      const c = P(x, y);
      const isz = 30 * (n.size || 1);
      const ic = el('g', { transform: `translate(${c.X - isz / 2},${c.Y - bh - isz / 2}) scale(${isz / 24})`, class: 'n-icon' }, inner);
      ic.innerHTML = `<g fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${(window.DEIcons || {})[n.icon] || ''}</g>`;
      const ly = bottom.Y + 10 + 14 * this.k;
      const lg = el('g', { class: `node i-node i-lab tone-${n.tone || 'proc'}` }, this.gLabels);
      const lab = el('text', { x: c.X, y: ly, class: 'n-label', 'text-anchor': 'middle' }, lg);
      const sub = el('text', { x: c.X, y: ly + 15 * this.k, class: 'n-sub', 'text-anchor': 'middle' }, lg);
      this.items[n.id] = { type: 'node', g, g2: lg, data: n, lab, sub, anchor: { X: c.X, Y: c.Y - bh - 18 }, foot: bottom };
      this.setNodeText(n.id, n.label, n.sub);
      const open = () => this.showInfo(n);
      g.addEventListener('click', open);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      g.addEventListener('mouseenter', () => this.hoverLinks(n.id, true));
      g.addEventListener('mouseleave', () => this.hoverLinks(n.id, false));
    }

    setNodeText(id, label, sub) {
      const it = this.items[id];
      it.lab.textContent = this.T(label);
      it.sub.textContent = this.T(sub);
    }

    makeEdge(e) {
      const a = this.items[e.from].data, b = this.items[e.to].data;
      let route = e.route || ((a._x !== b._x && a._y !== b._y) ? 'xy' : 'direct');
      let plane;
      if (route === 'xy') plane = [[a._x, a._y], [b._x, a._y], [b._x, b._y]];
      else if (route === 'yx') plane = [[a._x, a._y], [a._x, b._y], [b._x, b._y]];
      else plane = [[a._x, a._y], [b._x, b._y]];
      // trim the ends to the edge of each block footprint
      const trim = (p, q, d) => { const dx = q[0] - p[0], dy = q[1] - p[1]; const L = Math.max(Math.abs(dx), Math.abs(dy)) || 1; return [p[0] + dx / L * d, p[1] + dy / L * d]; };
      plane[0] = trim(plane[0], plane[1], a._hs + 14);
      const n = plane.length;
      plane[n - 1] = trim(plane[n - 1], plane[n - 2], b._hs + 16);
      const sp = plane.map(p => P(p[0], p[1]));
      const d = 'M' + sp.map(p => p.X.toFixed(1) + ',' + p.Y.toFixed(1)).join(' L');
      const tone = e.tone || 'base';
      const g = el('g', { class: `edge i-edge etone-${tone}${e.dashed ? ' dashed' : ''}` }, this.gEdges);
      el('path', { d, class: 'e-under' }, g);
      const path = el('path', { d, class: 'e-line', 'marker-end': `url(#iarr-${tone})` }, g);
      if (e.both) path.setAttribute('marker-start', `url(#iarr-${tone})`);
      const flowLine = el('path', { d, class: 'e-flow' }, g);
      const lg = el('g', { class: 'e-label' }, g);
      const lr = el('rect', { rx: 7, class: 'e-label-bg' }, lg);
      const lt = el('text', { class: 'e-label-text', 'text-anchor': 'middle' }, lg);
      this.items[e.id] = { type: 'edge', g, data: e, path, flowLine, lg, lr, lt };
      this.setEdgeLabel(e.id, e.label);
    }

    setEdgeLabel(id, text) {
      const it = this.items[id];
      text = this.T(text);
      if (!text) { it.lg.style.display = 'none'; return; }
      it.lg.style.display = '';
      const p = it.path.getPointAtLength(it.path.getTotalLength() / 2);
      const k = this.k || 1, w = (text.length * 6.6 + 16) * k;
      it.lt.textContent = text;
      it.lt.setAttribute('x', p.x); it.lt.setAttribute('y', p.y - 7 * k);
      it.lr.setAttribute('x', p.x - w / 2); it.lr.setAttribute('y', p.y - 21 * k); it.lr.setAttribute('width', w); it.lr.setAttribute('height', 19 * k);
    }

    makeTable(t) {
      const div = document.createElement('div');
      div.className = `iso-card dock-${t.dock || 'tr'}`;   // width comes from the stage's --cardw column
      this.tablesEl.appendChild(div);
      this.items[t.id] = { type: 'table', g: div, data: t, div };
    }

    setRows(id, rows, mark) {
      const it = this.items[id];
      if (!it || it.type !== 'table') return;
      const t = it.data, marks = new Set(mark || []);
      let h = `<div class="tbl-title">${esc(this.T(t.title))}${t.sub ? `<span>${esc(this.T(t.sub))}</span>` : ''}</div><table><thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>`;
      (rows || []).forEach((r, i) => {
        const cells = Array.isArray(r) ? r : r.c, tone = Array.isArray(r) ? '' : (r.t || '');
        h += `<tr class="${tone ? 'r-' + tone : ''}${marks.has(i) ? ' flash' : ''}">${cells.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`;
      });
      if (!rows || !rows.length) h += `<tr class="r-empty"><td colspan="${t.cols.length}">${esc(this.T(t.empty) || '—')}</td></tr>`;
      it.div.innerHTML = `<div class="tbl">${h}</tbody></table></div>`;
    }

    setMetric(id, v, tone) {
      const m = this.overlay.parentNode.querySelector(`[data-metric="${id}"]`);
      if (!m) return;
      m.querySelector('.m-val').textContent = this.T(v);
      m.className = 'metric' + (tone ? ' mt-' + tone : '');
      m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump');
    }

    // apply a class change to an item's block and (for nodes) its label layer
    cls(it, fn) { fn(it.g.classList); if (it.g2) fn(it.g2.classList); }
    setVisible(id, on) { const it = this.items[id]; if (it) this.cls(it, c => c.toggle('is-hidden', !on)); }

    reset() {
      for (const id in this.items) {
        const it = this.items[id];
        this.cls(it, c => { c.toggle('is-hidden', !!it.data.hidden); c.remove('focus', 'st-ok', 'st-warn', 'st-err', 'st-hot', 'active'); });
        if (it.type === 'node') this.setNodeText(id, it.data.label, it.data.sub);
        if (it.type === 'edge') this.setEdgeLabel(id, it.data.label);
        if (it.type === 'table') this.setRows(id, it.data.rows || [], []);
      }
      (this.L.metrics || []).forEach(m => {
        const e = this.overlay.parentNode.querySelector(`[data-metric="${m.id}"]`);
        if (e) { e.querySelector('.m-val').textContent = this.T(m.v); e.className = 'metric'; }
      });
      this.svg.classList.remove('dimmed');
      this.overlay.classList.remove('dimmed');
    }

    clearStepFx() {
      this.gen++;
      this.timers.forEach(clearTimeout);
      this.timers = [];
      this.gFlow.innerHTML = '';
      if (this.notesEl) this.notesEl.innerHTML = '';
      this.svg.classList.remove('dimmed');
      this.overlay.classList.remove('dimmed');
      for (const id in this.items) this.cls(this.items[id], c => c.remove('focus', 'active'));
    }

    // hold: indices of this step's actions that wait for their cue word (fired later through cue()).
    goTo(steps, i, animate, hold) {
      this.clearStepFx();
      this.reset();
      this.hidePop();
      for (let k = 0; k < i; k++) (steps[k].do || []).forEach(a => this.apply(a, false));
      let t = 0;
      (steps[i].do || []).forEach((a, n) => { if (!(hold && hold.has(n))) t = Math.max(t, this.apply(a, animate !== false) || 0); });
      if (animate !== false && !(hold && hold.size)) this.ambientFlows(steps[i]);
      return t;
    }
    cue(a) { return this.apply(a, true) || 0; }

    // A step without packets of its own still shows data moving: packets loop along the arrows in view
    // (only between the highlighted blocks when the step highlights some), so a learner who missed it sees it again.
    ambientFlows(step) {
      if ((step.do || []).some(a => a.flow)) return;
      const focus = new Set(); (step.do || []).forEach(a => (a.focus || []).forEach(id => focus.add(id)));
      const vis = id => { const it = this.items[id]; return it && (it.visible !== undefined ? it.visible : !(it.g && it.g.classList.contains('is-hidden'))); };
      let edges = (this.L.edges || []).filter(e => !e.dashed && vis(e.id) && vis(e.from) && vis(e.to));
      if (focus.size) {
        const tight = edges.filter(e => focus.has(e.id) || (focus.has(e.from) && focus.has(e.to)));
        edges = tight.length ? tight : edges.filter(e => focus.has(e.from) || focus.has(e.to));
      }
      edges.slice(0, 6).forEach((e, k) => this.flow({ flow: e.id, delay: 300 + k * 380 }));
    }

    apply(a, live) {
      if (a.flow) return live ? this.flow(a) : 0;
      if (a.note) { if (live) this.timers.push(setTimeout(() => this.note(a), 30)); return 0; }
      if (a.show) { a.show.forEach(id => this.setVisible(id, true)); return 0; }
      if (a.hide) { a.hide.forEach(id => this.setVisible(id, false)); return 0; }
      if (a.rows) { this.setRows(a.rows, a.set, live ? a.mark : []); return 0; }
      if (a.metric) { this.setMetric(a.metric, a.v, a.tone); return 0; }
      if (a.state) { const it = this.items[a.state]; if (it) this.cls(it, c => { c.remove('st-ok', 'st-warn', 'st-err', 'st-hot'); if (a.s) c.add('st-' + a.s); }); return 0; }
      if (a.label) { const it = this.items[a.label]; if (it) this.setNodeText(a.label, a.text != null ? a.text : it.data.label, a.sub != null ? a.sub : it.data.sub); return 0; }
      if (a.edgeLabel) { this.setEdgeLabel(a.edgeLabel, a.text); return 0; }
      if (a.focus && live) {
        this.svg.classList.add('dimmed'); this.overlay.classList.add('dimmed');
        a.focus.forEach(id => { const it = this.items[id]; if (it) this.cls(it, c => c.add('focus')); });
      }
      return 0;
    }

    /* ---------- overlays ---------- */
    toStage(X, Y) {
      const m = this.svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
      const pt = this.svg.createSVGPoint(); pt.x = X; pt.y = Y;
      const s = pt.matrixTransform(m), r = this.overlay.getBoundingClientRect();
      return { x: s.x - r.left, y: s.y - r.top };
    }

    note(a) {
      const it = this.items[a.note];
      if (!it || !this.notesEl) return;
      let pos;
      if (it.type === 'node') pos = this.toStage(it.anchor.X, it.anchor.Y - 10);
      else if (it.type === 'table') { const r = it.div.getBoundingClientRect(), o = this.overlay.getBoundingClientRect(); pos = { x: r.left - o.left + r.width / 2, y: r.bottom - o.top + 8 + 60 }; }
      else return;
      const d = document.createElement('div');
      d.className = 'iso-note' + (it.type === 'table' ? ' below' : '');
      d.textContent = this.T(a.text);
      d.style.left = pos.x + 'px';
      d.style.top = pos.y + 'px';
      this.notesEl.appendChild(d);
      // keep inside the stage
      const r = d.getBoundingClientRect(), o = this.overlay.getBoundingClientRect();
      if (r.left < o.left + 8) d.style.left = (pos.x + (o.left + 8 - r.left)) + 'px';
      if (r.right > o.right - 8) d.style.left = (pos.x - (r.right - o.right + 8)) + 'px';
      if (r.top < o.top + 56) { d.classList.add('below'); d.style.top = (pos.y + 70) + 'px'; }
    }

    showInfo(n) {
      const info = this.T(n.info) || this.T(n.sub);
      const it = this.items[n.id];
      const pos = this.toStage(it.anchor.X, it.anchor.Y);
      this.popEl.hidden = false;
      this.popEl.innerHTML = `<button class="pop-x" aria-label="Close">×</button><b>${esc(this.T(n.label))}</b><p>${esc(info)}</p>`;
      this.popEl.style.left = pos.x + 'px';
      this.popEl.style.top = pos.y + 'px';
      this.popEl.querySelector('.pop-x').onclick = () => this.hidePop();
      const r = this.popEl.getBoundingClientRect(), o = this.overlay.getBoundingClientRect();
      if (r.left < o.left + 8) this.popEl.style.left = (pos.x + (o.left + 8 - r.left)) + 'px';
      if (r.right > o.right - 8) this.popEl.style.left = (pos.x - (r.right - o.right + 8)) + 'px';
      if (r.top < o.top + 8) this.popEl.style.top = (pos.y + (o.top + 8 - r.top)) + 'px';
    }
    hidePop() { if (this.popEl) this.popEl.hidden = true; }

    hoverLinks(id, on) {
      (this.L.edges || []).forEach(e => { if (e.from === id || e.to === id) this.items[e.id].g.classList.toggle('hover', on); });
    }

    /* ---------- packets ---------- */
    flow(a) {
      const it = this.items[a.flow];
      if (!it) return 0;
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Packets always loop, even with "reduce motion": the moving packet IS the explanation, and a learner who
      // missed it must be able to see it again. Reduced motion only makes it calmer (one packet, slower).
      const loop = a.loop !== false;
      const count = reduce ? 1 : (a.count || 1), gap = a.gap || 420, dur = reduce ? 2200 : (a.dur || 1700), delay = a.delay || 0;
      const tone = a.tone || it.data.tone || 'write';
      const gen = this.gen, path = it.path, len = path.getTotalLength();
      const target = this.items[a.reverse ? it.data.from : it.data.to];
      const label = this.T(a.label);
      this.timers.push(setTimeout(() => { if (gen === this.gen) { it.g.classList.add('active'); it.flowLine.setAttribute('class', `e-flow on ftone-${tone}`); } }, delay));
      const spawn = () => {
        if (gen !== this.gen) return;
        const g = el('g', { class: `packet ptone-${tone}` }, this.gFlow);
        const k = this.k || 1;
        el('circle', { r: 13 * Math.min(k, 1.4), class: 'p-halo' }, g);
        el('circle', { r: 6 * Math.min(k, 1.4), class: 'p-dot', filter: 'url(#glow)' }, g);
        if (label) {
          const chip = el('g', { transform: `scale(${k})` }, g);
          const w = label.length * 6.6 + 16;
          el('rect', { x: -w / 2, y: -34, width: w, height: 20, rx: 7, class: 'p-chip' }, chip);
          const tx = el('text', { x: 0, y: -20, 'text-anchor': 'middle', class: 'p-text' }, chip);
          tx.textContent = label;
        }
        const start = performance.now();
        const stepFn = now => {
          if (gen !== this.gen) { g.remove(); return; }
          const t = Math.min(1, (now - start) / dur);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const p = path.getPointAtLength(len * (a.reverse ? 1 - e : e));
          g.setAttribute('transform', `translate(${p.x},${p.y})`);
          g.style.opacity = t < 0.08 ? t / 0.08 : (t > 0.92 ? (1 - t) / 0.08 : 1);
          if (t < 1) requestAnimationFrame(stepFn);
          else {
            g.remove();
            if (target && target.type === 'node') {
              target.g.classList.remove('ping'); void target.g.getBBox(); target.g.classList.add('ping');
              this.timers.push(setTimeout(() => target.g.classList.remove('ping'), 420));
            }
          }
        };
        requestAnimationFrame(stepFn);
      };
      const burst = () => {
        if (gen !== this.gen) return;
        for (let i = 0; i < count; i++) this.timers.push(setTimeout(spawn, i * gap));
        if (loop) this.timers.push(setTimeout(burst, (count - 1) * gap + dur + 500 + (a.pause || 0)));
      };
      this.timers.push(setTimeout(burst, delay));
      return delay + (count - 1) * gap + dur;
    }
  }

  window.DEIsoScene = IsoScene;
})();
