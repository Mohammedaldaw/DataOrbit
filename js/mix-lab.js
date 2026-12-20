/* DataOrbit mixed practice (#/practice/mix): ten questions from every lesson and lab, shuffled, without saying where each
   one comes from. Working out which idea applies is the point (docs/research/interactive-learning/report.md).

   js/mix-build.js turns the lessons and labs into questions. Quiz questions update the same cards as the lesson quizzes;
   the rest are kept in dea.mixCards. What you missed comes first next time. Registers itself in window.DE_LABS. */
(function () {
  'use strict';
  const M = window.DEMix, N = 10;
  let S = null, api = null;
  const $ = s => S.root.querySelector(s), $$ = s => [...S.root.querySelectorAll(s)], esc = s => api.esc(s);
  const mine = a => a.store.get('mixCards', {}), quiz = a => a.store.get('cards', {}), quizKey = k => k.slice(5);
  const cardOf = (a, k) => k.startsWith('quiz:') ? quiz(a)[quizKey(k)] : mine(a)[k];
  const NAMES = { quiz: 'Concepts', sql: 'SQL', model: 'Modeling', pipeline: 'Pipelines', storage: 'Storage' };

  // due first, then what was never tried, then the rest. Finished lessons go before unseen ones
  function scorer() {
    const q = quiz(api), m = mine(api), done = new Set(api.store.get('done', [])), now = Date.now();
    return k => { const c = k.startsWith('quiz:') ? q[quizKey(k)] : m[k]; if (c) return c.due <= now ? 6 : 0; return k.startsWith('quiz:') ? done.has(k.split(':')[1]) ? 4 : 2 : 3; };
  }
  function known(a) {
    const all = M.keys(a.LESSONS), q = quiz(a), m = mine(a), now = Date.now();
    return { total: all.length, done: all.filter(k => { const c = k.startsWith('quiz:') ? q[quizKey(k)] : m[k]; return c && c.due > now; }).length };
  }

  /* ---------------- one question ---------------- */
  function show() {
    const x = S.x = M.item(S.keys[S.i], api.LESSONS), order = x.options.map((o, i) => [i, Math.random()]).sort((a, b) => a[1] - b[1]).map(o => o[0]); S.answered = false;
    S.root.innerHTML = `<div class="pr-page mx"><div class="mk-bar"><button class="btn back-btn" data-a="leave">${api.icon('back', 16)}<span>Leave</span></button><p class="mk-n">${S.i + 1} of ${S.keys.length}</p></div><div class="prog mk-prog"><i style="width:${S.i / S.keys.length * 100}%"></i></div>
      ${x.lead ? `<p class="mx-lead">${x.lead}</p>` : ''}${x.note ? `<p class="mx-note">${x.note}</p>` : ''}<h1 class="mx-q" id="mxQ" tabindex="-1">${x.q}</h1>
      <div class="mx-opts${x.wide ? ' wide' : ''}" role="group" aria-labelledby="mxQ">${order.map(i => `<button class="q-opt" data-o="${i}">${x.options[i]}</button>`).join('')}</div>
      <div class="mx-why" role="status"></div></div>`;
    $('[data-a="leave"]').onclick = () => { intro(); window.scrollTo(0, 0); };
    $$('[data-o]').forEach(b => b.onclick = () => answer(+b.dataset.o)); $('.mx-q').focus({ preventScroll: true }); window.scrollTo(0, 0);
  }
  function answer(p) {
    if (S.answered) return; S.answered = true; const x = S.x, ok = p === x.right;
    $$('[data-o]').forEach(b => { b.disabled = true; if (+b.dataset.o === x.right) b.classList.add('right'); else if (+b.dataset.o === p) b.classList.add('wrong'); });
    if (x.quiz) api.recordAnswer(x.quiz[0], x.quiz[1], ok); else { const all = mine(api); all[x.key] = window.FSRS.review(all[x.key], ok ? 3 : 1); api.store.set('mixCards', all); }
    S.log.push([x, ok]); keep(S.i + 1);
    $('.mx-why').innerHTML = `<p><b>${ok ? 'Yes.' : 'Not quite.'}</b> ${x.why(p)}</p>${x.sql ? proof(x.sql) : ''}<div class="sq-acts"><button class="btn primary" data-a="next">${S.i === S.keys.length - 1 ? 'See my result' : 'Next'}</button><a class="btn" href="${x.href}">${esc(x.from)}</a></div>`;
    const n = $('[data-a="next"]'); n.onclick = () => { S.i++; if (S.i < S.keys.length) show(); else finish(); }; n.focus({ preventScroll: true });
    $('.mx-why').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  // what both queries return, on the rows of the SQL lab or, when they agree there, on its second set
  function proof(c) {
    const run = (sql, db) => { try { return window.DESql.run(sql, db); } catch (e) { if (!(e instanceof window.DESql.SqlError)) throw e; return e; } };
    let db = window.DE_SQL.db, a = run(c.sol, db), b = run(c.trap.sql, db), second = false;
    if (b.rows && window.DESql.same(b, a, c.ordered).ok) { second = true; db = window.DE_SQL.hidden(); a = run(c.sol, db); b = run(c.trap.sql, db); }
    const cell = v => v === null ? 'NULL' : typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(4)) : String(v);
    const grid = (r, cap) => `<div><p class="sq-cap">${cap}</p>${r.rows ? `<div class="sq-scroll mx-rows" tabindex="0" role="region" aria-label="${cap}"><table class="sq-t mini"><thead><tr>${r.cols.map(x => `<th scope="col">${esc(x.name)}</th>`).join('')}</tr></thead><tbody>${r.rows.slice(0, 40).map(row => `<tr>${row.map(v => `<td>${esc(cell(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${r.rows.length ? '' : '<p class="sq-more">No rows</p>'}` : `<p class="mk-err">${esc(r.message)}</p>`}</div>`;
    return `${second ? '<p class="sq-more">On the SQL lab\'s own rows the two happen to agree. With more orders they do not:</p>' : ''}<div class="mk-two">${grid(a, 'The right query returns')}${grid(b, 'The other one returns')}</div>`;
  }

  /* ---------------- start and end ---------------- */
  function finish() {
    api.store.set('mixRun', null);
    const right = S.log.filter(l => l[1]).length, missed = S.log.filter(l => !l[1]), kinds = Object.keys(NAMES).map(k => [k, S.log.filter(l => l[0].kind === k)]).filter(k => k[1].length);
    S.root.innerHTML = `<div class="pr-page mx">${api.back('#/practice', 'Practice')}<h1 tabindex="-1">${right} of ${S.log.length} right</h1>
      <ul class="mk-parts">${kinds.map(([k, l]) => { const r = l.filter(x => x[1]).length; return `<li><span>${NAMES[k]}</span><span class="prog"><i style="width:${r / l.length * 100}%"></i></span><b>${r} of ${l.length}</b></li>`; }).join('')}</ul>
      ${missed.length ? `<section class="pr-track"><h2>Look at these again</h2><p>They also come first in your next session</p><ul>${missed.map(([x]) => `<li><a href="${x.href}" class="due"><span class="tick" aria-hidden="true"></span><span>${esc(x.from)}</span></a></li>`).join('')}</ul></section>` : '<p class="pr-lead">Nothing missed. The next ten will be new ones, or ones you have not seen for a while.</p>'}
      <div class="sq-acts"><button class="btn primary" data-a="go">Ten more</button><a class="btn" href="#/practice">Practice</a></div></div>`;
    $('[data-a="go"]').onclick = go; $('h1').focus({ preventScroll: true }); window.scrollTo(0, 0);
  }
  // An unfinished session is kept, so leaving halfway costs nothing.
  function keep(i) { api.store.set('mixRun', { keys: S.keys, i, log: S.log.map(([x, ok]) => [x.key, ok]) }); }
  function saved() {
    const r = api.store.get('mixRun', null), ok = new Set(M.keys(api.LESSONS));
    return r && Array.isArray(r.keys) && Array.isArray(r.log) && r.i > 0 && r.i < r.keys.length && r.keys.every(k => ok.has(k)) && r.log.every(l => ok.has(l[0])) ? r : null;
  }
  function resume() { const r = saved(); Object.assign(S, { keys: r.keys, i: r.i, log: r.log.map(([k, ok]) => [M.item(k, api.LESSONS), ok]) }); show(); }
  function go() { Object.assign(S, { keys: M.pick(N, api.LESSONS, scorer()), i: 0, log: [] }); show(); }
  function intro() {
    const k = known(api), run = saved(), misses = M.keys(api.LESSONS).filter(x => { const c = cardOf(api, x); return c && c.due <= Date.now(); }).length;
    S.root.innerHTML = `<div class="pr-page mx">${api.back('#/practice', 'Practice')}<h1>Mixed practice</h1><p class="pr-lead">Ten questions from every lesson and lab, shuffled. Nobody tells you the topic, so you have to work out which idea applies, like in an interview.</p>
      <p>About ten minutes. ${k.done} of ${k.total} questions known right now${misses ? `, ${misses} to see again` : ''}.</p><div class="sq-acts">${run ? `<button class="btn primary big" data-a="resume">Continue at question ${run.i + 1}</button><button class="btn big" data-a="go">Start new</button>` : '<button class="btn primary big" data-a="go">Start</button>'}</div></div>`;
    $('[data-a="go"]').onclick = go; if (run) $('[data-a="resume"]').onclick = resume;
  }

  (window.DE_LABS = window.DE_LABS || []).push({
    id: 'mix', title: 'Mixed practice', icon: 'queue', group: 'test', blurb: 'Ten quick questions from every lesson and lab, shuffled, without naming the topic. What you miss comes back first.',
    progress: a => { const k = known(a); return { done: k.done, total: k.total, unit: 'known right now', due: 0 }; },
    due: () => [],   // a session picks its own questions, so single ones are not listed on the Review page
    has: sub => !sub,
    mount(root, a) { api = a; S = { root }; intro(); },
    unmount() { S = null; }
  });
})();
