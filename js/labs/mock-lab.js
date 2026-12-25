/* DataOrbit mock interview (#/practice/mock), in two ways.
   One question at a time (#/practice/mock/q-...): no clock, a hint on how to build the answer, then at once a checklist,
   a good answer and the follow-up. A whole interview (#/practice/mock/<id>): four timed questions in a row with no
   feedback until the end, the way a real one goes. You grade yourself: a spoken answer against its checklist, the SQL
   by running it.

   js/labs/mock-data.js holds the interviews; js/labs/sql-engine.js checks the query on the SQL lab's tables and its hidden ones.
   An interview in progress is saved, so a reload does not lose it. The clock never cuts you off and can be hidden.
   Registers itself in window.DE_LABS; js/app/app.js mounts it. */
(function () {
  'use strict';
  const ALL = window.DE_MOCKS, KINDS = window.DE_MOCK_KINDS, D = window.DE_SQL, byId = Object.fromEntries(ALL.map(x => [x.id, x]));
  // every single question: the ones made for this, and the ones of the interviews. Easy kinds first, then mixed
  const ONES = (() => {
    const own = window.DE_ASKS.map(q => ({ id: 'q-' + q.id, q })), from = ALL.flatMap(x => x.questions.map((q, i) => ({ id: `q-${x.id}-${i + 1}`, q })));
    const kinds = ['explain', 'compare', 'fix', 'sql', 'story', 'design'].map(k => own.concat(from).filter(o => o.q.kind === k)), out = [];
    while (kinds.some(k => k.length)) kinds.forEach(k => { if (k.length) out.push(k.shift()); });
    return out;
  })(), oneById = Object.fromEntries(ONES.map(o => [o.id, o]));
  // the order that keeps an answer clear, as in the lesson "How to answer so they understand you"
  const HOW = {
    explain: ['What it is, in one sentence', 'Why it exists: the pain it takes away', 'A small, real example', 'The price: when it is the wrong choice', 'Stop, and let them ask'],
    compare: ['What the choice depends on', 'When you pick the first one', 'When you pick the second one', 'What you would start with here, and why'],
    fix: ['Tell the people who use it', 'What you check first, and what it tells you', 'The likely cause', 'The fix, and how you know it worked', 'How you stop it from coming back'],
    story: ['What was going on', 'What your job was', 'What you did: I, not we', 'How it ended, with a number'],
    design: ['Ask who uses it, how fresh and how exact', 'Count: how much data, how many a second', 'Draw it from the source to the user', 'Go deep in one place', 'Say what breaks, and what happens then'],
    sql: ['Say what one row of the result is', 'Find the tables and how they connect', 'Build it in small steps, and run each one', 'Check a few rows by hand']
  };
  let S = null, api = null;
  const $ = s => S.root.querySelector(s), $$ = s => [...S.root.querySelectorAll(s)], esc = s => api.esc(s), rich = s => api.rich(s);
  const plain = t => t.replace(/`/g, ''), asked = () => api.store.get('askCards', {});
  const nextOne = not => { const k = asked(), o = ONES.filter(x => x.id !== not); return o.find(x => isDue(k[x.id])) || o.find(x => !k[x.id]) || o.slice().sort((a, b) => k[a.id].due - k[b.id].due)[0]; };
  const cards = () => api.store.get('mockCards', {}), last = () => api.store.get('mockLast', {}), isDue = k => k && k.due <= Date.now();
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, total = X => X.questions.reduce((a, q) => a + q.min, 0);
  const name = id => api.byId[id] ? api.T(api.byId[id].title) : id;
  const up = X => api.back('#/practice/mock', 'Mock interview', X ? { list: ALL, item: X, base: '#/practice/mock/' } : {});

  /* ---------------- SQL ---------------- */
  const cell = v => v === null ? 'NULL' : typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(4)) : String(v);
  const grid = (cols, rows, label) => `<div class="sq-scroll" tabindex="0" role="region" aria-label="${esc(label)}"><table class="sq-t mini"><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, 30).map(r => `<tr>${r.map(v => `<td class="${v === null ? 'nul' : ''}">${esc(cell(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length ? '' : '<p class="sq-more">No rows</p>'}`;
  function tryRun(sql, db) { try { return { res: window.DESql.run(sql, db) }; } catch (e) { if (!(e instanceof window.DESql.SqlError)) throw e; return { err: e.message }; } }
  function judge(q, sql) {
    const here = tryRun(sql, D.db); if (here.err) return { ok: false, why: here.err };
    if (!window.DESql.same(here.res, window.DESql.run(q.sol, D.db), q.ordered).ok) return { ok: false, why: 'The result is not what was asked.' };
    const h = D.hidden(), there = tryRun(sql, h), ok = !there.err && window.DESql.same(there.res, window.DESql.run(q.sol, h), q.ordered).ok;
    return { ok, why: ok ? '' : 'Right on these rows, but wrong on a second set of data.' };
  }

  /* ---------------- the interview ---------------- */
  const keep = () => api.store.set('mockRun', { id: S.x.id, i: S.i, answers: S.answers, used: S.used });
  function ask() {
    const q = S.x.questions[S.i], n = S.x.questions.length, sql = q.kind === 'sql';
    S.root.innerHTML = `<div class="pr-page mk"><div class="mk-bar"><button class="btn back-btn" data-a="leave">${api.icon('back', 16)}<span>Leave</span></button><p class="mk-n">Question ${S.i + 1} of ${n} · ${KINDS[q.kind]}</p><p class="mk-clock" role="timer" aria-label="Time left"></p><button class="btn" data-a="clock" aria-pressed="${S.hide}">Hide the clock</button></div>
      <div class="prog mk-prog"><i style="width:${S.i / n * 100}%"></i></div>
      <h1 class="mk-q" tabindex="-1">${rich(q.q)}</h1>
      <p class="mk-how">${sql ? 'Write the query. You can run it, but nobody tells you whether it is right.' : 'Answer out loud, as if someone is listening. Note the key words here, so you can grade yourself at the end.'}</p>
      <label class="sr-only" for="mkIn">${sql ? 'Your query' : 'Your notes'}</label><textarea id="mkIn" class="mk-in${sql ? ' code' : ''}" rows="${sql ? 10 : 7}"${sql ? ' spellcheck="false" autocapitalize="off" autocomplete="off"' : ''}></textarea>
      <div class="sq-acts">${sql ? '<button class="btn" data-a="run">Run</button>' : ''}<button class="btn primary" data-a="next">${S.i === n - 1 ? 'Finish' : 'Next question'}</button></div><p class="mk-up" role="status"></p>
      ${sql ? `<div class="mk-out" aria-live="polite"></div>${q.tables.map(t => `<p class="sq-cap">${esc(t)}. ${esc(D.db[t].about)}</p>${grid(D.db[t].cols.map(c => c[0]), D.db[t].rows, t)}`).join('')}` : ''}</div>`;
    const box = $('.mk-in'); box.value = S.answers[S.i] != null ? S.answers[S.i] : sql ? q.start : '';
    box.oninput = () => { S.answers[S.i] = box.value; keep(); };
    if (sql) {
      const run = () => { const r = tryRun(box.value, D.db); $('.mk-out').innerHTML = r.err ? `<p class="mk-err">${rich(r.err)}</p>` : `<p class="sq-cap">Your result</p>${grid(r.res.cols.map(c => c.name), r.res.rows, 'Your result')}`; };
      $('[data-a="run"]').onclick = run; box.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } };
    }
    $('[data-a="leave"]').onclick = () => { tick(); S.answers[S.i] = box.value; clearInterval(S.timer); keep(); const X = S.x; intro(X.id); window.scrollTo(0, 0); api.toast('Saved. Continue when you are ready'); };
    $('[data-a="clock"]').onclick = e => { S.hide = !S.hide; api.store.set('mockHide', S.hide); e.target.setAttribute('aria-pressed', S.hide); tick(); };
    $('[data-a="next"]').onclick = () => {
      tick(); S.answers[S.i] = box.value; clearInterval(S.timer);
      if (++S.i < n) { keep(); ask(); window.scrollTo(0, 0); } else { api.store.set('mockRun', null); grade(); }
    };
    S.seen = Date.now(); tick(); clearInterval(S.timer); S.timer = setInterval(tick, 500); $('.mk-q').focus({ preventScroll: true });
  }
  function tick() {
    const now = Date.now(), el = $('.mk-clock'); if (!el) return;
    S.used[S.i] = (S.used[S.i] || 0) + Math.min(5000, now - S.seen) / 1000; S.seen = now;   // a sleeping laptop does not count
    const left = S.x.questions[S.i].min * 60 - S.used[S.i], over = left < 0;
    el.textContent = S.hide ? '' : over ? `${clock(-left)} over` : clock(Math.ceil(left)); el.classList.toggle('over', over);
    const up = $('.mk-up'); if (over && !up.textContent) up.textContent = 'Time is up. Finish your sentence and move on.';
    if (Math.floor(S.used[S.i]) % 5 === 0) keep();
  }

  /* ---------------- grading ---------------- */
  function grade() {
    const X = S.x; S.sql = {}; S.ticks = X.questions.map(() => new Set());
    S.root.innerHTML = `<div class="pr-page mk">${up()}<h1 tabindex="-1">Now grade yourself</h1><p class="pr-lead">Tick only what you really said. A point you knew but did not say does not count in an interview either.</p>
      ${X.questions.map((q, i) => {
        const used = S.used[i] || 0, mine = (S.answers[i] || '').trim(), head = `<p class="mk-n">${i + 1}. ${KINDS[q.kind]} · ${clock(used)} of ${q.min}:00${used > q.min * 60 ? ' · <b>over time</b>' : ''}</p><h2>${rich(q.q)}</h2>`;
        if (q.kind === 'sql') {
          const r = S.sql[i] = judge(q, mine);
          return `<section class="mk-card" data-q="${i}">${head}<p class="mk-verdict ${r.ok ? 'ok' : 'no'}"><b>${r.ok ? 'Correct.' : 'Not correct.'}</b> ${r.ok ? 'It is right on a second set of data too.' : rich(r.why)}</p><div class="mk-two"><div><p class="sq-cap">Your query</p><pre tabindex="0"><code>${esc(mine || 'Nothing written')}</code></pre></div><div><p class="sq-cap">One solution</p><pre tabindex="0"><code>${esc(q.sol)}</code></pre></div></div><p><b>The usual mistake.</b> ${rich(q.trap.why)}</p></section>`;
        }
        return `<section class="mk-card" data-q="${i}">${head}<p class="sq-cap">Your notes</p><p class="mk-mine">${mine ? esc(mine) : 'Nothing written'}</p><fieldset><legend>Did you say this?</legend>${q.points.map((p, k) => `<label class="mk-tick"><input type="checkbox" data-k="${k}"><span>${esc(p[0])}</span></label>`).join('')}</fieldset>
          <details><summary>A good answer</summary><p>${esc(q.model)}</p></details><details><summary>The follow-up: ${esc(q.next.q)}</summary><p>${esc(q.next.a)}</p></details></section>`;
      }).join('')}
      <div class="sq-acts"><button class="btn primary big" data-a="save">See my result</button></div></div>`;
    $$('.mk-tick input').forEach(b => b.onchange = () => { const t = S.ticks[+b.closest('[data-q]').dataset.q]; if (b.checked) t.add(+b.dataset.k); else t.delete(+b.dataset.k); });
    $('[data-a="save"]').onclick = finish; $('h1').focus({ preventScroll: true }); window.scrollTo(0, 0);
  }
  function finish() {
    const X = S.x, parts = X.questions.map((q, i) => q.kind === 'sql' ? +S.sql[i].ok : S.ticks[i].size / q.points.length), pct = Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
    const missed = X.questions.flatMap((q, i) => q.kind === 'sql' ? S.sql[i].ok ? [] : [[q.trap.why, q.lesson]] : q.points.filter((p, k) => !S.ticks[i].has(k)));
    const all = cards(), L = last(), before = L[X.id], slow = X.questions.filter((q, i) => (S.used[i] || 0) > q.min * 60).length;
    all[X.id] = window.FSRS.review(all[X.id], pct >= 85 ? 4 : pct >= 65 ? 3 : pct >= 40 ? 2 : 1); api.store.set('mockCards', all);
    L[X.id] = { at: Date.now(), pct, missed }; api.store.set('mockLast', L);
    const w = api.whenText(all[X.id].due), by = new Map(); missed.forEach(([t, id]) => by.set(id, [...(by.get(id) || []), t]));
    const next = ALL.slice(ALL.indexOf(X) + 1).find(c => !all[c.id]) || ALL.find(c => !all[c.id]);
    S.root.innerHTML = `<div class="pr-page mk">${up()}<h1 tabindex="-1">${pct}% of the points</h1>
      <p class="pr-lead">${before ? `Last time it was ${before.pct}%. ` : ''}${slow ? `${slow} of ${parts.length} answers went over time. ` : 'Every answer was in time. '}Comes back ${w === 'later today' ? w : 'in ' + w}.</p>
      <ul class="mk-parts">${X.questions.map((q, i) => `<li><span>${KINDS[q.kind]}</span><span class="prog"><i style="width:${parts[i] * 100}%"></i></span><b>${q.kind === 'sql' ? S.sql[i].ok ? 'correct' : 'not correct' : `${S.ticks[i].size} of ${q.points.length}`}</b></li>`).join('')}</ul>
      ${by.size ? `<section class="mk-miss"><h2>Say these next time</h2>${[...by].map(([id, ts]) => `<div><ul>${ts.map(t => `<li>${rich(t)}</li>`).join('')}</ul><a href="#/lesson/${id}">Lesson: ${esc(name(id))}</a></div>`).join('')}</section>` : '<p>You said everything on the list.</p>'}
      <div class="sq-acts">${next ? `<a class="btn primary" href="#/practice/mock/${next.id}">Next: ${esc(next.title)}</a>` : ''}<button class="btn" data-a="again">Do this one again</button><a class="btn" href="#/practice/mock">All interviews</a></div></div>`;
    $('[data-a="again"]').onclick = () => { intro(X.id); window.scrollTo(0, 0); }; $('h1').focus({ preventScroll: true }); window.scrollTo(0, 0);
  }

  /* ---------------- one question at a time ---------------- */
  // three pages: answer it, check it, then the follow-up. The notes stay while you go through them
  function one(id) {
    const o = oneById[id], q = o.q, sql = q.kind === 'sql'; let notes = sql ? q.start : '', ticks = new Set();
    const page = (step, body) => {
      S.root.innerHTML = `<div class="pr-page mk mk-one">${up()}<p class="mk-n">${KINDS[q.kind]} · ${['1. Your turn', '2. Check it', '3. They ask more'][step]}</p><h1 class="mk-q" tabindex="-1">${rich(q.q)}</h1>${body}</div>`;
      $('h1').focus({ preventScroll: true }); window.scrollTo(0, 0);
      const s = $('[data-a="skip"]'); if (s) s.onclick = () => { const i = ONES.indexOf(o); location.hash = '#/practice/mock/' + ONES[(i + 1) % ONES.length].id; };
    };
    const rate = share => { const all = asked(); all[id] = window.FSRS.review(all[id], share >= 0.85 ? 4 : share >= 0.65 ? 3 : share >= 0.4 ? 2 : 1); api.store.set('askCards', all); return api.whenText(all[id].due); };
    const back = when => when === 'later today' ? when : 'in ' + when, onward = () => `<div class="sq-acts"><a class="btn primary big" href="#/practice/mock/${nextOne(id).id}">Next question</a><button class="btn big" data-a="again">Answer this one again</button></div>`;
    const lessons = ids => [...new Set(ids)].map(l => `<a href="#/lesson/${l}">Lesson: ${esc(name(l))}</a>`).join('');
    const again = () => { $('[data-a="again"]').onclick = () => { notes = sql ? q.start : ''; ticks = new Set(); answer(); }; };

    function answer() {
      page(0, `<p class="mk-how">${sql ? 'Say your plan out loud, then write the query.' : 'Answer out loud, in about a minute. No clock is running.'}</p>
        <details class="mk-hint"><summary>How to build this answer</summary><ol>${HOW[q.kind].map(h => `<li>${h}</li>`).join('')}</ol></details>
        <label class="sr-only" for="mkIn">${sql ? 'Your query' : 'Your notes'}</label><textarea id="mkIn" class="mk-in${sql ? ' code' : ''}" rows="${sql ? 9 : 4}" ${sql ? 'spellcheck="false" autocapitalize="off" autocomplete="off"' : 'placeholder="A few key words, if you like"'}></textarea>
        <div class="sq-acts">${sql ? '<button class="btn" data-a="run">Run</button><button class="btn primary" data-a="check">Check my query</button><button class="btn" data-a="show">Show a solution</button>' : '<button class="btn primary big" data-a="said">I have answered it</button>'}<button class="btn" data-a="skip">Another question</button></div>
        ${sql ? `<div class="mk-out" aria-live="polite"></div>${q.tables.map(t => `<p class="sq-cap">${esc(t)}. ${esc(D.db[t].about)}</p>${grid(D.db[t].cols.map(c => c[0]), D.db[t].rows, t)}`).join('')}` : ''}`);
      const box = $('.mk-in'); box.value = notes; box.oninput = () => { notes = box.value; };
      if (!sql) { $('[data-a="said"]').onclick = check; return; }
      const run = () => { const r = tryRun(box.value, D.db); $('.mk-out').innerHTML = r.err ? `<p class="mk-err">${rich(r.err)}</p>` : `<p class="sq-cap">Your result</p>${grid(r.res.cols.map(c => c.name), r.res.rows, 'Your result')}`; };
      $('[data-a="run"]').onclick = run; box.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } };
      let tries = 0;
      $('[data-a="check"]').onclick = () => { const r = judge(q, notes); if (r.ok) solved(tries ? 0.7 : 1); else { tries++; run(); $('.mk-out').insertAdjacentHTML('afterbegin', `<p class="mk-verdict no"><b>Not yet.</b> ${rich(r.why)}</p>`); } };
      $('[data-a="show"]').onclick = () => solved(0);
    }
    function solved(share) {
      const when = rate(share);
      page(1, `<p class="mk-verdict ${share ? 'ok' : 'no'}"><b>${share ? 'Correct.' : 'One solution.'}</b> ${share ? 'It is right on a second set of data too.' : 'Read it, then write it again without looking.'}</p>
        <div class="mk-two">${share ? `<div><p class="sq-cap">Your query</p><pre tabindex="0"><code>${esc(notes)}</code></pre></div>` : ''}<div><p class="sq-cap">One solution</p><pre tabindex="0"><code>${esc(q.sol)}</code></pre></div></div>
        <p><b>The usual mistake.</b> ${rich(q.trap.why)}</p><p class="mk-links">${lessons([q.lesson])}</p>${onward()}<p class="mk-n">Comes back ${back(when)}.</p>`);
      again();
    }
    function check() {
      page(1, `${notes.trim() ? `<p class="mk-mine">${esc(notes.trim())}</p>` : ''}<fieldset class="mk-list"><legend>What did you really say?</legend>${q.points.map((p, k) => `<label class="mk-tick"><input type="checkbox" data-k="${k}"><span>${esc(p[0])}</span></label>`).join('')}</fieldset>
        <div class="mk-good" hidden><h2>A good answer</h2><p>${esc(q.model)}</p></div>
        <div class="sq-acts"><button class="btn primary big" data-a="good">Show me a good answer</button></div>`);
      $$('.mk-tick input').forEach(b => { b.onchange = () => { if (b.checked) ticks.add(+b.dataset.k); else ticks.delete(+b.dataset.k); }; });
      $('[data-a="good"]').onclick = e => { $('.mk-good').hidden = false; e.target.textContent = 'Go on'; e.target.onclick = follow; $('.mk-good').scrollIntoView({ block: 'nearest', behavior: 'auto' }); };
    }
    function follow() {
      const n = q.points.length, missed = q.points.filter((p, k) => !ticks.has(k)), when = rate(ticks.size / n);
      page(2, `<p class="mk-how">Your answer made them curious. Answer this one out loud too:</p><p class="mk-next">${esc(q.next.q)}</p>
        <div class="sq-acts"><button class="btn primary" data-a="reply">Show the answer</button></div>
        <div class="mk-end" hidden><p class="mk-mine">${esc(q.next.a)}</p>
          <h2>${missed.length ? `You said ${ticks.size} of ${n} points` : 'You said every point'}</h2>${missed.length ? `<p>Say these next time:</p><ul>${missed.map(p => `<li>${esc(p[0])}</li>`).join('')}</ul>` : ''}
          <p class="mk-links">${lessons((missed.length ? missed : q.points.slice(0, 1)).map(p => p[1]))}</p>${onward()}<p class="mk-n">Comes back ${back(when)}.</p></div>`);
      $('[data-a="reply"]').onclick = e => { e.target.closest('.sq-acts').remove(); const d = $('.mk-end'); d.hidden = false; const h = d.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
      again();
    }
    answer();
  }

  /* ---------------- pages ---------------- */
  function start(X, saved) { Object.assign(S, { x: X, i: saved ? saved.i : 0, answers: saved ? saved.answers : [], used: saved ? saved.used : [], hide: api.store.get('mockHide', false) }); ask(); }
  function intro(id) {
    const X = byId[id], was = last()[id], saved = api.store.get('mockRun', null), open = saved && saved.id === id;
    S.root.innerHTML = `<div class="pr-page mk">${up(X)}<h1>${esc(X.title)}</h1><p class="pr-lead">${esc(X.about)}. Four questions, about ${total(X)} minutes.</p>
      <ol class="mk-plan">${X.questions.map(q => `<li><b>${KINDS[q.kind]}</b><span>${q.min} minutes</span></li>`).join('')}</ol>
      <p>Speak your answers out loud. You see no feedback until the end. Then you get a checklist and a good answer for each question.</p>
      ${was ? `<div class="mk-was"><p><b>Last time: ${was.pct}%.</b>${was.missed.length ? ' You left out:' : ''}</p>${was.missed.length ? `<ul>${was.missed.slice(0, 4).map(m => `<li>${rich(m[0])}</li>`).join('')}</ul>` : ''}</div>` : ''}
      <div class="sq-acts">${open ? `<button class="btn primary big" data-a="resume">Continue at question ${saved.i + 1}</button><button class="btn big" data-a="start">Start again</button>` : '<button class="btn primary big" data-a="start">Start the interview</button>'}</div></div>`;
    $('[data-a="start"]').onclick = () => start(X); if (open) $('[data-a="resume"]').onclick = () => start(X, saved);
  }
  function list() {
    const k = cards(), L = last(), n = ALL.filter(c => k[c.id]).length, due = ALL.filter(c => isDue(k[c.id])), next = due[0] || ALL.find(c => !k[c.id]), a = asked(), o = nextOne(), m = ONES.filter(x => a[x.id]).length;
    const tick = (on, s) => `class="${s}"><span class="tick" aria-hidden="true">${on ? api.icon('check', 14) : ''}</span>`;
    S.root.innerHTML = `<div class="pr-page">${api.back('#/practice', 'Practice')}<h1>Mock interview</h1><p class="pr-lead">Answer one question out loud. Then see what a good answer has, and what they ask next.</p>
      <section class="pr-next mk-now"><p class="mk-n">${isDue(a[o.id]) ? 'Time to answer it again' : m ? `${m} of ${ONES.length} questions answered` : 'Your first question'} · ${KINDS[o.q.kind]}</p><h2>${rich(o.q.q)}</h2><div class="pr-go"><a class="btn primary big" href="#/practice/mock/${o.id}">Answer it</a></div></section>
      ${m ? '' : `<p class="mk-links"><a href="#/lesson/interview-answers">New to this? Start with the lesson: ${esc(name('interview-answers'))}</a></p>`}
      <details class="pr-all mk-all"><summary>Choose a question</summary>${['explain', 'compare', 'fix', 'sql', 'design', 'story'].map(kind => `<h3>${KINDS[kind]}</h3><ul class="mk-qs">${ONES.filter(x => x.q.kind === kind).map(x => `<li><a href="#/practice/mock/${x.id}" ${tick(a[x.id], isDue(a[x.id]) ? 'due' : a[x.id] ? 'done' : '')}<span>${esc(plain(x.q.q))}</span></a></li>`).join('')}</ul>`).join('')}</details>
      <section class="pr-track"><h2>A whole interview</h2><p>When single questions feel easy: four in a row, with a clock and no help until the end. About 16 minutes. ${n} of ${ALL.length} done${due.length ? `, ${due.length} due again` : ''}.</p>
      ${next ? `<div class="sq-acts"><a class="btn" href="#/practice/mock/${next.id}">${due.length ? 'Review' : n ? 'Continue' : 'Start'}: ${esc(next.title)}</a></div>` : ''}
      <ul>${ALL.map(c => { const s = isDue(k[c.id]) ? 'due' : k[c.id] ? 'done' : ''; return `<li><a href="#/practice/mock/${c.id}" ${tick(k[c.id], s)}<span>${esc(c.title)}</span><small>${L[c.id] ? `${L[c.id].pct}%${s === 'due' ? ', due again' : ''}` : ''}</small></a></li>`; }).join('')}</ul></section></div>`;
  }

  (window.DE_LABS = window.DE_LABS || []).push({
    id: 'mock', title: 'Mock interview', icon: 'clock', group: 'test', blurb: 'Answer one question out loud, then see a checklist, a good answer and the follow-up. Or do a whole interview with a clock.',
    progress: a => { const k = a.store.get('askCards', {}), w = a.store.get('mockCards', {}); return { done: ONES.filter(o => k[o.id]).length, total: ONES.length, unit: 'answered', due: ONES.filter(o => isDue(k[o.id])).length + ALL.filter(c => isDue(w[c.id])).length }; },
    due: a => { const k = a.store.get('mockCards', {}), o = a.store.get('askCards', {}); return ALL.filter(c => isDue(k[c.id])).map(c => ({ id: c.id, title: c.title })).concat(ONES.filter(x => isDue(o[x.id])).map(x => ({ id: x.id, title: plain(x.q.q) }))); },
    has: sub => !sub || !!byId[sub] || !!oneById[sub],
    mount(root, a, sub) { api = a; S = { root, timer: 0 }; if (oneById[sub]) one(sub); else if (sub) intro(sub); else list(); },
    unmount() { if (!S) return; clearInterval(S.timer); S = null; }
  });
})();
