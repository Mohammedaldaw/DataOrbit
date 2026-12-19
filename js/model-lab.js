/* DataOrbit modeling lab (#/practice/model): one wide table, and empty tables waiting for its columns. Say what one row
   means, put every column where it belongs, then watch the rows move into the model and answer the same question from both.

   js/model-data.js holds the exercises; js/model-check.js explains a wrong column from the rows themselves.
   Columns can be dragged, or picked and then dropped with a click or the keyboard. Solved exercises come back on the
   review schedule. Registers itself in window.DE_LABS; js/app.js mounts it. */
(function () {
  'use strict';
  const ALL = window.DE_MODELS, byId = Object.fromEntries(ALL.map(x => [x.id, x])), CALM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let S = null, api = null;
  const $ = s => S.root.querySelector(s), $$ = s => [...S.root.querySelectorAll(s)], esc = s => api.esc(s);
  const cards = () => api.store.get('modelCards', {}), isDue = k => k && k.due <= Date.now();
  const items = X => X.cards ? X.cards.map((c, i) => String(i)) : Object.keys(X.place), label = k => S.x.cards ? S.x.cards[k][0] : k;
  const show = v => v === null ? 'NULL' : String(v);
  const narrow = () => matchMedia('(max-width: 1020px)').matches;   // one column: the model sits below the question
  function look(sel) { const el = $(sel); if (el) el.scrollIntoView({ block: narrow() ? 'start' : 'nearest', behavior: CALM() ? 'auto' : 'smooth' }); }

  /* ---------------- placing columns ---------------- */
  function chip(k) {
    const r = S.result && S.result[k], mark = r ? r.ok ? ' ok' : ' no' : '';
    return `<button class="md-chip${S.x.cards ? ' card' : ''}${mark}" draggable="${!S.done}" data-c="${k}" aria-pressed="${S.pick === k}"${S.done ? ' disabled' : ''}>${esc(label(k))}${r && !r.ok ? '<span class="sr-only"> (wrong place)</span>' : ''}</button>`;
  }
  function board() {
    const X = S.x, left = items(X).filter(k => !S.at[k]);
    $('.md-tray').innerHTML = left.length ? left.map(chip).join('') : `<p>${S.done ? '' : 'Everything has a place. Check it, or pick something to move it.'}</p>`;
    $('.md-left').textContent = left.length ? `${left.length} left to place` : '';
    $('.md-tables').innerHTML = X.tables.map(t => {
      const keys = X.cards ? '' : `<span class="md-key">${esc(t.key.join(' + '))}</span>${(t.fks || []).map(f => `<span class="md-key fk">${esc(f)}</span>`).join('')}`;
      return `<div class="md-t" data-t="${t.id}"><button class="md-drop" data-drop="${t.id}"${S.pick ? '' : ' aria-disabled="true"'}><b>${esc(t.id)}</b><small>${X.cards ? esc(t.per) : `one row per ${esc(t.per)}`}</small></button><div class="md-in">${keys}${items(X).filter(k => S.at[k] === t.id).map(chip).join('')}</div></div>`;
    }).join('');
    $('.md-tables').classList.toggle('armed', !!S.pick);
    $$('[data-c]').forEach(b => {
      b.onclick = e => { e.stopPropagation(); choose(S.pick === b.dataset.c ? null : b.dataset.c); };
      b.ondragstart = e => { e.dataTransfer.setData('text/plain', b.dataset.c); e.dataTransfer.effectAllowed = 'move'; S.pick = b.dataset.c; $('.md-tables').classList.add('armed'); column(); };
      b.ondragend = () => choose(null);
    });
    $$('.md-t').forEach(t => {
      t.onclick = () => put(t.dataset.t);
      t.ondragover = e => { if (S.pick) { e.preventDefault(); t.classList.add('over'); } };
      t.ondragleave = e => { if (!t.contains(e.relatedTarget)) t.classList.remove('over'); };
      t.ondrop = e => { e.preventDefault(); put(t.dataset.t); };
    });
    column();
  }
  // light up the picked column in the wide table, so its values can be compared before deciding
  function column() { $$('.md-flat [data-col]').forEach(c => c.classList.toggle('hot', c.dataset.col === S.pick)); }
  function choose(k) {
    if (S.done) return; S.pick = k; board();
    if (k) { const b = $(`[data-c="${k}"]`); b.focus({ preventScroll: true }); const th = $(`.md-flat th[data-col="${k}"]`), box = $('.md-flat'); if (th) box.scrollTo({ left: th.offsetLeft - box.clientWidth / 2, behavior: CALM() ? 'auto' : 'smooth' }); }
  }
  function put(id) {
    if (!S.pick || S.done) return; const k = S.pick; S.at[k] = id; S.pick = null; if (S.result) delete S.result[k]; board();
    const next = $('.md-tray [data-c]') || $('[data-a="check"]'); next.focus({ preventScroll: true });
  }

  /* ---------------- checking ---------------- */
  function why(k, r) {
    const X = S.x, at = S.at[k];
    if (X.cards) return `<b>${esc(label(k))}</b> is not ${esc(at)}. Was it left alone, cleaned, or shaped for one question?`;
    const col = `<code>${esc(k)}</code>`, t = `<code>${esc(at)}</code>`;
    if (r.kind === 'conflict') return `${col} cannot live in ${t}. The row for ${esc(r.key)} would need two values: <b>${esc(show(r.a))}</b> and <b>${esc(show(r.b))}</b>.`;
    if (r.sum !== null) return `${col} repeats in ${t}. Add it up there and you get <b>${r.sum}</b>, but the true total is <b>${r.truth}</b>.`;
    return `${col} repeats in ${t}. <b>${esc(show(r.value))}</b> would be written ${r.times} times. In its own table it is written ${r.once === 1 ? 'once' : r.once + ' times'}.`;
  }
  function say(kind, html) { const v = $('.sq-verdict'); v.className = 'sq-verdict ' + kind; v.innerHTML = html; v.hidden = !html; }
  function check() {
    const X = S.x, left = items(X).filter(k => !S.at[k]).length;
    if (left) { say('warn', `<p><b>Not finished.</b> ${left} still ${left === 1 ? 'needs' : 'need'} a place.</p>`); look('.sq-verdict'); return; }
    S.pick = null; S.tries++; S.result = window.DEModel.judge(X, S.at);
    const wrong = Object.entries(S.result).filter(([, r]) => !r.ok);
    if (wrong.length) { board(); say('no', `<p><b>${wrong.length === 1 ? 'One is' : wrong.length + ' are'} in the wrong place.</b></p><ul class="md-why">${wrong.map(([k, r]) => `<li>${why(k, r)}</li>`).join('')}</ul>`); look('.sq-verdict'); return; }
    S.done = true; board(); $('.md-check').hidden = true; $('.md-tray').hidden = true; $('.md-hintrow').hidden = true; solved();
  }
  function solved() {
    const X = S.x, all = cards();
    all[X.id] = window.FSRS.review(all[X.id], S.saw ? 1 : S.hints ? 2 : S.tries === 1 ? 4 : 3); api.store.set('modelCards', all);
    if (narrow()) $('.sq-right').appendChild($('.sq-verdict'));   // read it after the finished tables
    const next = ALL.slice(ALL.indexOf(X) + 1).find(c => !all[c.id]) || ALL.find(c => !all[c.id]), w = api.whenText(all[X.id].due);
    say('ok', `<p><b>That is the model.</b> ${esc(X.explain)}</p>${X.cards ? '' : report()}<div class="sq-after"><p><b>Say it in an interview.</b> ${esc(X.say)}</p>
      <div class="sq-acts">${next ? `<a class="btn primary" href="#/practice/model/${next.id}">Next: ${esc(next.title)}</a>` : '<a class="btn primary" href="#/practice/model">All exercises</a>'}<a class="btn" href="#/lesson/${X.lesson}">The lesson behind it</a></div><p class="sq-key">Comes back ${w === 'later today' ? w : 'in ' + w}.</p></div>`);
    if (X.cards) $('.md-tables').insertAdjacentHTML('afterend', `<ul class="md-why md-all">${X.cards.map(c => `<li><b>${esc(c[0])}:</b> ${esc(c[1])}. ${esc(c[2])}</li>`).join('')}</ul>`); else move();
    api.toast('Solved', 'ok'); if (narrow()) look('.md-tables');
  }
  const table = (cols, rows, cls, attr) => `<table class="sq-t mini ${cls || ''}"><thead><tr>${cols.map(([c, t]) => `<th class="${t === 'int' ? 'n' : ''}"${attr ? ` data-col="${c}"` : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr data-r="${i}">${r.map((v, j) => `<td class="${cols[j][1] === 'int' ? 'n' : ''}${v === null ? ' nul' : ''}"${attr ? ` data-col="${cols[j][0]}"` : ''}>${esc(show(v))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  // the same question, asked of the wide table and of the finished model
  function report() {
    const X = S.x, run = (sql, db) => { const r = window.DESql.run(sql, db); return table(r.cols.map(c => [c.name, c.type]), r.rows); };
    return `<div class="sq-after"><p><b>Same question, same answer.</b> ${esc(X.report.q)}:</p><div class="md-rep"><div><p class="sq-cap">From the wide table</p><pre><code>${esc(X.report.flat)}</code></pre><div class="sq-scroll">${run(X.report.flat, { flat: window.DEModel.flat(X) })}</div></div><div><p class="sq-cap">From your model</p><pre><code>${esc(X.report.star)}</code></pre><div class="sq-scroll">${run(X.report.star, S.built)}</div></div></div></div>`;
  }
  // every row flies from the wide table to the table it became; repeats fold into the row that is already there
  function move() {
    const X = S.x;
    X.tables.forEach(t => {
      const b = S.built[t.id], box = $(`.md-t[data-t="${t.id}"]`), n = X.rows.length, keys = new Set(t.key);
      box.classList.add('full'); box.querySelector('small').textContent = `one row per ${t.per} · ${b.rows.length === n ? `${n} rows` : `${n} rows became ${b.rows.length}`}`;
      box.querySelector('.md-in').outerHTML = `<div class="sq-scroll">${table(b.cols, b.rows)}</div>`;
      box.querySelectorAll('th').forEach((th, i) => { if (keys.has(b.cols[i][0])) th.classList.add('new'); });
      if (CALM() || narrow()) return;   // on a phone the two ends of the flight are never on screen together
      const rowOf = new Map(), at = Object.keys(X.cols), key = r => JSON.stringify(t.key.map(c => r[at.indexOf(c)])); b.from.forEach((f, i) => rowOf.set(key(X.rows[f]), i));
      X.rows.forEach((r, i) => {
        const from = $(`.md-flat tr[data-r="${i}"]`), to = box.querySelector(`tr[data-r="${rowOf.get(key(r))}"]`); if (!from || !to) return;
        const a = from.getBoundingClientRect(), z = to.getBoundingClientRect(), g = document.createElement('i'), w = Math.min(z.width, box.clientWidth - 20), first = b.from.includes(i);
        g.className = 'md-fly'; g.style.cssText = `left:${z.left}px;top:${z.top}px;width:${w}px;height:${z.height}px`; document.body.appendChild(g); S.fly.push(g);
        if (first) to.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], { duration: 900 + i * 110 });
        g.animate([{ transform: `translate(${a.left + 20 - z.left}px, ${a.top - z.top}px)`, opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { transform: 'none', opacity: first ? 0.8 : 0.25 }], { duration: 800, delay: i * 110, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' }).onfinish = () => g.remove();
      });
    });
  }

  /* ---------------- the page ---------------- */
  function hint() {
    const X = S.x, b = $('[data-a="hint"]'), list = $('.sq-hints');
    if (S.hints < 3) { list.insertAdjacentHTML('beforeend', `<li>${esc(X.hints[S.hints++])}</li>`); b.textContent = S.hints < 3 ? `Hint ${S.hints + 1} of 3` : 'Show the answer'; return; }
    S.saw = true; b.hidden = true; items(X).forEach(k => { S.at[k] = X.cards ? X.cards[k][1] : X.place[k]; }); S.result = null; S.pick = null; board();
    say('warn', '<p><b>Here is the answer.</b> Read why each one is there, then check it to see the tables fill up.</p>');
  }
  function open(id) {
    const X = S.x = byId[id], mixed = (a, n) => a.map((v, i) => [v, (i * 7 + n) % a.length]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
    Object.assign(S, { at: {}, pick: null, result: null, tries: 0, hints: 0, saw: false, done: false, built: X.cards ? null : window.DEModel.build(X, X.place) });
    S.root.innerHTML = `<div class="sq-lab md-lab"><div class="sq-left">
        <p class="sq-crumb"><a href="#/practice">Practice</a> / <a href="#/practice/model">Modeling lab</a> / ${ALL.indexOf(X) + 1} of ${ALL.length}</p><h1>${esc(X.title)}</h1><p class="sq-q">${esc(X.story)}</p>
        <div class="pp-ask"><p id="mdAsk"><b>${esc(X.grain.q)}</b></p><div role="group" aria-labelledby="mdAsk">${mixed(X.grain.options.map((o, i) => i), id.length).map(i => `<button class="q-opt" data-g="${i}">${esc(X.grain.options[i])}</button>`).join('')}</div><p class="pp-why" role="status" hidden></p></div>
        <div class="md-hintrow" hidden><div class="sq-acts"><button class="btn" data-a="hint">Hint 1 of 3</button></div><ol class="sq-hints"></ol></div>
        <div class="sq-verdict" role="status" hidden></div>
      </div><section class="sq-right" aria-label="The model">
        ${X.cards ? '' : `<p class="sq-cap">The export: ${X.rows.length} rows, ${Object.keys(X.cols).length} columns</p><div class="sq-scroll md-flat" tabindex="0" role="region" aria-label="The wide table">${table(window.DEModel.flat(X).cols, X.rows, '', true)}</div>`}
        <div class="md-work" hidden><div class="md-head"><h2>${X.cards ? 'Put each piece in its layer' : 'Put each column in its table'}</h2><span class="md-left" role="status"></span></div><p class="md-how">Drag it, or pick it and then pick a ${X.cards ? 'layer' : 'table. Keys are already in place'}.</p><div class="md-tray"></div><div class="md-tables${X.cards ? ' three' : ''}"></div><div class="sq-acts md-check"><button class="btn primary" data-a="check">Check it</button></div></div></section></div>`;
    $$('[data-g]').forEach(b => b.onclick = () => {
      const i = +b.dataset.g, ok = i === X.grain.right, p = $('.pp-why');
      b.classList.add(ok ? 'right' : 'wrong'); b.disabled = true; p.hidden = false; p.innerHTML = `<b>${ok ? 'Yes.' : 'Not quite.'}</b> ${esc(X.grain.why[i])}`;
      if (!ok) { S.tries++; return; }
      $$('[data-g]').forEach(x => { x.disabled = true; }); $('.md-work').hidden = false; $('.md-hintrow').hidden = false; board(); if (narrow()) look(X.cards ? '.md-work' : '.sq-right');
    });
    $('[data-a="hint"]').onclick = hint; $('[data-a="check"]').onclick = check;
  }
  function list() {
    const k = cards(), n = ALL.filter(c => k[c.id]).length, due = ALL.filter(c => isDue(k[c.id])), next = due[0] || ALL.find(c => !k[c.id]);
    S.root.innerHTML = `<div class="pr-page"><p class="sq-crumb"><a href="#/practice">Practice</a> / Modeling lab</p><h1>Modeling lab</h1><p class="pr-lead">Take one wide table apart and build the model: stars, grains, history, normal forms and layers. A wrong column shows you the damage it does. ${n} of ${ALL.length} solved${due.length ? `, ${due.length} due again` : ''}.</p>
      ${next ? `<div class="sq-acts"><a class="btn primary" href="#/practice/model/${next.id}">${due.length ? 'Review' : n ? 'Continue' : 'Start'}: ${esc(next.title)}</a></div>` : ''}
      <section class="pr-track"><h2>Exercises</h2><p>The questions interviewers ask about modeling</p><ul>${ALL.map(c => { const s = isDue(k[c.id]) ? 'due' : k[c.id] ? 'done' : ''; return `<li><a href="#/practice/model/${c.id}" class="${s}"><span class="tick" aria-hidden="true">${k[c.id] ? api.icon('check', 14) : ''}</span><span>${esc(c.title)}</span><small>${{ due: 'due again', done: 'solved' }[s] || ''}</small></a></li>`; }).join('')}</ul></section></div>`;
  }

  (window.DE_LABS = window.DE_LABS || []).push({
    id: 'model', title: 'Modeling lab', icon: 'layers', blurb: 'One wide table, and empty tables waiting for its columns. Build the star, get the grain right, keep history, and see what breaks when a column is in the wrong place.',
    progress: a => { const k = a.store.get('modelCards', {}); return { done: ALL.filter(c => k[c.id]).length, total: ALL.length, unit: 'solved', due: ALL.filter(c => isDue(k[c.id])).length }; },
    due: a => { const k = a.store.get('modelCards', {}); return ALL.filter(c => isDue(k[c.id])).map(c => ({ id: c.id, title: c.title })); },
    has: sub => !sub || !!byId[sub],
    mount(root, a, sub) { api = a; S = { root, fly: [] }; if (sub) open(sub); else list(); },
    unmount() { if (!S) return; S.fly.forEach(g => g.remove()); S = null; }
  });
})();
