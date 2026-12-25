/* DataOrbit storage lab (#/practice/storage): one table drawn as its real files. Run the queries people ask, see which
   files each one opens, say what is wasted, then change the layout and run them again.
   js/labs/store-sim.js works out the files; js/labs/store-data.js holds the exercises. Same order as the pipeline lab: you see the
   waste and commit to a diagnosis before anything is explained. Registers itself in window.DE_LABS. */
(function () {
  'use strict';
  const Sim = window.DEStore, ALL = window.DE_STORES, KNOBS = window.DE_STORE_KNOBS, SHOW = window.DE_STORE_SHOW, T = Sim.TABLE;
  const byId = Object.fromEntries(ALL.map(c => [c.id, c])), CALM = () => window.DEMotion.calm();
  const MAX_CELLS = 1100, SCAN = 1400;   // squares on screen, and how long a scan plays
  let S = null, api = null;
  const $ = s => S.root.querySelector(s), $$ = s => [...S.root.querySelectorAll(s)], esc = s => api.esc(s);
  const cards = () => api.store.get('storeCards', {}), isDue = k => k && k.due <= Date.now();
  const look = sel => { const el = $(sel); if (el) el.scrollIntoView({ block: matchMedia('(max-width: 1020px)').matches ? 'start' : 'nearest', behavior: CALM() ? 'auto' : 'smooth' }); };

  /* ---------------- the drawing: one block per partition, one square per file ---------------- */
  function colors() {
    const cs = getComputedStyle(S.root), g = n => cs.getPropertyValue(n).trim();
    S.col = { ink2: g('--ink-2'), ink3: g('--ink-3'), line: g('--line'), line2: g('--line-2'), bg2: g('--bg-2'), accent: g('--accent'), soft: g('--accent-soft'), sans: g('--sans') };
  }
  function name(p, tight) {
    if (p.perCustomer) return `${p.count.toLocaleString('en-US')} partitions, one per customer`;
    const c = p.city != null ? T.cities[p.city][0] : '';
    return p.day != null ? `${p.day + 3}${c ? ` ${tight ? c.slice(0, 3) : c}` : ' Dec'}` : c || 'No partitions';
  }
  function size() {
    const cv = $('.st-cv'), R = S.run, W = cv.parentElement.clientWidth, P = R.parts.length, d = Math.min(2, window.devicePixelRatio || 1);
    const cols = P === 1 ? 1 : P === 4 ? 2 : P === 16 ? 4 : W < 520 ? 4 : 8, w = (W - (cols - 1) * 8) / cols - 12;
    const real = R.parts.reduce((a, p) => a + (p.perCustomer ? p.count : p.n), 0), per = Math.max(1, Math.ceil(real / MAX_CELLS));   // files behind one square
    const shown = R.parts.map(p => Math.ceil((p.perCustomer ? p.count : p.n) / per)), most = Math.max(...shown), lines = Math.ceil(P / cols);
    let s = { 1: 8, 16: 12, 128: 22, 1024: 40 }[R.set.size]; const room = Math.max(26, 430 / lines - 30);
    while (s > 3 && Math.ceil(most / Math.max(1, Math.floor((w + 2) / (s + 2)))) * (s + 2) > room) s -= 0.5;
    let across = Math.max(1, Math.floor((w + 2) / (s + 2))); if (most <= 2 * across) across = Math.min(across, most > 4 ? Math.ceil(most / 2) : most);   // a few files make even rows
    const h = Math.ceil(most / across) * (s + 2) + 30;
    S.geo = { W, H: lines * (h + 8), cols, w, h, s, across, per, shown, tight: w < 84 };
    cv.width = W * d; cv.height = S.geo.H * d; cv.style.height = S.geo.H + 'px'; S.dpr = d;
    $('.st-scale').textContent = per > 1 ? `Each square is ${per} files.` : 'Each square is one file.';
  }
  // what one square shows: opened if any of the files behind it is
  function stateOf(pi, i) {
    const p = S.run.parts[pi], q = S.run.results[S.at]; if (p.perCustomer) return q.q.customer != null ? (i === Math.floor(S.geo.shown[pi] * q.q.customer / p.count) ? 'o' : 'c') : 'o';
    const piece = q.states[pi].slice(i * S.geo.per, (i + 1) * S.geo.per); return piece.includes('o') ? 'o' : piece[0];
  }
  function draw() {
    if (!S || !S.geo) return;
    const c = $('.st-cv').getContext('2d'), G = S.geo, C = S.col, R = S.run, res = S.ran ? R.results[S.at] : null;
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, G.W, G.H);
    const total = G.shown.reduce((a, b) => a + b, 0), share = res && R.set.format === 'parquet' && !res.q.merge ? Math.max(res.q.cols / T.cols, 0.14) : 1; let k = 0;
    R.parts.forEach((p, pi) => {
      const x = (pi % G.cols) * (G.w + 20), y = Math.floor(pi / G.cols) * (G.h + 8), out = res && !p.perCustomer && res.states[pi][0] === 'c' && S.t >= k / total;
      c.globalAlpha = out ? 0.45 : 1;
      c.beginPath(); c.roundRect(x + 0.75, y + 0.75, G.w + 10.5, G.h - 1.5, 8); c.strokeStyle = C.line2; c.lineWidth = 1; c.setLineDash(out ? [3, 3] : []); c.stroke(); c.setLineDash([]);
      c.globalAlpha = 1; c.font = `600 ${G.tight ? 11 : 12}px ${C.sans}`; c.fillStyle = out ? C.ink3 : C.ink2; c.textBaseline = 'middle'; c.fillText(name(p, G.tight), x + 6, y + 13, G.w);
      for (let i = 0; i < G.shown[pi]; i++, k++) {
        const cx = x + 6 + (i % G.across) * (G.s + 2), cy = y + 24 + Math.floor(i / G.across) * (G.s + 2), st = res && S.t >= k / total ? stateOf(pi, i) : '', r = G.s > 9 ? 3 : 1;
        c.beginPath(); c.roundRect(cx, cy, G.s, G.s, r);
        if (st === 'o') {   // the filled part is the share of the file that is read
          c.fillStyle = share < 1 ? C.soft : C.accent; c.fill();
          if (share < 1) { c.save(); c.clip(); c.fillStyle = C.accent; c.fillRect(cx, cy, Math.max(1.5, G.s * share), G.s); c.restore(); }
          if (G.s > 5) { c.strokeStyle = C.accent; c.lineWidth = 1; c.stroke(); }
        } else { c.globalAlpha = st === 'c' ? 0.3 : 0.6; c.fillStyle = C.line2; c.fill(); c.strokeStyle = C.ink3; c.lineWidth = 1; if (G.s > 7) c.stroke(); c.globalAlpha = 1; }
      }
    });
  }
  function scan(then) {
    cancelAnimationFrame(S.raf); S.ran = true;
    if (CALM()) { S.t = 1; draw(); if (then) then(); return; }
    const t0 = performance.now(), step = now => { if (!S) return; S.t = Math.min(1, (now - t0) / SCAN); draw(); if (S.t < 1) S.raf = requestAnimationFrame(step); else if (then) then(); };
    S.raf = requestAnimationFrame(step);
  }

  /* ---------------- running and checking ---------------- */
  function load() { S.run = Sim.run(S.set, S.c.queries); size(); $('.st-files').textContent = SHOW.count(S.run.files); $('.st-avg').textContent = SHOW.size(T.days * T.dayMb / S.run.files); }
  const part = n => n.toLocaleString('en-US');
  function table() {
    $('.st-res').innerHTML = S.run.results.map((r, i) => {
      const how = [r.cut ? `${part(r.cut)} in partitions it does not need` : '', r.skipped ? `${part(r.skipped)} ruled out by min and max` : ''].filter(Boolean).join(', ');
      return `<button class="st-q" data-q="${i}" aria-pressed="${i === S.at}"><b>${esc(r.q.label)}</b><span><i>${SHOW.count(r.opened)}</i> opened</span><span><i>${SHOW.size(r.mb)}</i> ${r.q.merge ? 'rewritten' : 'read'}</span><span><i>${SHOW.time(r.seconds)}</i></span><small>${how ? `Not opened: ${how}.` : 'No file could be left out.'}</small></button>`;
    }).join('');
    $$('[data-q]').forEach(b => b.onclick = () => { S.at = +b.dataset.q; $$('[data-q]').forEach(x => x.setAttribute('aria-pressed', x === b)); sql(); scan(); });
  }
  function sql() { const r = S.c.queries[S.at]; $('.st-sql').innerHTML = `<code>${esc(r.sql)}</code>`; $('.st-cap').textContent = r.label; }
  function go() {
    load(); S.at = 0; sql(); $('.st-res').innerHTML = ''; $('.st-key').hidden = false; $('.st-full').hidden = S.run.set.format === 'parquet';
    $('.st-part').hidden = S.run.set.format !== 'parquet'; scan(() => { table(); judge(); });
  }
  function say(kind, html) { const v = $('.sq-verdict'); v.className = 'sq-verdict ' + kind; v.innerHTML = html; v.hidden = !html; }
  function judge() {
    const C = S.c, by = Object.fromEntries(S.run.results.map(r => [r.q.id, r])), res = C.goals.map(g => [g, g.ok(by)]), win = res.every(r => r[1]);
    $('.pp-goals').innerHTML = res.map(([g, ok]) => `<li class="${ok ? 'ok' : 'no'}"><span class="tick" aria-hidden="true">${ok ? api.icon('check', 14) : ''}</span><span>${esc(g.label)}<small>${ok ? 'Yes' : 'No'}: ${esc(g.show(by))}</small></span></li>`).join('');
    $('.pp-goals').hidden = !S.diagnosed;
    if (!S.diagnosed) { $('.pp-ask').hidden = false; api.step(S.root, 1); look('.pp-ask'); return; }
    if (win) solved(); else say('no', `<p><b>Not yet.</b> ${S.changed ? 'A goal is still missed. Pick each query above and look at which files it opens.' : 'This is still the layout that causes the trouble. Change something and run it again.'}</p>`);
    look('.sq-verdict');
  }
  function solved() {
    const C = S.c, all = cards();
    if (!S.graded) { S.graded = true; all[C.id] = window.FSRS.review(all[C.id], S.saw ? 1 : S.hints ? 2 : S.tries <= 2 ? 4 : 3); api.store.set('storeCards', all); }
    const next = ALL.slice(ALL.indexOf(C) + 1).find(c => !all[c.id]) || ALL.find(c => !all[c.id]), w = api.whenText(all[C.id].due);
    say('ok', `<p><b>That layout works.</b> ${esc(C.explain)}</p><div class="sq-after"><p><b>Say it in an interview.</b> ${esc(C.say)}</p><p><b>The tempting choice.</b> ${esc(C.trap.why)}</p>
      <div class="sq-acts">${next ? `<a class="btn primary" href="#/practice/storage/${next.id}">Next: ${esc(next.title)}</a>` : '<a class="btn primary" href="#/practice/storage">All exercises</a>'}<button class="btn" data-a="trap">See the tempting choice</button><a class="btn" href="#/lesson/${C.lesson}">The lesson behind it</a></div><p class="sq-key">Comes back ${w === 'later today' ? w : 'in ' + w}.</p></div>`);
    $('[data-a="trap"]').onclick = () => { S.set = Object.assign({}, C.start, C.trap.set); knobs(); S.changed = true; S.tries++; say('', ''); look('.pp-stage'); go(); };
    api.toast('Solved', 'ok');
  }

  /* ---------------- the page ---------------- */
  function knobs() {
    $('.pp-knobs').innerHTML = S.c.knobs.map(k => `<div class="pp-knob"><span id="k-${k}">${KNOBS[k].label}</span><div class="pp-seg" role="group" aria-labelledby="k-${k}">${KNOBS[k].options.map(([v, l], i) => `<button data-k="${k}" data-i="${i}" aria-pressed="${S.set[k] === v}">${esc(l)}</button>`).join('')}</div></div>`).join('');
    $$('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k; S.set[k] = KNOBS[k].options[+b.dataset.i][0]; S.changed = true; $$(`[data-k="${k}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
      cancelAnimationFrame(S.raf); S.ran = false; load(); draw(); $('.st-res').innerHTML = '<p class="st-wait">New layout. Run the queries to see what they open.</p>';   // the new files appear at once
    });
  }
  function hint() {
    const C = S.c, b = $('[data-a="hint"]'), list = $('.sq-hints');
    if (S.hints < 3) { list.insertAdjacentHTML('beforeend', `<li>${esc(C.hints[S.hints++])}</li>`); b.textContent = S.hints < 3 ? `Hint ${S.hints + 1} of 3` : 'Show the answer'; return; }
    S.saw = true; b.hidden = true; list.insertAdjacentHTML('afterend', `<p class="sq-sol"><b>One answer.</b> ${Object.entries(C.fix).map(([k, v]) => `${KNOBS[k].label}: <b>${esc(KNOBS[k].options.find(o => o[0] === v)[1])}</b>`).join('. ')}. Set it and run it.</p>`);
  }
  function open(id) {
    const C = S.c = byId[id];
    Object.assign(S, { set: Object.assign({}, Sim.DEFAULTS, C.start), at: 0, t: 0, ran: false, hints: 0, tries: 0, saw: false, graded: false, diagnosed: false, changed: false });
    S.root.innerHTML = `<div class="lab-one pp-lab st-lab">
        ${api.back('#/practice/storage', 'Storage lab', { list: ALL, item: C, base: '#/practice/storage/', lesson: C.lesson })}<h1>${esc(C.title)}</h1><p class="sq-q">${esc(C.symptom)}</p>
        ${api.steps([C.queries.length > 1 ? 'Run the queries' : 'Run the query', 'Say why it is slow', 'Change the layout'])}
        <div class="sq-acts pp-first"><button class="btn primary" data-a="watch">${C.queries.length > 1 ? 'Run the queries' : 'Run the query'}</button></div>
      <section class="pp-stage" aria-label="The table and its files">
        <div class="pp-count"><div>${T.name}<b>${SHOW.size(T.days * T.dayMb)}</b></div><div>Stored as<b class="st-files"></b></div><div>Average file<b class="st-avg"></b></div></div>
        <canvas class="st-cv" role="img" aria-label="The files of the table. The same numbers are listed as text under each query."></canvas>
        <p class="pp-legend st-key" hidden><span class="h">opened<span class="st-part">, filled by the share that is read</span><span class="st-full">, read completely</span></span><span class="n">not opened</span></p><p class="st-scale"></p>
        <div class="st-res" role="group" aria-label="Queries. Pick one to see its files" aria-live="polite"></div>
        <p class="sq-cap st-cap"></p><pre class="st-sql"></pre>
        <details class="st-how"><summary>How this table is counted</summary><p>16 days of 1 GB, 40 columns of equal size, rows in no order until you sort them. ${T.cities.map(c => `${c[0]} has ${Math.round(c[1] * 100)}% of the events`).join(', ')}. Opening a file takes ${Sim.SPEED.open * 1000} ms. ${Sim.SPEED.workers} workers each read ${Sim.SPEED.mbps} MB a second. These are round numbers for practice, not a benchmark.</p></details></section>
      <div class="lab-job">
        <div class="pp-ask" hidden><p id="stAsk"><b>${esc(C.diagnose.q)}</b></p><div role="group" aria-labelledby="stAsk">${C.diagnose.options.map((o, i) => [o, i]).sort((a, b) => (a[0].length * 7 + a[1]) % 5 - (b[0].length * 7 + b[1]) % 5).map(([o, i]) => `<button class="q-opt" data-d="${i}">${esc(o)}</button>`).join('')}</div></div>
        <div class="pp-fix" hidden><p class="pp-why"></p><div class="sq-verdict" role="status" hidden></div><div class="pp-turn"><h2>Change the layout, then run it again</h2><div class="pp-knobs"></div><div class="sq-acts"><button class="btn primary" data-a="run">Run it again</button><button class="btn" data-a="hint">Hint 1 of 3</button><button class="btn" data-a="reset">Start over</button></div><ol class="sq-hints"></ol></div></div>
        <ul class="pp-goals" aria-label="Goals" hidden>${C.goals.map(g => `<li><span class="tick" aria-hidden="true"></span><span>${esc(g.label)}</span></li>`).join('')}</ul>
      </div></div>`;
    colors(); knobs(); load(); draw(); sql(); api.step(S.root, 0);
    $('[data-a="watch"]').onclick = () => { $('.pp-first').hidden = true; look('.pp-stage'); go(); };
    $$('[data-d]').forEach(b => b.onclick = () => {
      if (S.diagnosed) return; S.diagnosed = true; const ok = +b.dataset.d === C.diagnose.right;
      b.classList.add(ok ? 'right' : 'wrong'); $(`[data-d="${C.diagnose.right}"]`).classList.add('right'); $$('[data-d]').forEach(x => { x.disabled = true; });
      $('.pp-why').innerHTML = `<b>${ok ? 'Yes.' : 'Not quite.'}</b> ${esc(C.diagnose.why)}`; $('.pp-ask').hidden = true; $('.pp-fix').hidden = false; api.step(S.root, 2); look('.pp-turn');
    });
    $('[data-a="run"]').onclick = () => { S.tries++; say('', ''); look('.pp-stage'); go(); }; $('[data-a="hint"]').onclick = hint;
    $('[data-a="reset"]').onclick = () => { S.set = Object.assign({}, Sim.DEFAULTS, C.start); S.changed = false; S.ran = false; cancelAnimationFrame(S.raf); knobs(); load(); draw(); $('.st-res').innerHTML = ''; say('', ''); };
  }
  function list() {
    const k = cards(), n = ALL.filter(c => k[c.id]).length, due = ALL.filter(c => isDue(k[c.id])), next = due[0] || ALL.find(c => !k[c.id]);
    S.root.innerHTML = `<div class="pr-page">${api.back('#/practice', 'Practice')}<h1>Storage lab</h1><p class="pr-lead">The same table can cost a lot or almost nothing to query. See every file a query opens, find the waste, and change the layout. ${n} of ${ALL.length} solved${due.length ? `, ${due.length} due again` : ''}.</p>
      ${next ? `<div class="sq-acts"><a class="btn primary" href="#/practice/storage/${next.id}">${due.length ? 'Review' : n ? 'Continue' : 'Start'}: ${esc(next.title)}</a></div>` : ''}
      <section class="pr-track"><h2>Exercises</h2><p>One waste at a time, then all of them at once</p><ul>${ALL.map(c => { const s = isDue(k[c.id]) ? 'due' : k[c.id] ? 'done' : ''; return `<li><a href="#/practice/storage/${c.id}" class="${s}"><span class="tick" aria-hidden="true">${k[c.id] ? api.icon('check', 14) : ''}</span><span>${esc(c.title)}</span><small>${{ due: 'due again', done: 'solved' }[s] || ''}</small></a></li>`; }).join('')}</ul></section></div>`;
  }

  (window.DE_LABS = window.DE_LABS || []).push({
    id: 'storage', title: 'Storage lab', icon: 'folder', blurb: 'One table, drawn as its files. Choose partitions, sorting, file size and format, and watch how many files each query has to open.',
    progress: a => { const k = a.store.get('storeCards', {}); return { done: ALL.filter(c => k[c.id]).length, total: ALL.length, unit: 'solved', due: ALL.filter(c => isDue(k[c.id])).length }; },
    due: a => { const k = a.store.get('storeCards', {}); return ALL.filter(c => isDue(k[c.id])).map(c => ({ id: c.id, title: c.title })); },
    has: sub => !sub || !!byId[sub],
    mount(root, a, sub) {
      api = a; S = { root, raf: 0 }; if (!sub) { list(); return; } open(sub);
      S.onSize = () => { size(); draw(); }; window.addEventListener('resize', S.onSize);
      S.mo = new MutationObserver(() => { colors(); draw(); }); S.mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    },
    unmount() { if (!S) return; cancelAnimationFrame(S.raf); if (S.onSize) window.removeEventListener('resize', S.onSize); if (S.mo) S.mo.disconnect(); S = null; }
  });
})();
