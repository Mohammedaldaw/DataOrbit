/* DataOrbit pipeline lab (#/practice/pipeline): a pipeline has a problem. Watch it fail, say what is wrong, change the
   settings, and run it again against the same orders. js/pipe-sim.js runs it; js/pipe-data.js holds the incidents.

   The order is deliberate (docs/research/interactive-learning/report.md): you see the failure and commit to a diagnosis
   before anything is explained. Solved incidents come back on the same schedule as the quiz cards (js/fsrs.js).
   Registers itself in window.DE_LABS; js/app.js shows the Practice page and mounts the lab. */
(function () {
  'use strict';
  const Sim = window.DEPipe, ALL = window.DE_PIPES, KNOBS = window.DE_PIPE_KNOBS, N = Sim.TICKS - 1;
  const byId = Object.fromEntries(ALL.map(c => [c.id, c]));
  const CALM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    S.W = w; S.H = 78 + P * (P > 4 ? 44 : 56) + (S.run.cfg.windows ? 74 : 0); cv.width = w * d; cv.height = S.H * d; cv.style.height = S.H + 'px'; S.dpr = d;
  }
  function box(x, y, w, h, r, fill, stroke) { const c = S.ctx; c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); } }
  function text(t, x, y, o) { const c = S.ctx; o = o || {}; c.font = `${o.w || 500} ${o.s || 12}px ${S.col[o.f || 'sans']}`; c.fillStyle = o.c || S.col.ink2; c.textAlign = o.a || 'left'; c.textBaseline = 'middle'; c.fillText(t, x, y); }
  function dot(x, y, o, color, r) {
    const c = S.ctx; c.beginPath(); c.fillStyle = color;
    if (o && o.bad) { c.moveTo(x, y - 7); c.lineTo(x + 7, y); c.lineTo(x, y + 7); c.lineTo(x - 7, y); c.closePath(); } else c.arc(x, y, r || 4.5, 0, 7); c.fill();
  }
  function draw() {
    if (!S || !S.run || !S.ctx) return;
    const R = S.run, C = S.col, c = S.ctx, t = Math.floor(S.t), f = S.t - t, F = R.frames[t], prev = R.frames[Math.max(0, t - 1)], P = R.cfg.partitions, W = S.W;
    S.over = F.wrote > S.paid[t];
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, W, S.H);
    const tight = W < 560, rowH = P > 4 ? 44 : 56, top = 40, mid = top + P * rowH / 2, x0 = tight ? 46 : 92, xc = W - (tight ? 118 : 210), xw = W - (tight ? 34 : 62), laneR = xc - (tight ? 34 : 40);
    const yOf = p => top + rowH * (p + 0.5), colorOf = o => o.bad ? C.err : o.rest === 0 && R.cfg.hot > 0.3 ? C.accent : C.read;
    text(tight ? 'App' : 'Customer app', x0 - (tight ? 44 : 88), 16, { s: 12, c: C.ink3 }); text('Queue', x0 + 4, 16, { c: C.ink3 }); text('Consumers', xc, 16, { a: 'center', c: C.ink3 }); text(tight ? 'Table' : 'Warehouse', xw, 16, { a: 'center', c: C.ink3 });
    const ax = tight ? 18 : 38; box(ax - 13, mid - 24, 26, 48, 6, C.bg2, C.line); box(ax - 8, mid - 18, 16, 30, 2, C.accent);
    // lanes, with the orders that are waiting. The one at the front is nearest the consumer
    const owner = p => F.parts.findIndex(ps => ps.includes(p)), cy = F.parts.map((ps, i) => F.parts.length === 1 ? mid : top + (P * rowH) * (i + 0.5) / F.parts.length);
    for (let p = 0; p < P; p++) {
      const y = yOf(p), k = owner(p);
      box(x0, y - 14, laneR - x0, 28, 8, C.bg2, C.line); text(String(p + 1), x0 + 8, y, { s: 11, f: 'mono', c: C.ink3 });
      if (k >= 0 && F.up[k]) { c.strokeStyle = F.stuck[k] ? C.err : C.ink3; c.lineWidth = 1.5; c.beginPath(); c.moveTo(laneR, y); c.bezierCurveTo((laneR + xc - 20) / 2, y, (laneR + xc - 20) / 2, cy[k], xc - 20, cy[k]); c.stroke(); }
    }
    for (let p = 0; p < P; p++) {   // after every lane, so an order on its way is never hidden behind one
      const y = yOf(p), gap = 12, fits = Math.max(1, Math.floor((laneR - x0 - 60) / gap)), from = F.done[p], to = F.size[p], moved = F.done[p] - prev.done[p];
      for (let i = from; i < Math.min(to, from + fits); i++) {
        const o = R.logs[p][i], slide = Math.max(0, moved) * (1 - ease(f)), x = laneR - 12 - (i - from + slide) * gap, age = S.t - o.arrives;
        if (age < 2) { const q = ease(clamp(age / 2, 0, 1)); dot(ax + (x - ax) * q, mid + (y - mid) * q, o, colorOf(o)); } else dot(x, y, o, colorOf(o));
      }
      if (to - from > fits) text(`+${to - from - fits}`, x0 + 22, y, { s: 11, f: 'mono', c: C.warn, w: 700 });
    }
    // consumers
    F.parts.forEach((ps, i) => {
      const y = cy[i], up = F.up[i], idle = up && !ps.length, stuck = F.stuck[i], blink = stuck && !CALM() && Math.floor(S.t / 2) % 2, r = Math.min(15, P * rowH / F.parts.length / 2 - 2);
      box(xc - 20, y - r, 40, r * 2, 8, up ? blink ? C.err : C.panel : 'transparent', !up || stuck ? C.err : idle ? C.line : C.ok);
      text(!up ? 'down' : idle ? 'idle' : stuck ? 'stuck' : `C${i + 1}`, xc, y, { a: 'center', s: 11, w: 700, c: !up || stuck && !blink ? C.err : blink ? C.bg : idle ? C.ink3 : C.ink });
    });
    if (F.pause > 0) text('sharing out partitions', xc, top + P * rowH + 8, { a: 'center', s: 11, c: C.warn });
    // warehouse, filling up
    const wh = Math.min(120, P * rowH - 4), share = R.sum.truth ? Math.min(1, F.wrote / R.sum.truth) : 0, ww = tight ? 44 : 66;
    box(xw - ww / 2, mid - wh / 2, ww, wh, 10, C.bg2, C.line); box(xw - ww / 2 + 3, mid + wh / 2 - 3 - (wh - 6) * share, ww - 6, (wh - 6) * share, 7, S.over ? C.err : C.ok);
    text(`${F.rows}`, xw, mid - wh / 2 - 10, { a: 'center', w: 700, s: 14, f: 'mono', c: C.ink });
    // orders on their way from a consumer to the warehouse, or to where they went wrong
    for (let b = 0; b < 3; b++) {
      const G = R.frames[t - b]; if (!G) continue;
      const q = ease(clamp((b + f) / 2.6, 0, 1));
      G.ev.forEach(e => {
        if (e.c == null || e.id == null || e.k === 'retry') return;
        const o = R.orders[e.id], col = { ok: C.ok, dup: C.err, same: C.ink3, late: C.warn, dlq: C.err }[e.k], yy = cy[e.c], gone = e.k === 'dlq' || e.k === 'late';
        const x = xc + 20 + ((gone ? xw - xc - 50 : xw - xc - 20 - ww / 2)) * q, y = yy + ((gone ? top + P * rowH - 4 : mid) - yy) * q;
        c.globalAlpha = gone ? 1 - q * 0.5 : 1; dot(x, y, o, col, e.k === 'dup' ? 6.5 : 4.5); c.globalAlpha = 1;
      });
    }
    if (R.cfg.windows) {   // event-time windows and the watermark
      const y = S.H - 40, w = W - 24, per = w / Sim.STOP;
      text('Windows of event time', 12, y - 20, { s: 11.5, c: C.ink3 });
      R.wins.forEach((win, i) => { const done = win.closed != null && win.closed <= t, xx = 12 + win.from * per; box(xx + 1, y - 9, (win.to - win.from) * per - 3, 26, 6, done ? C.bg2 : 'transparent', done ? C.ok : C.line); text(done ? 'published' : S.t >= win.from ? 'open' : '', xx + (win.to - win.from) * per / 2, y + 4, { a: 'center', s: 11, w: 600, c: done ? C.ok : C.ink2 }); });
      const m = clamp(F.seen - R.cfg.wait, 0, Sim.STOP) * per + 12; c.strokeStyle = C.accent; c.lineWidth = 2; c.beginPath(); c.moveTo(m, y - 13); c.lineTo(m, y + 21); c.stroke(); text('watermark', clamp(m, 40, W - 40), y + 30, { a: 'center', s: 11, w: 600, c: C.accent });
    }
    counters(t);
  }
  function chart() {   // orders waiting over the whole run, under the time slider
    const R = S.run, max = Math.max(10, ...R.frames.map(f => f.lag.reduce((a, b) => a + b, 0))), pts = R.frames.map((f, i) => `${(i / N * 100).toFixed(2)},${(30 - f.lag.reduce((a, b) => a + b, 0) / max * 28).toFixed(2)}`);
    $('.pp-lag').innerHTML = `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0,30 L${pts.join(' L')} L100,30Z"/></svg>`;
  }
  function counters(t) {
    if (S.shown === t) return; S.shown = t;
    const F = S.run.frames[t], paid = S.paid[t], wait = F.lag.reduce((a, b) => a + b, 0);
    $('.pp-paid').textContent = sar(paid); $('.pp-wh').textContent = sar(F.wrote); $('.pp-wait').textContent = wait; $('.pp-time').value = t;
    $('.pp-wh').parentElement.classList.toggle('bad', S.over || t === N && F.wrote !== paid);
  }

  /* ---------------- running ---------------- */
  // on a narrow screen the pipeline sits below the controls: bring up whichever one matters now
  function look(sel) { const el = $(sel); if (el && matchMedia('(max-width: 1020px)').matches) el.scrollIntoView({ block: 'start', behavior: CALM() ? 'auto' : 'smooth' }); }
  function load(show) {
    const C = S.c; S.run = Sim.run(Object.assign({}, C.world, S.set)); S.t = 0; S.shown = -1; S.over = false;
    let sum = 0; const by = new Array(Sim.TICKS).fill(0); S.run.orders.forEach(o => { if (!o.bad) by[o.at] += o.amount; }); S.paid = by.map(v => (sum += v));
    size(); chart(); draw(); if (show) go();
  }
  function go() { cancelAnimationFrame(S.raf); S.playing = true; S.last = null; S.raf = requestAnimationFrame(frame); button(); if (CALM()) finish(); }
  function stop() { S.playing = false; cancelAnimationFrame(S.raf); button(); }
  function button() { const b = $('[data-a="pause"]'); b.textContent = S.playing ? 'Pause' : S.t >= N ? 'Watch again' : 'Play'; }
  function frame(ts) {
    if (!S || !S.playing) return;
    const dt = S.last == null ? 0 : Math.min(60, ts - S.last); S.last = ts; S.t = Math.min(N, S.t + dt / 1000 * 13 * S.speed); draw();
    if (S.t >= N) { finish(); return; } S.raf = requestAnimationFrame(frame);
  }
  function finish() { stop(); S.t = N; draw(); button(); judge(); }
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
    $('.pp-story').innerHTML = `<h2>What happened</h2>${tale.length ? `<ul>${tale.map(([t, s]) => `<li><button data-t="${Math.max(0, t - 4)}" aria-label="Go to second ${t}">${t} s</button> ${esc(s)}</li>`).join('')}</ul>` : '<p>Nothing went wrong.</p>'}`;
    $('.pp-story').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.t = +b.dataset.t; go(); });
    if (!S.diagnosed) { $('.pp-ask').hidden = false; look('.pp-ask'); return; }
    if (win) solved(); else say('no', `<p><b>Not yet.</b> ${S.changed ? 'That setting changed something, but a goal is still missed. Look at what happened on the right.' : 'These are still the settings that cause the trouble. Change something and run it again.'}</p>`);
    look('.sq-verdict');
  }
  function say(kind, html) { const v = $('.sq-verdict'); v.className = 'sq-verdict ' + kind; v.innerHTML = html; v.hidden = !html; }
  function solved() {
    const C = S.c, all = cards();
    if (!S.graded) { S.graded = true; all[C.id] = window.FSRS.review(all[C.id], S.saw ? 1 : S.hints ? 2 : S.tries <= 2 ? 4 : 3); api.store.set('pipeCards', all); }
    const next = ALL.slice(ALL.indexOf(C) + 1).find(c => !all[c.id]) || ALL.find(c => !all[c.id]), w = api.whenText(all[C.id].due);
    say('ok', `<p><b>Fixed.</b> ${esc(C.explain)}</p><div class="sq-after"><p><b>Say it in an interview.</b> ${esc(C.say)}</p><p><b>The tempting fix.</b> ${esc(C.trap.why)}</p>
      <div class="sq-acts">${next ? `<a class="btn primary" href="#/practice/pipeline/${next.id}">Next: ${esc(next.title)}</a>` : '<a class="btn primary" href="#/practice/pipeline">All incidents</a>'}<button class="btn" data-a="trap">Watch the tempting fix</button><a class="btn" href="#/lesson/${C.lesson}">The lesson behind it</a></div><p class="sq-key">Comes back ${w === 'later today' ? w : 'in ' + w}.</p></div>`);
    $('[data-a="trap"]').onclick = () => { S.set = Object.assign({}, C.start, C.trap.set); knobs(); S.changed = true; S.tries++; load(true); };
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
    S.root.innerHTML = `<div class="sq-lab pp-lab"><div class="sq-left">
        <p class="sq-crumb"><a href="#/practice">Practice</a> / <a href="#/practice/pipeline">Pipeline lab</a> / ${ALL.indexOf(C) + 1} of ${ALL.length}</p><h1>${esc(C.title)}</h1><p class="sq-q">${esc(C.symptom)}</p>
        <div class="sq-acts pp-first"><button class="btn primary" data-a="watch">Watch what happens</button></div>
        <div class="pp-ask" hidden><p id="ppAsk"><b>${esc(C.diagnose.q)}</b></p><div role="group" aria-labelledby="ppAsk">${C.diagnose.options.map((o, i) => [o, i]).sort((a, b) => (a[0].length * 7 + a[1]) % 5 - (b[0].length * 7 + b[1]) % 5).map(([o, i]) => `<button class="q-opt" data-d="${i}">${esc(o)}</button>`).join('')}</div></div>
        <div class="pp-fix" hidden><p class="pp-why"></p><h2>Fix it</h2><div class="pp-knobs"></div><div class="sq-acts"><button class="btn primary" data-a="run">Run it again</button><button class="btn" data-a="hint">Hint 1 of 3</button><button class="btn" data-a="reset">Start over</button></div><div class="sq-verdict" role="status" hidden></div><ol class="sq-hints"></ol></div>
        <h2 class="pp-h">Goals</h2><ul class="pp-goals">${C.goals.map(g => `<li><span class="tick" aria-hidden="true"></span><span>${esc(g.label)}</span></li>`).join('')}</ul>
      </div><section class="sq-right" aria-label="The pipeline">
        <div class="pp-count"><div>Customers paid<b class="pp-paid">0</b></div><div>Warehouse says<b class="pp-wh">0</b></div><div>Orders waiting<b class="pp-wait">0</b></div></div>
        <canvas class="pp-cv" role="img" aria-label="The pipeline running. What happened is also listed as text after the run."></canvas>
        <div class="pp-lag"></div><input class="pp-time" type="range" min="0" max="${N}" value="0" aria-label="Time in seconds">
        <div class="sq-play"><button class="btn" data-a="pause">Play</button><button class="btn" data-a="end">Skip to the end</button><button class="btn" data-a="speed" aria-pressed="false">3× speed</button></div>
        <p class="pp-legend"><span class="o">order</span>${C.world.hot > 0.3 ? '<span class="h">famous restaurant</span>' : ''}<span class="w">written</span><span class="d">written twice</span>${C.world.late ? '<span class="l">dropped, too late</span>' : ''}${C.world.poison ? '<span class="b">unreadable</span>' : ''}</p>
        <div class="pp-story" aria-live="polite"></div></section></div>`;
    S.ctx = $('.pp-cv').getContext('2d'); colors(); knobs(); load(false);
    $('[data-a="watch"]').onclick = () => { $('.pp-first').hidden = true; S.t = 0; look('.sq-right'); go(); };
    $('[data-a="pause"]').onclick = () => { if (S.playing) { stop(); return; } $('.pp-first').hidden = true; if (S.t >= N) S.t = 0; go(); };
    $('[data-a="end"]').onclick = () => { $('.pp-first').hidden = true; finish(); };
    $('[data-a="speed"]').onclick = e => { S.speed = S.speed === 1 ? 3 : 1; e.target.setAttribute('aria-pressed', S.speed === 3); };
    $('.pp-time').oninput = e => seek(+e.target.value);
    S.root.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      if (S.diagnosed) return; S.diagnosed = true; const ok = +b.dataset.d === C.diagnose.right;
      b.classList.add(ok ? 'right' : 'wrong'); S.root.querySelector(`[data-d="${C.diagnose.right}"]`).classList.add('right'); S.root.querySelectorAll('[data-d]').forEach(x => { x.disabled = true; });
      $('.pp-why').innerHTML = `<b>${ok ? 'Yes.' : 'Not quite.'}</b> ${esc(C.diagnose.why)}`; $('.pp-fix').hidden = false;
    });
    $('[data-a="run"]').onclick = () => { S.tries++; say('', ''); look('.sq-right'); load(true); }; $('[data-a="hint"]').onclick = hint;
    $('[data-a="reset"]').onclick = () => { S.set = Object.assign({}, S.set, C.start); S.changed = false; knobs(); say('', ''); };
  }
  function list() {
    const k = cards(), n = ALL.filter(c => k[c.id]).length, due = ALL.filter(c => isDue(k[c.id])), next = due[0] || ALL.find(c => !k[c.id]);
    S.root.innerHTML = `<div class="pr-page"><p class="sq-crumb"><a href="#/practice">Practice</a> / Pipeline lab</p><h1>Pipeline lab</h1><p class="pr-lead">Seven things that go wrong in real pipelines. Watch each one fail, say why, and fix it. ${n} of ${ALL.length} fixed${due.length ? `, ${due.length} due again` : ''}.</p>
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
