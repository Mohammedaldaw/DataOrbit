/* DataOrbit pipeline lab (#/practice/pipeline): a pipeline has a problem. Watch it fail, say what is wrong, change the
   settings, and run it again against the same orders. js/labs/pipe-sim.js runs it; js/labs/pipe-data.js holds the incidents.

   One step is on screen at a time: watch, explain, fix. The order is deliberate (docs/research/interactive-learning/report.md): you see the failure and commit to a diagnosis
   before anything is explained. Solved incidents come back on the same schedule as the quiz cards (js/app/fsrs.js).
   Registers itself in window.DE_LABS; js/app/app.js shows the Practice page and mounts the lab. */
(function () {
  'use strict';
  const Sim = window.DEPipe, ALL = window.DE_PIPES, KNOBS = window.DE_PIPE_KNOBS, N = Sim.TICKS - 1;
  const byId = Object.fromEntries(ALL.map(c => [c.id, c]));
  const CALM = () => window.DEMotion.calm();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const sar = n => n.toLocaleString('en-US');
  let S = null, api = null;
  const $ = s => S.root.querySelector(s), esc = s => api.esc(s);
  const cards = () => api.store.get('pipeCards', {}), isDue = k => k && k.due <= Date.now();

  /* ---------------- the drawing ---------------- */
  function colors() {
    const cs = getComputedStyle(S.root), g = n => cs.getPropertyValue(n).trim();
    S.col = { ink: g('--ink'), ink2: g('--ink-2'), ink3: g('--ink-3'), line: g('--line-2'), bg: g('--bg'), bg2: g('--bg-2'), panel: g('--panel'), accent: g('--accent'), read: g('--c-read'), ok: g('--c-ok'), warn: g('--c-warn'), err: g('--c-err'), sans: g('--sans'), mono: g('--mono') };
  }
  function size() {
    const cv = $('.pp-cv'); if (!cv) return; const d = Math.min(2, window.devicePixelRatio || 1), w = cv.parentElement.clientWidth, P = S.run.cfg.partitions;
    S.W = w; S.rowH = P > 4 ? 46 : 64; S.H = 74 + P * S.rowH + (side() ? 62 : 8) + (S.run.cfg.windows ? 78 : 0); cv.width = w * d; cv.height = S.H * d; cv.style.height = S.H + 'px'; S.dpr = d;
  }
  const side = () => S.run.cfg.poison && S.run.cfg.dlq || S.run.cfg.late;   // a second way out, for orders that never reach the warehouse
  function box(x, y, w, h, r, fill, stroke) { const c = S.ctx; c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); } }
  function text(t, x, y, o) { const c = S.ctx; o = o || {}; c.font = `${o.w || 500} ${o.s || 12}px ${S.col[o.f || 'sans']}`; c.fillStyle = o.c || S.col.ink2; c.textAlign = o.a || 'left'; c.textBaseline = 'middle'; c.fillText(t, x, y); }
  function ball(x, y, bad, color, r, word) {
    const c = S.ctx; c.beginPath(); c.fillStyle = color;
    if (bad) { r += 3; c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); } else c.arc(x, y, r, 0, 7); c.fill();
    if (word) text(word, x, y + 0.5, { a: 'center', s: 10, w: 800, c: S.col.bg });
  }
  // a road from a to b that leaves and arrives level, and the place u of the way along it (0 to 1)
  const road = (a, b, u) => { const h = (b[0] - a[0]) * 0.5, v = 1 - u, k = [[a[0], a[1]], [a[0] + h, a[1]], [b[0] - h, b[1]], [b[0], b[1]]]; return [0, 1].map(i => v ** 3 * k[0][i] + 3 * v * v * u * k[1][i] + 3 * v * u * u * k[2][i] + u ** 3 * k[3][i]); };
  function line(a, b, color, arrow) {
    const c = S.ctx, h = (b[0] - a[0]) * 0.5; c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.bezierCurveTo(a[0] + h, a[1], b[0] - h, b[1], b[0], b[1]); c.stroke();
    if (arrow) { c.beginPath(); c.moveTo(b[0] - 8, b[1] - 6); c.lineTo(b[0], b[1]); c.lineTo(b[0] - 8, b[1] + 6); c.stroke(); }
  }
  // An order is on the road long enough to follow it with your eyes: COME seconds to the queue, GO seconds through a consumer
  const COME = 6, GO = 9;
  function draw() {
    if (!S || !S.run || !S.ctx) return;
    const R = S.run, C = S.col, c = S.ctx, t = Math.floor(S.t), F = R.frames[t], prev = R.frames[Math.max(0, t - 1)], f = S.t - t, P = R.cfg.partitions, W = S.W, end = t === N;
    const landed = R.frames[end ? N : Math.max(0, t - GO)];   // the warehouse counts an order when it arrives, not when it leaves
    S.landed = landed; S.over = landed.wrote > S.paid[t];
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, W, S.H);
    const tight = W < 620, rowH = S.rowH, top = 46, bottom = top + P * rowH, mid = top + P * rowH / 2, r = tight ? 5 : 7, gap = tight ? 13 : 18, ax = tight ? 18 : 40, x0 = tight ? 62 : 150, xw = W - (tight ? 26 : 62), ww = tight ? 44 : 92, xc = W - (tight ? 128 : 300), cw = tight ? 23 : 34, laneR = xc - cw - (tight ? 26 : 74);
    const yOf = p => top + rowH * (p + 0.5), hot = R.cfg.hot > 0.3, colorOf = o => o.bad ? C.err : o.rest === 0 && hot ? C.accent : C.read;
    [[tight ? 'App' : 'Customer app', ax - (tight ? 14 : 36), 'left'], [tight ? 'Queue' : 'Queue, orders wait here', x0, 'left'], ['Consumers', xc, 'center'], [tight ? 'Table' : 'Warehouse', xw, 'center']].forEach(([s, x, a]) => text(s, x, 16, { s: tight ? 12 : 13.5, w: 600, a, c: C.ink2 }));
    const cy = F.parts.map((ps, i) => F.parts.length === 1 ? mid : top + (P * rowH) * (i + 0.5) / F.parts.length), app = [ax + 18, mid], store = [xw - ww / 2 - 4, mid], out = [xw - ww / 2 - 4, bottom + 34];
    // the roads, always there, so you know where an order can go
    for (let p = 0; p < P; p++) line(app, [x0 - 3, yOf(p)], C.line);
    F.parts.forEach((ps, i) => { if (!F.up[i] || !ps.length) return; ps.forEach(p => line([laneR + 2, yOf(p)], [xc - cw - 3, cy[i]], F.stuck[i] ? C.err : C.line, true)); line([xc + cw + 2, cy[i]], store, C.line, true); });
    if (side()) { const y = bottom + 34; box(xw - ww / 2, y - 17, ww, 34, 8, C.bg2, R.cfg.late ? C.warn : C.err); text(R.cfg.late ? 'dropped' : tight ? 'aside' : 'set aside', xw, y, { a: 'center', s: tight ? 10 : 12.5, w: 600, c: R.cfg.late ? C.warn : C.err }); }
    box(ax - 17, mid - 31, 34, 62, 8, C.bg2, C.ink3); box(ax - 11, mid - 24, 22, 42, 3, C.accent);
    // the queue. The order at the front is nearest the consumer
    for (let p = 0; p < P; p++) { box(x0, yOf(p) - 17, laneR - x0, 34, 9, C.bg2, C.line); text(String(p + 1), x0 + 9, yOf(p), { s: 12, f: 'mono', c: C.ink3 }); }
    const fits = Math.max(1, Math.floor((laneR - x0 - 54) / gap)), slot = i => laneR - 14 - Math.min(i, fits - 1) * gap;
    for (let p = 0; p < P; p++) {
      const y = yOf(p), from = F.done[p], to = F.size[p], moved = Math.max(0, F.done[p] - prev.done[p]) * (1 - ease(f));
      for (let i = from; i < Math.min(to, from + fits); i++) { const o = R.logs[p][i]; ball(laneR - 14 - Math.min(fits - 1, i - from + moved) * gap, y, o.bad, colorOf(o), r); }
      if (to - from > fits) text(`+${to - from - fits}`, x0 + 24, y, { s: 13, f: 'mono', c: C.warn, w: 700 });
      for (let i = to; i < R.logs[p].length && R.logs[p][i].arrives <= S.t + COME; i++) {   // on the way from the app
        const o = R.logs[p][i], u = 1 - (o.arrives - S.t) / COME; if (u < 0 || u > 1) continue;
        const at = q => { const e = ease(clamp(q, 0, 1)); return e < 0.45 ? road(app, [x0, y], e / 0.45) : [x0 + (slot(i - from) - x0) * (e - 0.45) / 0.55, y]; };
        trail(at, u, colorOf(o), r); ball(...at(u), o.bad, colorOf(o), r);
      }
    }
    // from the queue, through a consumer, to where it ends up. Drawn first: an order goes in on one side of a consumer and comes out on the other
    for (let b = 0; b <= GO && !end; b++) {
      const G = R.frames[t - b]; if (!G) continue; const u = (b + f) / GO; if (u > 1) continue;
      G.ev.forEach(e => {
        if (e.c == null || e.id == null || e.k === 'retry') return;
        const col = { ok: C.ok, dup: C.err, same: C.ink3, late: C.warn, dlq: C.err }[e.k], gone = e.k === 'dlq' || e.k === 'late', o = R.orders[e.id], me = [xc, cy[e.c]], to = gone ? out : store;
        const at = q => { const z = clamp(q, 0, 1); return z < 0.38 ? road([laneR - 14, yOf(e.p)], me, ease(z / 0.38)) : z < 0.5 ? me : road(me, [to[0] + 14, to[1]], ease((z - 0.5) / 0.5)); }, read = u < 0.45;
        trail(at, u, read ? colorOf(o) : col, r); ball(...at(u), o.bad, read ? colorOf(o) : col, e.k === 'dup' && !read ? r + 3 : r, e.k === 'dup' && !read && !tight ? '2x' : '');
      });
    }
    // consumers
    F.parts.forEach((ps, i) => {
      const y = cy[i], up = F.up[i], idle = up && !ps.length, stuck = F.stuck[i] && !idle, blink = stuck && !CALM() && Math.floor(S.t) % 2, h = Math.min(20, P * rowH / F.parts.length / 2 - 3);
      box(xc - cw, y - h, cw * 2, h * 2, 9, up ? blink ? C.err : C.panel : C.bg, !up || stuck ? C.err : idle ? C.line : C.ok);
      text(!up ? 'down' : idle ? 'idle' : stuck ? 'stuck' : `C${i + 1}`, xc, y, { a: 'center', s: 13, w: 700, c: !up || stuck && !blink ? C.err : blink ? C.bg : idle ? C.ink3 : C.ink });
    });
    if (F.pause > 0) text('sharing out the lanes', xc, bottom + 10, { a: 'center', s: 12, c: C.warn });
    // the warehouse, filling up
    const wh = Math.min(170, P * rowH - 10), share = R.sum.truth ? Math.min(1, landed.wrote / R.sum.truth) : 0;
    box(xw - ww / 2, mid - wh / 2, ww, wh, 12, C.bg2, S.over ? C.err : C.ink3); box(xw - ww / 2 + 4, mid + wh / 2 - 4 - (wh - 8) * share, ww - 8, (wh - 8) * share, 9, S.over ? C.err : C.ok);
    text(tight ? `${landed.rows}` : `${landed.rows} orders`, xw, 34, { a: 'center', w: 700, s: 13, f: 'mono', c: C.ink });
    const cr = S.crash; if (cr >= 0 && S.t >= cr && S.t < cr + 16 && R.sum.lost) text(`${R.sum.lost} lost`, xc + cw + 12, cy[0] - 16, { s: 15, w: 800, c: C.err });
    if (R.cfg.windows) {   // event-time windows and the watermark
      const y = S.H - 40, w = W - 24, per = w / Sim.STOP;
      text('Windows of event time', 12, y - 22, { s: 12.5, c: C.ink2 });
      R.wins.forEach(win => { const done = win.closed != null && win.closed <= t, xx = 12 + win.from * per; box(xx + 1, y - 9, (win.to - win.from) * per - 3, 26, 6, done ? C.bg2 : 'transparent', done ? C.ok : C.line); text(done ? 'published' : S.t >= win.from ? 'open' : '', xx + (win.to - win.from) * per / 2, y + 4, { a: 'center', s: 12, w: 600, c: done ? C.ok : C.ink2 }); });
      const m = clamp(F.seen - R.cfg.wait, 0, Sim.STOP) * per + 12; c.strokeStyle = C.accent; c.lineWidth = 2; c.beginPath(); c.moveTo(m, y - 13); c.lineTo(m, y + 21); c.stroke(); text('watermark', clamp(m, 40, W - 40), y + 31, { a: 'center', s: 12, w: 600, c: C.accent });
    }
    counters(t);
  }
  function trail(at, u, color, r) { const c = S.ctx; if (CALM()) return; for (let k = 5; k > 0; k--) { const q = u - k * 0.011; if (q <= 0) continue; const [x, y] = at(q); c.globalAlpha = 0.09 * (6 - k); c.beginPath(); c.arc(x, y, r * (1 - k * 0.1), 0, 7); c.fillStyle = color; c.fill(); } c.globalAlpha = 1; }
  function chart() {   // orders waiting over the whole run, under the time slider
    const R = S.run, max = Math.max(10, ...R.frames.map(f => f.lag.reduce((a, b) => a + b, 0))), pts = R.frames.map((f, i) => `${(i / N * 100).toFixed(2)},${(30 - f.lag.reduce((a, b) => a + b, 0) / max * 28).toFixed(2)}`);
    $('.pp-lag').innerHTML = `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0,30 L${pts.join(' L')} L100,30Z"/></svg>`;
  }
  function counters(t) {
    if (S.shown === t) return; S.shown = t;
    const F = S.run.frames[t], paid = S.paid[t], put = (k, v) => { const el = $(k); if (el) el.textContent = v; };
    put('.pp-paid', sar(paid)); put('.pp-wh', sar(S.landed.wrote)); put('.pp-wait', F.lag.reduce((a, b) => a + b, 0)); $('.pp-time').value = t;
    const wh = $('.pp-wh'); if (wh) wh.parentElement.classList.toggle('bad', S.over || t === N && S.landed.wrote !== paid);
    if (S.stage === 'watch' || S.playing) caption(t);
  }
  // one sentence under the picture: where to look now. It points, it does not give the answer away
  function cues() {
    const R = S.run, first = k => R.frames.findIndex(f => f.ev.some(e => e.k === k)), out = [[0, 'Orders leave the app and wait in the queue. Consumers take them and write them to the warehouse.']], add = (t, s, slow) => { if (t >= 0) out.push([t, s, slow]); };
    if (R.sum.idle) add(28, 'Look at the consumers. Are all of them working?'); if (R.cfg.hot > 0.3) add(R.sum.idle ? 50 : 24, 'Compare the lanes. The orange orders are all from one restaurant.');
    if (R.cfg.spike) add(62, 'The dinner rush starts. Watch the queue.');
    S.crash = first('crash'); add(S.crash, 'Consumer 1 goes down. Watch the orders it was holding.', 1);
    if (R.sum.duplicates) add(first('dup'), 'Look at the red orders. Have you seen them before?', 1); else if (R.sum.replayed) add(first('same'), 'The gray orders are read a second time, but the warehouse does not grow.', 1);
    add(first('retry'), R.cfg.dlq ? 'A message cannot be read. Three tries, and it is set aside.' : 'One consumer stopped. Look at the front of its lane.', 1); add(first('late'), 'Look at the yellow orders. Where do they end up?', 1);
    return out.sort((a, b) => a[0] - b[0]);
  }
  function caption(t) { const q = S.cues.filter(x => x[0] <= t).pop(), el = $('.pp-say'); if (el && q && el.textContent !== q[1]) el.textContent = q[1]; }

  /* ---------------- running ---------------- */
  // bring up whichever part matters now
  function look(sel) { const el = $(sel); if (el) el.scrollIntoView({ block: sel === '.pp-stage' ? 'start' : 'nearest', behavior: CALM() ? 'auto' : 'smooth' }); }
  function load(show) {
    const C = S.c; S.run = Sim.run(Object.assign({}, C.world, S.set)); S.cues = cues(); S.t = 0; S.shown = -1; S.over = false;
    let sum = 0; const by = new Array(Sim.TICKS).fill(0); S.run.orders.forEach(o => { if (!o.bad) by[o.at] += o.amount; }); S.paid = by.map(v => (sum += v));
    size(); chart(); draw(); if (show) go();
  }
  function go() { cancelAnimationFrame(S.raf); S.playing = true; S.box.classList.add('running'); S.last = null; S.raf = requestAnimationFrame(frame); button(); if (CALM()) finish(); }
  function stop() { S.playing = false; S.box.classList.remove('running'); cancelAnimationFrame(S.raf); button(); }
  function button() { const b = $('[data-a="pause"]'); b.textContent = S.playing ? 'Pause' : S.t >= N ? 'Watch again' : 'Play'; b.classList.toggle('primary', !S.playing && S.stage === 'watch'); }
  // one job at a time: watch, then say what is wrong, then fix it. Everything that is not about this job is out of sight
  function stage(name) {
    S.stage = name; S.box.dataset.stage = name; const at = ['watch', 'ask', 'fix', 'done'].indexOf(name);
    api.step(S.root, at);
    $('.pp-ask').hidden = name !== 'ask'; $('.pp-fix').hidden = at < 2; $('.pp-goals').hidden = at < 1; button();
  }
  function frame(ts) {
    if (!S || !S.playing) return;
    const dt = S.last == null ? 0 : Math.min(60, ts - S.last); S.last = ts; const slow = S.speed === 1 && S.cues.some(q => q[2] && S.t >= q[0] - 1 && S.t < q[0] + 12);   // the moment that matters goes by slowly
    S.t = Math.min(N, S.t + dt / 1000 * (slow ? 3 : 7) * S.speed); draw();
    if (S.t >= N) { finish(); return; } S.raf = requestAnimationFrame(frame);
  }
  function finish() { stop(); S.t = N; S.shown = -1; draw(); button(); $('.pp-say').textContent = 'The evening is over. Drag the slider to look at any moment again.'; judge(); }
  function seek(t) { stop(); S.t = t; draw(); button(); }

  // the moments worth noticing, as text: also what a screen reader gets instead of the drawing
  function story() {
    const R = S.run, m = R.sum, out = [], first = k => R.frames.findIndex(f => f.ev.some(e => e.k === k)), at = (t, s) => out.push([t, s]), pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    if (R.cfg.spike) at(60, 'The rush starts.');
    const cr = first('crash'); if (cr >= 0) at(cr, 'Consumer 1 crashes in the middle of a batch. The others take over its partitions.');
    const st = first('retry'); if (st >= 0) at(st, m.dlq ? 'A message cannot be read. After 3 tries it is set aside.' : 'A message cannot be read. Its consumer tries again and again.');
    if (m.duplicates) at(first('dup'), `${pl(m.duplicates, 'order')} written twice.`); else if (m.replayed) at(first('same'), `${pl(m.replayed, 'order')} read twice, but the write changed nothing.`);
    if (m.lost) at(cr, `${pl(m.lost, 'order')} marked as read but never written.`); if (m.dropped) at(first('late'), `${pl(m.dropped, 'order')} came after the window was published and dropped.`);
    if (m.idle) at(0, `${pl(m.idle, 'consumer')} never had anything to read.`); if (m.maxLag > 30) at(R.frames.findIndex(f => f.lag.reduce((a, b) => a + b, 0) === m.maxLag), `The queue reaches ${m.maxLag} waiting orders.`);
    if (m.left) at(N, `${pl(m.left, 'order')} still waiting at the end.`);
    return out.sort((a, b) => a[0] - b[0]);
  }
  function judge() {
    const C = S.c, res = C.goals.map(g => [g, g.ok(S.run.sum)]), win = res.every(r => r[1]), tale = story();
    $('.pp-goals').innerHTML = res.map(([g, ok]) => `<li class="${ok ? 'ok' : 'no'}"><span class="tick" aria-hidden="true">${ok ? api.icon('check', 14) : ''}</span><span>${esc(g.label)}<small>${ok ? 'Yes' : 'No'}: ${esc(g.show(S.run.sum))}</small></span></li>`).join('');
    $('.pp-story').innerHTML = `<details><summary>What happened, second by second</summary>${tale.length ? `<ul>${tale.map(([t, s]) => `<li><button data-t="${Math.max(0, t - 4)}" aria-label="Go to second ${t}">${t} s</button> ${esc(s)}</li>`).join('')}</ul>` : '<p>Nothing went wrong.</p>'}</details>`;
    $('.pp-story').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.t = +b.dataset.t; go(); });
    if (!S.diagnosed) { stage('ask'); look('.pp-ask'); return; }
    if (win) solved(); else say('no', `<p><b>Not yet.</b> ${S.changed ? 'That setting changed something, but a goal is still missed. Look at the goals.' : 'These are still the settings that cause the trouble. Change something and run it again.'}</p>`);
    look('.sq-verdict');
  }
  function say(kind, html) { const v = $('.sq-verdict'); v.className = 'sq-verdict ' + kind; v.innerHTML = html; v.hidden = !html; }
  function solved() {
    const C = S.c, all = cards();
    if (!S.graded) { S.graded = true; all[C.id] = window.FSRS.review(all[C.id], S.saw ? 1 : S.hints ? 2 : S.tries <= 2 ? 4 : 3); api.store.set('pipeCards', all); }
    const next = ALL.slice(ALL.indexOf(C) + 1).find(c => !all[c.id]) || ALL.find(c => !all[c.id]), w = api.whenText(all[C.id].due);
    stage('done');
    say('ok', `<p><b>Fixed.</b> ${esc(C.explain)}</p>
      <div class="sq-acts">${next ? `<a class="btn primary" href="#/practice/pipeline/${next.id}">Next: ${esc(next.title)}</a>` : '<a class="btn primary" href="#/practice/pipeline">All incidents</a>'}<a class="btn" href="#/lesson/${C.lesson}">The lesson behind it</a></div>
      <details class="lab-more"><summary>Say it in an interview</summary><p>${esc(C.say)}</p></details><details class="lab-more"><summary>The tempting fix, and why it fails</summary><p>${esc(C.trap.why)}</p><button class="btn" data-a="trap">Watch it fail</button></details>
      <p class="sq-key">Comes back ${w === 'later today' ? w : 'in ' + w}.</p>`);
    $('[data-a="trap"]').onclick = () => { S.set = Object.assign({}, C.start, C.trap.set); knobs(); S.changed = true; S.tries++; say('', ''); stage('fix'); look('.pp-stage'); load(true); };
    api.toast('Fixed', 'ok');
  }

  /* ---------------- the page ---------------- */
  function knobs() {
    const C = S.c;
    $('.pp-knobs').innerHTML = C.knobs.map(k => `<div class="pp-knob"><span id="k-${k}">${KNOBS[k].label}</span><div class="pp-seg" role="group" aria-labelledby="k-${k}">${KNOBS[k].options.map(([v, l], i) => `<button data-k="${k}" data-i="${i}" aria-pressed="${S.set[k] === v}">${esc(l)}</button>`).join('')}</div></div>`).join('');
    S.root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; S.set[k] = KNOBS[k].options[+b.dataset.i][0]; S.changed = true; S.root.querySelectorAll(`[data-k="${k}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  }
  function hint() {
    const C = S.c, b = $('[data-a="hint"]'), list = $('.sq-hints');
    if (S.hints < 3) { list.insertAdjacentHTML('beforeend', `<li>${esc(C.hints[S.hints++])}</li>`); b.textContent = S.hints < 3 ? `Hint ${S.hints + 1} of 3` : 'Show the fix'; return; }
    S.saw = true; b.hidden = true; list.insertAdjacentHTML('afterend', `<p class="sq-sol"><b>The fix.</b> ${Object.entries(C.fix).map(([k, v]) => `${KNOBS[k].label}: <b>${esc(KNOBS[k].options.find(o => o[0] === v)[1])}</b>`).join('. ')}. Set it and run it.</p>`);
  }
  function incident(id) {
    const C = S.c = byId[id];
    Object.assign(S, { set: Object.assign({}, Sim.DEFAULTS, C.start), hints: 0, tries: 0, saw: false, graded: false, diagnosed: false, changed: false, speed: 1, playing: false });
    Object.keys(S.set).forEach(k => { if (!KNOBS[k]) delete S.set[k]; });
    const money = C.goals.some(g => /matches/.test(g.label)), queue = C.goals.some(g => /waiting/.test(g.label));   // only the numbers this incident is about
    S.root.innerHTML = `<div class="lab-one pp-lab">
        ${api.back('#/practice/pipeline', 'Pipeline lab', { list: ALL, item: C, base: '#/practice/pipeline/', lesson: C.lesson })}<h1>${esc(C.title)}</h1><p class="sq-q">${esc(C.symptom)}</p>
        ${api.steps(['Watch it fail', 'Say what is wrong', 'Fix it'])}
      <section class="pp-stage" aria-label="The pipeline">
        <div class="pp-count">${money ? '<div>Customers paid<b class="pp-paid">0</b></div><div>Warehouse says<b class="pp-wh">0</b></div>' : ''}${queue || !money ? '<div>Orders waiting<b class="pp-wait">0</b></div>' : ''}</div>
        <canvas class="pp-cv" role="img" aria-label="The pipeline running. What happened is also listed as text after the run."></canvas>
        <p class="pp-say" role="status"></p>
        <div class="pp-lag"></div><input class="pp-time" type="range" min="0" max="${N}" value="0" aria-label="Time in seconds">
        <div class="sq-play"><button class="btn" data-a="pause">Play</button><button class="btn" data-a="speed" aria-pressed="false">3× speed</button><button class="btn" data-a="end">Skip to the end</button></div>
        <p class="pp-legend"><span class="o">order</span>${C.world.hot > 0.3 ? '<span class="h">famous restaurant</span>' : ''}<span class="w">on its way to the warehouse</span>${C.world.crash ? '<span class="d">written a second time</span>' : ''}${C.world.late ? '<span class="l">dropped, too late</span>' : ''}${C.world.poison ? '<span class="b">unreadable</span>' : ''}</p></section>
      <div class="lab-job">
        <div class="pp-ask" hidden><p id="ppAsk"><b>${esc(C.diagnose.q)}</b></p><div role="group" aria-labelledby="ppAsk">${C.diagnose.options.map((o, i) => [o, i]).sort((a, b) => (a[0].length * 7 + a[1]) % 5 - (b[0].length * 7 + b[1]) % 5).map(([o, i]) => `<button class="q-opt" data-d="${i}">${esc(o)}</button>`).join('')}</div></div>
        <div class="pp-fix" hidden><p class="pp-why"></p><div class="sq-verdict" role="status" hidden></div><div class="pp-turn"><h2>Change a setting, then run it again</h2><div class="pp-knobs"></div><div class="sq-acts"><button class="btn primary" data-a="run">Run it again</button><button class="btn" data-a="hint">Hint 1 of 3</button><button class="btn" data-a="reset">Start over</button></div><ol class="sq-hints"></ol></div></div>
        <ul class="pp-goals" aria-label="Goals" hidden></ul><div class="pp-story"></div>
      </div></div>`;
    S.box = $('.pp-lab'); S.ctx = $('.pp-cv').getContext('2d'); colors(); knobs(); stage('watch'); load(false);
    $('[data-a="pause"]').onclick = () => { if (S.playing) { stop(); return; } if (S.t >= N) S.t = 0; look('.pp-stage'); go(); };
    $('[data-a="end"]').onclick = finish;
    $('[data-a="speed"]').onclick = e => { S.speed = S.speed === 1 ? 3 : 1; e.target.setAttribute('aria-pressed', S.speed === 3); };
    $('.pp-time').oninput = e => seek(+e.target.value);
    S.root.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      if (S.diagnosed) return; S.diagnosed = true; const ok = +b.dataset.d === C.diagnose.right;
      b.classList.add(ok ? 'right' : 'wrong'); S.root.querySelector(`[data-d="${C.diagnose.right}"]`).classList.add('right'); S.root.querySelectorAll('[data-d]').forEach(x => { x.disabled = true; });
      $('.pp-why').innerHTML = `<b>${ok ? 'Yes.' : 'Not quite.'}</b> ${esc(C.diagnose.why)}`; stage('fix'); look('.pp-turn');
    });
    $('[data-a="run"]').onclick = () => { S.tries++; say('', ''); $('.pp-why').hidden = true; look('.pp-stage'); load(true); }; $('[data-a="hint"]').onclick = hint;
    $('[data-a="reset"]').onclick = () => { S.set = Object.assign({}, S.set, C.start); S.changed = false; knobs(); say('', ''); };
  }
  function list() {
    const k = cards(), n = ALL.filter(c => k[c.id]).length, due = ALL.filter(c => isDue(k[c.id])), next = due[0] || ALL.find(c => !k[c.id]);
    S.root.innerHTML = `<div class="pr-page">${api.back('#/practice', 'Practice')}<h1>Pipeline lab</h1><p class="pr-lead">Seven things that go wrong in real pipelines. Watch each one fail, say why, and fix it. ${n} of ${ALL.length} fixed${due.length ? `, ${due.length} due again` : ''}.</p>
      ${next ? `<div class="sq-acts"><a class="btn primary" href="#/practice/pipeline/${next.id}">${due.length ? 'Review' : n ? 'Continue' : 'Start'}: ${esc(next.title)}</a></div>` : ''}
      <section class="pr-track"><h2>Incidents</h2><p>The last one has everything at once</p><ul>${ALL.map(c => { const s = isDue(k[c.id]) ? 'due' : k[c.id] ? 'done' : ''; return `<li><a href="#/practice/pipeline/${c.id}" class="${s}"><span class="tick" aria-hidden="true">${k[c.id] ? api.icon('check', 14) : ''}</span><span>${esc(c.title)}</span><small>${{ due: 'due again', done: 'fixed' }[s] || ''}</small></a></li>`; }).join('')}</ul></section></div>`;
  }

  (window.DE_LABS = window.DE_LABS || []).push({
    id: 'pipeline', title: 'Pipeline lab', icon: 'stream', blurb: 'A live pipeline with something wrong in it. Crashes, rushes, skew, bad messages and late data: watch it fail, find the cause, fix it.',
    progress: a => { const k = a.store.get('pipeCards', {}); return { done: ALL.filter(c => k[c.id]).length, total: ALL.length, unit: 'fixed', due: ALL.filter(c => isDue(k[c.id])).length }; },
    due: a => { const k = a.store.get('pipeCards', {}); return ALL.filter(c => isDue(k[c.id])).map(c => ({ id: c.id, title: c.title })); },
    has: sub => !sub || !!byId[sub],
    mount(root, a, sub) {
      api = a; S = { root, raf: 0 }; if (!sub) { list(); return; } incident(sub);
      S.onSize = () => { if (S.run) { size(); draw(); } }; window.addEventListener('resize', S.onSize);
      S.mo = new MutationObserver(() => { colors(); draw(); }); S.mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    },
    unmount() { if (!S) return; cancelAnimationFrame(S.raf); if (S.onSize) window.removeEventListener('resize', S.onSize); if (S.mo) S.mo.disconnect(); S = null; }
  });
})();
