/* Scene engine: draws a lesson's diagram as SVG and animates its steps.
   Lessons are plain data (see js/lessons/*.js). Each step has a `do` list of actions:
     {show:[ids]} {hide:[ids]} {focus:[ids]} {note:id, text, dy}
     {flow:edgeId, label, tone, count, gap, dur, delay, reverse, loop}
     {rows:tableId, set:[...], mark:[i...]} {metric:id, v, tone}
     {state:nodeId, s:'ok'|'warn'|'err'|'hot'|''} {label:nodeId, text, sub} {edgeLabel:edgeId, text}
   State actions persist across steps; focus, notes and flows belong to one step. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const XH = 'http://www.w3.org/1999/xhtml';
  const W = 1000, H = 560;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  const ICONS = {
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.4.6 4 2.6 4 6"/>',
    app: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
    queue: '<rect x="2" y="7" width="5" height="10" rx="1"/><rect x="9.5" y="7" width="5" height="10" rx="1"/><rect x="17" y="7" width="5" height="10" rx="1"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    bucket: '<path d="M3 6h18l-2 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><ellipse cx="12" cy="6" rx="9" ry="2.5"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16V5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    stream: '<path d="M2 7c3 0 3-3 6-3s3 3 6 3 3-3 6-3"/><path d="M2 13c3 0 3-3 6-3s3 3 6 3 3-3 6-3"/><path d="M2 19c3 0 3-3 6-3s3 3 6 3 3-3 6-3"/>',
    api: '<path d="M8 6 2 12l6 6M16 6l6 6-6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 14h.01M15 14h.01"/>',
    log: '<path d="M4 4h16M4 9h16M4 14h10M4 19h7"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',
    orbit: '<circle cx="12" cy="12" r="3.6" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-28 12 12)"/><circle cx="20.8" cy="7.3" r="1.4" fill="currentColor" stroke="none"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-5-5"/>',
    dag: '<circle cx="5" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.5 6.5 16.5 11M7.5 17.5l9-5"/>',
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
    alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 9-9M16 7l3 3"/>',
    filter: '<path d="M3 4h18l-7 8v7l-4 2v-9z"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/>',
    practice: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7.5 9.5l3 2.5-3 2.5M13 15h4"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    left: '<path d="m14.5 6-6 6 6 6"/>',
    right: '<path d="m9.5 6 6 6-6 6"/>',
    down: '<path d="m6 9.5 6 6 6-6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    star: '<path d="m12 2 3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z"/>'
  };

  class Scene {
    constructor(svg, metricsEl) {
      this.svg = svg;
      this.metricsEl = metricsEl;
      this.gen = 0;
      this.timers = [];
    }

    load(lesson) {
      this.L = lesson;
      const s = this.svg;
      s.innerHTML = '';
      s.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const defs = el('defs', null, s);
      defs.innerHTML =
        '<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r="1.2" class="grid-dot"/></pattern>' +
        ['base', 'write', 'read', 'err', 'ok', 'warn', 'muted'].map(t =>
          `<marker id="arr-${t}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arrow arrow-${t}"/></marker>`).join('');
      el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#dots)' }, s);
      this.gZones = el('g', null, s);
      this.gEdges = el('g', null, s);
      this.gNodes = el('g', null, s);
      this.gTables = el('g', null, s);
      this.gFlow = el('g', null, s);
      this.gNotes = el('g', null, s);
      this.items = {};
      this.fitNodes(lesson);
      (lesson.zones || []).forEach(z => this.makeZone(z));
      (lesson.nodes || []).forEach(n => this.makeNode(n));
      (lesson.edges || []).forEach(e => this.makeEdge(e));
      (lesson.tables || []).forEach(t => this.makeTable(t));
      this.reset();
    }

    /* Widen any node whose label or sub-label (including texts set later by steps) would overflow its card. */
    fitNodes(lesson) {
      const ctx = (Scene._c || (Scene._c = document.createElement('canvas'))).getContext('2d');
      const width = (txt, font) => { ctx.font = font; return ctx.measureText(txt || '').width; };
      const texts = {};
      (lesson.nodes || []).forEach(n => { texts[n.id] = [[n.label, n.sub]]; });
      (lesson.steps || []).forEach(s => (s.do || []).forEach(a => {
        if (a.label && !a.flow && texts[a.label]) texts[a.label].push([a.text, a.sub]);
      }));
      (lesson.nodes || []).forEach(n => {
        if (n._fitted) return;
        let need = 0;
        texts[n.id].forEach(([l, s]) => {
          need = Math.max(need, width(l, '600 13.5px Inter, system-ui, sans-serif') * 1.06, width(s, '10.5px "JetBrains Mono", Consolas, monospace') * 1.08);
        });
        const w = Math.ceil(54 + need + 14);
        if (w > (n.w || 156)) n.w = Math.min(w, 300);
        n._fitted = true;
      });
    }

    makeZone(z) {
      const g = el('g', { class: `zone ztone-${z.tone || 'base'}` }, this.gZones);
      el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 18, class: 'z-rect' }, g);
      const t = el('text', { x: z.x + 16, y: z.y + 24, class: 'z-label' }, g);
      t.textContent = z.label || '';
      if (z.sub) { const s2 = el('text', { x: z.x + 16, y: z.y + 41, class: 'z-sub' }, g); s2.textContent = z.sub; }
      this.items[z.id] = { type: 'zone', g, data: z };
    }

    makeNode(n) {
      const w = n.w || 156, h = n.h || 60;
      n._w = w; n._h = h;
      const g = el('g', { class: `node tone-${n.tone || 'proc'}`, transform: `translate(${n.x - w / 2},${n.y - h / 2})` }, this.gNodes);
      el('rect', { x: -6, y: -6, width: w + 12, height: h + 12, rx: 16, class: 'n-ring' }, g);
      el('rect', { x: 3, y: 5, width: w, height: h, rx: 12, class: 'n-shadow' }, g);
      el('rect', { x: 0, y: 0, width: w, height: h, rx: 12, class: 'n-card' }, g);
      el('rect', { x: 10, y: h / 2 - 17, width: 34, height: 34, rx: 9, class: 'n-icon-bg' }, g);
      const ic = el('g', { transform: `translate(15,${h / 2 - 12})`, class: 'n-icon' }, g);
      ic.innerHTML = `<g fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.icon] || ICONS.server}</g>`;
      const lab = el('text', { x: 54, y: 0, class: 'n-label' }, g);
      const sub = el('text', { x: 54, y: h / 2 + 14, class: 'n-sub' }, g);
      this.items[n.id] = { type: 'node', g, data: n, lab, sub };
      this.setNodeText(n.id, n.label, n.sub);
    }

    setNodeText(id, label, sub) {
      const it = this.items[id];
      const h = it.data._h;
      it.lab.textContent = label || '';
      it.sub.textContent = sub || '';
      it.lab.setAttribute('y', sub ? h / 2 - 3 : h / 2 + 5);
    }

    clip(a, cx, cy) {
      const dx = cx - a.x, dy = cy - a.y;
      const hw = a._w / 2 + 7, hh = a._h / 2 + 7;
      if (dx === 0 && dy === 0) return { x: a.x, y: a.y };
      const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
      return { x: a.x + dx * t, y: a.y + dy * t };
    }

    makeEdge(e) {
      const a = this.items[e.from].data, b = this.items[e.to].data;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const bend = e.bend || 0;
      const cx = mx - (dy / len) * bend, cy = my + (dx / len) * bend;
      const p1 = this.clip(a, bend ? cx : b.x, bend ? cy : b.y);
      const p2 = this.clip(b, bend ? cx : a.x, bend ? cy : a.y);
      const d = bend ? `M${p1.x},${p1.y} Q${cx},${cy} ${p2.x},${p2.y}` : `M${p1.x},${p1.y} L${p2.x},${p2.y}`;
      const tone = e.tone || 'base';
      const g = el('g', { class: `edge etone-${tone}${e.dashed ? ' dashed' : ''}` }, this.gEdges);
      const path = el('path', { d, class: 'e-line', 'marker-end': `url(#arr-${tone})` }, g);
      if (e.both) path.setAttribute('marker-start', `url(#arr-${tone})`);
      const lg = el('g', { class: 'e-label' }, g);
      const lr = el('rect', { rx: 6, class: 'e-label-bg' }, lg);
      const lt = el('text', { class: 'e-label-text', 'text-anchor': 'middle' }, lg);
      this.items[e.id] = { type: 'edge', g, data: e, path, lg, lr, lt };
      this.setEdgeLabel(e.id, e.label);
    }

    setEdgeLabel(id, text) {
      const it = this.items[id];
      if (!text) { it.lg.style.display = 'none'; return; }
      it.lg.style.display = '';
      const p = it.path.getPointAtLength(it.path.getTotalLength() / 2);
      const off = it.data.labelOffset || [0, -10];
      const w = text.length * 6.4 + 14;
      it.lt.textContent = text;
      it.lt.setAttribute('x', p.x + off[0]);
      it.lt.setAttribute('y', p.y + off[1] + 4);
      it.lr.setAttribute('x', p.x + off[0] - w / 2);
      it.lr.setAttribute('y', p.y + off[1] - 9);
      it.lr.setAttribute('width', w);
      it.lr.setAttribute('height', 18);
    }

    makeTable(t) {
      const fo = el('foreignObject', { x: t.x, y: t.y, width: t.w || 260, height: t.h || 300, class: 'tbl-fo' }, this.gTables);
      const div = document.createElementNS(XH, 'div');
      div.className = 'tbl';
      fo.appendChild(div);
      this.items[t.id] = { type: 'table', g: fo, data: t, div };
    }

    setRows(id, rows, mark) {
      const it = this.items[id];
      if (!it) return;
      const t = it.data;
      const marks = new Set(mark || []);
      let html = `<div class="tbl-title">${esc(t.title)}${t.sub ? `<span>${esc(t.sub)}</span>` : ''}</div>`;
      html += '<table><thead><tr>' + t.cols.map(c => `<th>${esc(c)}</th>`).join('') + '</tr></thead><tbody>';
      (rows || []).forEach((r, i) => {
        const cells = Array.isArray(r) ? r : r.c;
        const tone = Array.isArray(r) ? '' : (r.t || '');
        html += `<tr class="${tone ? 'r-' + tone : ''}${marks.has(i) ? ' flash' : ''}">` + cells.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>';
      });
      if (!rows || !rows.length) html += `<tr class="r-empty"><td colspan="${t.cols.length}">${esc(t.empty || 'no rows yet')}</td></tr>`;
      html += '</tbody></table>';
      it.div.innerHTML = html;
    }

    setMetric(id, v, tone) {
      const m = this.metricsEl && this.metricsEl.querySelector(`[data-metric="${id}"]`);
      if (!m) return;
      m.querySelector('.m-val').textContent = v;
      m.className = 'metric' + (tone ? ' mt-' + tone : '');
      m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump');
    }

    setVisible(id, on) {
      const it = this.items[id];
      if (it) it.g.classList.toggle('is-hidden', !on);
    }

    reset() {
      for (const id in this.items) {
        const it = this.items[id];
        it.g.classList.toggle('is-hidden', !!it.data.hidden);
        it.g.classList.remove('focus', 'st-ok', 'st-warn', 'st-err', 'st-hot');
        if (it.type === 'node') this.setNodeText(id, it.data.label, it.data.sub);
        if (it.type === 'edge') this.setEdgeLabel(id, it.data.label);
        if (it.type === 'table') this.setRows(id, it.data.rows || [], []);
      }
      (this.L.metrics || []).forEach(m => {
        const e = this.metricsEl && this.metricsEl.querySelector(`[data-metric="${m.id}"]`);
        if (e) { e.querySelector('.m-val').textContent = m.v; e.className = 'metric'; }
      });
      this.svg.classList.remove('dimmed');
    }

    clearStepFx() {
      this.gen++;
      this.timers.forEach(clearTimeout);
      this.timers = [];
      this.gFlow.innerHTML = '';
      this.gNotes.innerHTML = '';
      this.svg.classList.remove('dimmed');
      for (const id in this.items) this.items[id].g.classList.remove('focus');
    }

    /* Draw the scene as it looks at step i and animate that step. Returns the animation length in ms. */
    goTo(steps, i, animate) {
      this.clearStepFx();
      this.reset();
      for (let k = 0; k < i; k++) (steps[k].do || []).forEach(a => this.apply(a, false));
      let t = 0;
      (steps[i].do || []).forEach(a => { t = Math.max(t, this.apply(a, animate !== false) || 0); });
      return t;
    }

    apply(a, live) {
      if (a.flow) return live ? this.flow(a) : 0;   // checked first: flows also carry a `label`
      if (a.note) { if (live) this.note(a); return 0; }
      if (a.show) { a.show.forEach(id => this.setVisible(id, true)); return 0; }
      if (a.hide) { a.hide.forEach(id => this.setVisible(id, false)); return 0; }
      if (a.rows) { this.setRows(a.rows, a.set, live ? a.mark : []); return 0; }
      if (a.metric) { this.setMetric(a.metric, a.v, a.tone); return 0; }
      if (a.state) {
        const it = this.items[a.state];
        if (it) { it.g.classList.remove('st-ok', 'st-warn', 'st-err', 'st-hot'); if (a.s) it.g.classList.add('st-' + a.s); }
        return 0;
      }
      if (a.label) { const it = this.items[a.label]; if (it) this.setNodeText(a.label, a.text != null ? a.text : it.data.label, a.sub != null ? a.sub : it.data.sub); return 0; }
      if (a.edgeLabel) { this.setEdgeLabel(a.edgeLabel, a.text); return 0; }
      if (!live) return 0;
      if (a.focus) {
        this.svg.classList.add('dimmed');
        a.focus.forEach(id => { const it = this.items[id]; if (it) it.g.classList.add('focus'); });
        return 0;
      }
      if (a.note) { this.note(a); return 0; }
      if (a.flow) return this.flow(a);
      return 0;
    }

    note(a) {
      const it = this.items[a.note];
      let cx, top;
      if (it && it.type === 'node') { cx = it.data.x; top = it.data.y - it.data._h / 2; }
      else if (it && it.type === 'table') { cx = it.data.x + (it.data.w || 260) / 2; top = it.data.y; }
      else if (a.x != null) { cx = a.x; top = a.y; }
      else return;
      const w = a.w || 230;
      let below = a.below;
      const itemH = it ? (it.type === 'table' ? it.div.offsetHeight : it.data._h || 0) : 0;
      let y = below ? top + itemH + 8 : top - 96 + (a.dy || 0);
      if (!below && y < -40) { below = true; y = top + itemH + 8; }      // no room above: flip below
      if (below && y + 50 > H) { below = false; y = top - 96; }            // no room below: flip above
      y = Math.max(-40, Math.min(H - 60, y));
      const fo = el('foreignObject', { x: Math.max(4, Math.min(W - w - 4, cx - w / 2)), y, width: w, height: 90, class: 'note-fo' }, this.gNotes);
      const div = document.createElementNS(XH, 'div');
      div.className = 'note-wrap' + (below ? ' below' : '');
      div.innerHTML = `<div class="note">${esc(a.text)}</div>`;
      fo.appendChild(div);
    }

    flow(a) {
      const it = this.items[a.flow];
      if (!it) return 0;
      const path = it.path;
      const len = path.getTotalLength();
      // Respect the OS "reduce motion" setting: one packet, a short hop, no looping.
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) a = Object.assign({}, a, { count: 1, dur: 500, loop: false, delay: Math.min(a.delay || 0, 300) });
      const count = a.count || 1, gap = a.gap || 360, dur = a.dur || 1500, delay = a.delay || 0;
      const tone = a.tone || it.data.tone || 'write';
      const gen = this.gen;
      const target = this.items[a.reverse ? it.data.from : it.data.to];
      const spawn = () => {
        if (gen !== this.gen) return;
        const g = el('g', { class: `packet ptone-${tone}` }, this.gFlow);
        el('circle', { r: 11, class: 'p-halo' }, g);
        el('circle', { r: 6, class: 'p-dot' }, g);
        if (a.label) {
          const w = a.label.length * 6.4 + 14;
          el('rect', { x: -w / 2, y: -31, width: w, height: 18, rx: 6, class: 'p-chip' }, g);
          const tx = el('text', { x: 0, y: -18, 'text-anchor': 'middle', class: 'p-text' }, g);
          tx.textContent = a.label;
        }
        const start = performance.now();
        const step = now => {
          if (gen !== this.gen) { g.remove(); return; }
          let t = Math.min(1, (now - start) / dur);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const p = path.getPointAtLength(len * (a.reverse ? 1 - e : e));
          g.setAttribute('transform', `translate(${p.x},${p.y})`);
          if (t < 1) requestAnimationFrame(step);
          else {
            g.remove();
            if (target && target.type === 'node') {
              target.g.classList.remove('ping'); void target.g.getBBox(); target.g.classList.add('ping');
              this.timers.push(setTimeout(() => target.g.classList.remove('ping'), 450));
            }
            if (a.loop) this.timers.push(setTimeout(spawn, gap * count));
          }
        };
        requestAnimationFrame(step);
      };
      for (let i = 0; i < count; i++) this.timers.push(setTimeout(spawn, delay + i * gap));
      return delay + (count - 1) * gap + dur;
    }
  }

  window.DEScene = Scene;
  window.DEReducedMotionAware = true;
  window.DEIcons = ICONS;
})();
