/* DataOrbit SQL lab (#/practice/sql): write a query, then watch your own rows move through every clause.
   js/labs/sql-engine.js runs the query and records each stage; js/labs/sql-data.js holds the tables and the challenges.

   Why it works this way (docs/research/interactive-learning/report.md):
   - you try before you are told: hints go from a nudge to almost the answer, and the solution comes last
   - "Ask me first" makes you predict how many rows come out before the step plays
   - a solved challenge comes back later on the same schedule as the quiz cards (js/app/fsrs.js)

   Registers itself in window.DE_LABS; js/app/app.js shows the Practice page and mounts the lab. */
(function () {
  'use strict';
  const D = window.DE_SQL, Q = window.DESql;
  const byId = Object.fromEntries(D.challenges.map(c => [c.id, c]));
  const CALM = () => window.DEMotion.calm();
  const MAX_SHOWN = 40;
  const FREE = { id: 'free', title: 'Free play', start: "SELECT r.name, COUNT(*) AS orders, SUM(o.amount) AS revenue\nFROM orders o\nJOIN restaurants r ON r.id = o.restaurant_id\nWHERE o.status = 'delivered'\nGROUP BY r.name\nHAVING COUNT(*) > 1\nORDER BY revenue DESC" };
  let S = null, api = null;
  const esc = s => api.esc(s), $ = s => S.root.querySelector(s);
  const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ---------------- what each step did, in words ---------------- */
  function describe(s) {
    const i = s.inCount, o = s.outCount;
    switch (s.kind) {
      case 'from': return `Start with every row of <b>${esc(s.table)}</b>: ${count(o, 'row')}.`;
      case 'join': {
        const bits = [];
        if (s.type === 'cross') return `Every row on the left meets every row of <b>${esc(s.table)}</b>: ${i} × ${s.rightRows.length} = ${count(o, 'row')}.`;
        bits.push(`Each row looks for its matches in <b>${esc(s.table)}</b>. ${count(i, 'row')} became ${o}.`);
        if (s.most > 1) bits.push(`Some rows matched ${s.most} times, so they <b>repeat</b>. Any sum over them now counts them more than once.`);
        if (s.unmatched) bits.push(s.type === 'left' || s.type === 'full' ? `${count(s.unmatched, 'row')} found no match and stay, with NULLs.` : `${count(s.unmatched, 'row')} found no match and ${s.unmatched === 1 ? 'is' : 'are'} gone.`);
        if (s.rightUnmatched && (s.type === 'right' || s.type === 'full')) bits.push(`${count(s.rightUnmatched, 'row')} of ${esc(s.table)} had no match either and stay, with NULLs.`);
        return bits.join(' ');
      }
      case 'where': return `WHERE tests one row at a time: ${i} go in, ${o} pass.${s.unknown ? ` <b>${s.unknown} ${s.unknown === 1 ? 'is' : 'are'} unknown</b>, because comparing with NULL is neither true nor false. Unknown does not pass.` : ''}`;
      case 'group': return s.keyCount ? `Rows with the same key fall into the same group. ${count(i, 'row')} became ${count(o, 'group')}, and from here on there is <b>one row per group</b>.` : `No GROUP BY, so all ${count(i, 'row')} are one group and you get one row.`;
      case 'having': return `HAVING tests whole groups, after they are added up: ${i} go in, ${o} pass.`;
      case 'window': return `A new column, and <b>no row disappears</b>. ${s.partText.length ? `Each colour is one partition (${esc(s.partText.join(', '))}) and is worked out on its own.` : 'The window covers all rows.'}${s.orderText.length ? ` Inside it, rows go in order of ${esc(s.orderText.join(', '))}.` : ''}`;
      case 'select': return `SELECT picks and names the columns. The aliases exist from this point on, not before. Still ${count(o, 'row')}.`;
      case 'distinct': return `DISTINCT removes rows that are equal in every column: ${i} go in, ${o} stay.`;
      case 'order': return 'ORDER BY sorts the finished rows. It runs after SELECT, so it can use the aliases.';
      case 'limit': return `${esc(s.sql)} keeps ${o} of ${count(i, 'row')}.`;
      case 'set': return `${esc(s.title)} puts the two results together: ${i} rows in, ${o} out.${s.title === 'UNION' ? ' UNION also removes duplicates; UNION ALL keeps them and is cheaper.' : ''}`;
      default: return `The result: ${count(o, 'row')}.`;
    }
  }
  const ASK = { join: 'rows come out of this join', where: 'rows pass', group: 'groups will there be', having: 'groups pass', distinct: 'rows stay' };
  function choices(s) {   // the right number between believable wrong ones, always in the same order
    const set = new Set([s.outCount]);
    [s.inCount, s.outCount + 1, Math.max(0, s.outCount - 1), s.outCount + 2, s.kind === 'join' ? s.inCount * s.rightRows.length : 1].forEach(n => { if (set.size < 4 && n >= 0) set.add(n); });
    return [...set].sort((a, b) => a - b);
  }

  /* ---------------- tables ---------------- */
  const val = (v, t) => v === null ? '<i class="nul">NULL</i>' : typeof v === 'boolean' ? String(v) : typeof v === 'number' ? esc(Number.isInteger(v) ? v : +v.toFixed(4)) : esc(v);
  const G = 6;   // group colours, repeated after that
  function table(cols, rows, o) {
    o = o || {};
    const shown = rows.slice(0, MAX_SHOWN), multi = new Set(cols.map(c => c.src).filter(Boolean)).size > 1;
    return `<div class="sq-scroll" tabindex="0" role="region" aria-label="${esc(o.label || 'Rows')}"><table class="sq-t ${o.cls || ''}"><thead><tr>${cols.map((c, i) => `<th scope="col" class="${[c.type === 'int' || c.type === 'num' ? 'n' : '', c.win || c.agg ? 'new' : '', c.key ? 'key' : '', (o.hot || []).includes(i) ? 'hot' : ''].join(' ')}">${multi && c.src ? `<small>${esc(c.src)}.</small>` : ''}${esc(c.name)}</th>`).join('')}${o.verdict ? `<th scope="col" class="v">${o.verdict}</th>` : ''}</tr></thead>
      <tbody>${shown.map(r => `<tr data-id="${esc((o.pre || '') + r.id)}" class="${[r.keep === false ? 'drop' : '', r.g != null ? 'g g' + r.g % G : '', r.mark ? 'm-' + r.mark : ''].join(' ')}"${r.left !== undefined ? ` data-l="${esc(r.left)}" data-r="${esc(r.right)}"` : ''}>${r.cells.map((v, i) => `<td class="${[cols[i] && /int|num/.test(cols[i].type) ? 'n' : '', cols[i] && (cols[i].win || cols[i].agg) ? 'new' : '', cols[i] && cols[i].key ? 'key' : '', (o.hot || []).includes(i) ? 'hot' : ''].join(' ')}">${val(v)}</td>`).join('')}${o.verdict ? `<td class="v">${o.verdictOf(r)}</td>` : ''}</tr>`).join('')}</tbody></table></div>
      ${rows.length > MAX_SHOWN ? `<p class="sq-more">and ${rows.length - MAX_SHOWN} more</p>` : ''}${rows.length ? '' : '<p class="sq-more">No rows</p>'}`;
  }
  // Leave out source columns the query never touches, so the ones that matter fit on screen.
  function slim(cols, rows, o) {
    const keep = cols.map((c, i) => i).filter(i => cols[i].used !== false), gone = cols.length - keep.length;
    if (!gone || keep.length < 2) return table(cols, rows, o);
    const at = new Map(keep.map((i, k) => [i, k]));
    return table(keep.map(i => cols[i]), rows.map(r => Object.assign({}, r, { cells: keep.map(i => r.cells[i]) })), Object.assign({}, o, { hot: ((o && o.hot) || []).map(i => at.get(i)) })) + (o && o.quiet ? '' : `<p class="sq-more">${count(gone, 'unused column')} hidden</p>`);
  }
  const pill = r => r.verdict === null ? '<span class="pill un">unknown</span>' : r.verdict ? '<span class="pill ok">passes</span>' : '<span class="pill no">no</span>';

  function stageHtml(s) {
    if (s.kind === 'join') {
      const L = s.cols.slice(0, s.split), R = s.cols.slice(s.split), eq = s.eq || [];
      return `<div class="sq-pair"><div><p class="sq-cap">So far</p>${slim(L, s.leftRows, { quiet: true, pre: 'L', hot: [eq[0]], label: 'Rows so far', cls: 'mini' })}</div><div><p class="sq-cap">${esc(s.table)}</p>${slim(R, s.rightRows, { quiet: true, pre: 'R', hot: [eq[1] - s.split], label: s.table, cls: 'mini' })}</div></div>
        <p class="sq-cap">Joined</p>${slim(s.cols, s.rows, { hot: eq, label: 'Joined rows' })}`;
    }
    if (s.kind === 'group') {
      const rows = s.before.rows.slice().sort((a, b) => a.g - b.g);
      return `<div class="sq-pair wide"><div><p class="sq-cap">Rows, coloured by group</p>${slim(s.before.cols, rows, { label: 'Rows before grouping', cls: 'mini' })}</div><div><p class="sq-cap">One row per group</p>${table(s.cols, s.rows.map((r, i) => Object.assign({}, r, { g: i })), { pre: 'G', label: 'Groups' })}</div></div>`;
    }
    if (s.kind === 'where' || s.kind === 'having') return slim(s.cols, s.rows, { verdict: s.kind.toUpperCase(), verdictOf: pill, label: s.title });
    if (s.kind === 'distinct' || s.kind === 'limit') return table(s.cols, s.rows, { verdict: 'keep', verdictOf: r => r.keep ? '<span class="pill ok">stays</span>' : '<span class="pill no">no</span>', label: s.title });
    return slim(s.cols, s.rows, { hot: s.keys, label: s.title });
  }

  /* ---------------- the step player ---------------- */
  function rects(box) { const m = new Map(); box.querySelectorAll('tr[data-id]').forEach(r => m.set(r.dataset.id, r.getBoundingClientRect())); return m; }
  function animate(box, before, s) {
    if (CALM() || !box.animate) return;
    let fresh = 0;
    box.querySelectorAll('tr[data-id]').forEach(r => {
      const was = before.get(r.dataset.id), now = r.getBoundingClientRect();
      if (was && s.kind !== 'join' && s.kind !== 'group') { if (Math.abs(was.top - now.top) > 1) r.animate([{ transform: `translateY(${was.top - now.top}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,.8,.3,1)' }); return; }
      const side = /^[LR]/.test(r.dataset.id);
      r.animate([{ opacity: 0, transform: side ? 'none' : 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: side ? 0 : 120 + Math.min(fresh++, 24) * (s.kind === 'join' ? 90 : 45), easing: 'ease-out', fill: 'backwards' });
    });
    box.querySelectorAll('tr.drop').forEach((r, i) => r.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0.45 }], { duration: 900, delay: i * 30, fill: 'backwards' }));
    box.querySelectorAll('td.new').forEach((c, i) => { if (s.kind === 'window') c.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 200 + Math.min(i, 30) * 70, fill: 'backwards' }); });
    if (s.kind === 'join') box.querySelectorAll('tr[data-l]').forEach((r, i) => {   // the two source rows light up as their joined row lands
      if (i > 24) return;
      [['L', r.dataset.l], ['R', r.dataset.r]].forEach(([p, id]) => { const el = box.querySelector(`tr[data-id="${CSS.escape(p + id)}"]`); if (el) el.animate([{ background: 'transparent' }, { background: 'color-mix(in srgb, var(--accent) 35%, transparent)' }, { background: 'transparent' }], { duration: 420, delay: 120 + i * 90 }); });
    });
  }
  function showStep(i, quiet) {
    const R = S.run; if (!R) return;
    i = Math.max(0, Math.min(R.steps.length - 1, i));
    const s = R.steps[i], box = $('.sq-view'), before = rects(box);
    clearTimeout(S.timer); R.i = i;
    S.root.querySelectorAll('.sq-chip').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    const on = S.root.querySelector('.sq-chip.on'), strip = $('.sq-chips'); if (on) strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2, behavior: CALM() ? 'auto' : 'smooth' });
    $('[data-a="prev"]').disabled = i === 0; $('[data-a="next"]').disabled = i === R.steps.length - 1;
    const head = `<p class="sq-sql">${s.label ? `<small>inside ${esc(s.label)}</small> ` : ''}<code>${esc(s.sql.replace(/\s+/g, ' ').slice(0, 200))}</code></p>`;
    if (S.ask && ASK[s.kind] && !R.asked.has(i) && s.inCount > 1) {   // predict first, then see
      box.innerHTML = `${head}<div class="sq-ask"><p id="sqAsk"><b>${s.inCount}</b> ${s.kind === 'having' ? 'groups' : 'rows'} go in. How many ${ASK[s.kind]}?</p><div role="group" aria-labelledby="sqAsk">${choices(s).map(n => `<button class="btn" data-n="${n}">${n}</button>`).join('')}</div></div>`;
      box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { R.asked.set(i, +b.dataset.n); showStep(i); const n = $('[data-a="next"]'); (n.disabled ? $('[data-a="prev"]') : n).focus({ preventScroll: true }); });
      return;
    }
    const g = R.asked.get(i);
    box.innerHTML = `${head}${g != null ? `<p class="sq-guess ${g === s.outCount ? 'ok' : 'no'}">${g === s.outCount ? `Yes, ${g}.` : `You said ${g}. It is ${s.outCount}: see why below.`}</p>` : ''}<p class="sq-say">${describe(s)}</p>${stageHtml(s)}`;
    if (!quiet) animate(box, before, s);
    wireHover(box);
    if (R.playing) { if (i < R.steps.length - 1) S.timer = setTimeout(() => showStep(i + 1), 1900 + Math.min(s.rows.length, 14) * 110); else play(false); }
  }
  function wireHover(box) {   // point at a joined row to see the two rows it came from
    box.querySelectorAll('tr[data-l]').forEach(r => {
      const set = on => [['L', r.dataset.l], ['R', r.dataset.r]].forEach(([p, id]) => { const el = box.querySelector(`tr[data-id="${CSS.escape(p + id)}"]`); if (el) el.classList.toggle('lit', on); });
      r.onmouseenter = () => set(true); r.onmouseleave = () => set(false);
    });
  }
  function play(on) {
    const R = S.run; if (!R) return; R.playing = on;
    const b = $('[data-a="play"]'); b.textContent = on ? 'Pause' : 'Play every step'; b.setAttribute('aria-pressed', on);
    if (on) showStep(R.i >= R.steps.length - 1 ? 0 : R.i + 1); else clearTimeout(S.timer);
  }
  function steps(res) {
    const last = { kind: 'result', title: 'Result', sql: 'The result', cols: res.cols, rows: res.rows.map((r, i) => ({ id: 'z' + i, cells: r })), inCount: res.rows.length, outCount: res.rows.length };
    return [...res.stages, last];
  }
  function showRun(res, at) {
    S.run = { res, steps: steps(res), i: 0, asked: new Map(), playing: false };
    const st = S.run.steps;
    $('.sq-right').innerHTML = `<h2 class="sr-only">What your query did</h2>
      <div class="sq-chips" role="group" aria-label="Steps, in the order the database runs them">${st.map((s, i) => `<button class="sq-chip" data-i="${i}"><b>${i + 1}</b>${esc(s.title)}${s.label ? `<small>${esc(s.label)}</small>` : ''}</button>`).join('<span aria-hidden="true">›</span>')}</div>
      <div class="sq-play"><button class="btn" data-a="prev" aria-label="Previous step">←</button><button class="btn primary" data-a="play" aria-pressed="false">Play every step</button><button class="btn" data-a="next" aria-label="Next step">→</button>
        <label class="sq-toggle"><input type="checkbox" ${S.ask ? 'checked' : ''}> Ask me first</label></div>
      <div class="sq-view" aria-live="polite"></div>`;
    S.root.querySelectorAll('.sq-chip').forEach(b => b.onclick = () => { if (S.run.playing) play(false); showStep(+b.dataset.i); });
    $('[data-a="prev"]').onclick = () => { if (S.run.playing) play(false); showStep(S.run.i - 1); };
    $('[data-a="next"]').onclick = () => { if (S.run.playing) play(false); showStep(S.run.i + 1); };
    $('[data-a="play"]').onclick = () => play(!S.run.playing);
    $('.sq-toggle input').onchange = e => { S.ask = e.target.checked; api.store.set('sqlAsk', S.ask); showStep(S.run.i); };
    showStep(at == null ? st.length - 1 : at, true);
  }

  /* ---------------- editor ---------------- */
  function paint(err) {
    const src = $('.sq-in').value; let html = '', at = 0;
    const errAt = err && err.at != null && err.at < src.length ? err.at : -1;
    const re = /--.*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'?|"[^"]*"?|\b\d+(?:\.\d+)?\b|[A-Za-z_]\w*|\s+|[\s\S]/g; let m;
    while ((m = re.exec(src))) {
      const t = m[0], low = t.toLowerCase();
      const c = /^(--|\/\*)/.test(t) ? 'c' : t[0] === "'" ? 's' : /^\d/.test(t) ? 'n' : Q.KEYWORDS.has(low) ? 'k' : Q.FUNCTIONS.includes(low) && src[re.lastIndex] === '(' ? 'f' : '';
      const bad = errAt >= m.index && errAt < m.index + t.length;
      html += c || bad ? `<span class="${c}${bad ? ' bad' : ''}">${esc(t)}</span>` : esc(t); at = re.lastIndex;
    }
    $('.sq-hl').innerHTML = html + '\n';
    const ta = $('.sq-in'); ta.style.height = 'auto'; ta.style.height = Math.max(150, ta.scrollHeight + 2) + 'px';
  }
  function say(kind, html) { const v = $('.sq-verdict'); v.className = 'sq-verdict ' + kind; v.innerHTML = html; v.hidden = !html; }
  const notesHtml = res => res.notes.map(n => `<p class="sq-note"><b>Watch out.</b> ${api.rich(n.msg)}</p>`).join('');
  function errorHtml(e) {
    const line = e.at != null ? $('.sq-in').value.slice(0, e.at).split('\n').length : null;
    return `<p><b>${line && $('.sq-in').value.includes('\n') ? `Line ${line}: ` : ''}</b>${api.rich(e.message)}</p>${e.tip ? `<p class="sq-tip">${api.rich(e.tip)}</p>` : ''}`;
  }
  function runQuery() {
    const sql = $('.sq-in').value; let res;
    const C = S.c, drafts = api.store.get('sqlDrafts', {}); drafts[C.id] = sql; api.store.set('sqlDrafts', drafts);
    try { res = Q.run(sql, D.db); } catch (e) {
      if (!(e instanceof Q.SqlError)) throw e;
      paint(e); say('err', errorHtml(e)); return;
    }
    $('.sq-lab').classList.remove('solo');   // the data and the result share the screen from the first run on
    paint(); showRun(res);
    if (C.id === 'free') { say(res.notes.length ? 'warn' : '', notesHtml(res)); return; }
    S.tries++;
    const want = Q.run(C.sol, D.db), r = Q.same(res, want, C.ordered);
    if (!r.ok) { say('no', `<p><b>Not yet.</b> ${whyNot(r, res, want)}</p>${notesHtml(res)}${diffHtml(res, want, r)}`); return; }
    const h = D.hidden(); let mine, theirs, r2;
    try { mine = Q.run(sql, h); theirs = Q.run(C.sol, h); r2 = Q.same(mine, theirs, C.ordered); } catch (e) { r2 = { ok: false, err: e }; }
    if (!r2.ok) {
      say('no', `<p><b>Right on these rows, wrong on others.</b> I ran your query on a second set of data, and ${r2.err ? `it failed: ${esc(r2.err.message)}` : 'the answer was different'}. Something in it only works by luck: a tie, a NULL or a typed-in value.</p>${notesHtml(res)}${r2.err ? '' : diffHtml(mine, theirs, r2)}`); return;
    }
    solved(res);
  }
  function whyNot(r, res, want) {
    if (r.why === 'cols') return `Your result has ${count(r.got, 'column')}, the question asks for ${r.want}: ${want.cols.map(c => `<code>${esc(c.name)}</code>`).join(', ')}.`;
    if (r.why === 'rows') return `You returned ${count(r.got, 'row')}, the answer has ${r.want}. Step through the query to find where ${r.got > r.want ? 'the extra ones come from' : 'the others disappear'}.`;
    if (r.why === 'order') return 'The rows are right, but the order is not.';
    return 'The number of rows is right, but some values differ.';
  }
  function diffHtml(a, b, r) {
    if (r.why === 'cols' || r.why === 'order') return '';
    const key = row => JSON.stringify(row.map(v => typeof v === 'number' ? +v.toFixed(4) : v)), left = new Map();
    b.rows.forEach(x => left.set(key(x), (left.get(key(x)) || 0) + 1));
    const extra = a.rows.filter(x => { const k = key(x), n = left.get(k) || 0; if (n) left.set(k, n - 1); return !n; });
    const missing = b.rows.filter(x => { const k = key(x), n = left.get(k) || 0; if (n) left.set(k, n - 1); return n; });
    const rows = [...extra.slice(0, 6).map((x, i) => ({ id: 'e' + i, cells: x, mark: 'extra' })), ...missing.slice(0, 6).map((x, i) => ({ id: 'm' + i, cells: x, mark: 'missing' }))];
    return `<details class="sq-diff"><summary>Compare with the expected result</summary>${table(b.cols, rows, { label: 'Differences', cls: 'mini', verdict: 'where', verdictOf: x => x.mark === 'extra' ? '<span class="pill no">only yours</span>' : '<span class="pill ok">expected</span>' })}</details>`;
  }

  /* ---------------- challenges ---------------- */
  const cards = () => api.store.get('sqlCards', {});
  const isDue = k => k && k.due <= Date.now();
  function solved(res) {
    const C = S.c, all = cards(), was = all[C.id];
    if (!S.graded) {   // the first solve of this visit sets when it comes back: less help means a longer wait
      S.graded = true;
      all[C.id] = window.FSRS.review(was, S.sawSolution ? 1 : S.hints ? 2 : S.tries <= 2 ? 4 : 3); api.store.set('sqlCards', all);
    }
    const i = D.challenges.indexOf(C), next = D.challenges.slice(i + 1).find(c => !all[c.id]) || D.challenges.find(c => !all[c.id]);
    say('ok', `<p><b>Correct.</b> It is right on a second set of data too. ${(w => w === 'later today' ? 'Comes back later today' : `Comes back in ${w}`)(api.whenText(all[C.id].due))}.</p>${notesHtml(res)}
      <div class="sq-after"><p><b>Say it in an interview.</b> ${api.rich(C.say)}</p>
        <p><b>The usual mistake.</b> ${api.rich(C.trap.why)}</p>
        <div class="sq-acts">${next ? `<a class="btn primary" href="#/practice/sql/${next.id}">Next: ${esc(next.title)}</a>` : '<a class="btn primary" href="#/practice/sql">All challenges</a>'}<button class="btn" data-a="trap">Watch the mistake run</button>
        <a class="btn" href="#/lesson/${C.lesson}">The lesson behind it</a></div></div>`);
    $('[data-a="trap"]').onclick = () => {
      let sql = C.trap.sql; showRun(Q.run(sql, D.db), 0);
      $('.sq-right').insertAdjacentHTML('afterbegin', `<div class="sq-trap"><p><b>The mistake, step by step.</b> ${api.rich(C.trap.why)}</p><pre><code>${esc(sql)}</code></pre></div>`);
      play(true); $('.sq-right').scrollIntoView({ block: 'nearest', behavior: CALM() ? 'auto' : 'smooth' });
    };
    api.toast('Correct', 'ok');
  }
  function hint() {
    const C = S.c, box = $('.sq-hints');
    if (S.hints < C.hints.length) {
      S.hints++; box.insertAdjacentHTML('beforeend', `<li>${api.rich(C.hints[S.hints - 1])}</li>`);
      $('[data-a="hint"]').textContent = S.hints < C.hints.length ? `Hint ${S.hints + 1} of ${C.hints.length}` : 'Show the solution'; return;
    }
    S.sawSolution = true; $('[data-a="hint"]').hidden = true;
    box.insertAdjacentHTML('afterend', `<div class="sq-sol"><p><b>One solution.</b> Read it, then write it yourself from memory. That is the part that sticks.</p><pre><code>${esc(C.sol)}</code></pre></div>`);
  }
  const schema = () => `<details class="sq-schema"${S.c.id === 'free' ? ' open' : ''}><summary>Tables</summary>${Object.entries(D.db).map(([n, t]) => `<details data-t="${n}"><summary><code>${n}</code> <span>${esc(t.about)}</span></summary><div></div></details>`).join('')}</details>`;

  function lab(id) {
    const C = S.c = id === 'free' ? FREE : byId[id], free = id === 'free', draft = api.store.get('sqlDrafts', {})[id];
    Object.assign(S, { hints: 0, tries: 0, sawSolution: false, graded: false, run: null, ask: api.store.get('sqlAsk', false) });
    const n = D.challenges.indexOf(C) + 1, due = !free && isDue(cards()[id]), text = due || draft == null ? C.start : draft;   // a challenge that came back starts fresh
    S.root.innerHTML = `<div class="sq-lab${free ? '' : ' solo'}"><div class="sq-left">
        ${api.back('#/practice/sql', 'SQL lab', free ? {} : { list: D.challenges, item: C, base: '#/practice/sql/', lesson: C.lesson })}
        <h1>${esc(C.title)}</h1>
        ${free ? '<p class="sq-q">Write any SELECT over the tables below and watch it run, clause by clause.</p>' : `<p class="sq-q">${api.rich(C.ask)}</p><p class="sq-why">${api.rich(C.why)}</p>`}
        <div class="sq-edit"><pre class="sq-hl" aria-hidden="true"></pre><textarea class="sq-in" aria-label="Your SQL query" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div>
        <div class="sq-acts"><button class="btn primary" data-a="run">${free ? 'Run' : 'Run and check'}</button>${free ? '' : '<button class="btn" data-a="hint">Hint 1 of 3</button>'}<button class="btn" data-a="reset">Start over</button><small class="sq-key">Ctrl + Enter runs it</small></div>
        <div class="sq-verdict" role="status" hidden></div><ol class="sq-hints"></ol>${schema()}
      </div><section class="sq-right" aria-label="What your query did"><div class="sq-empty"><p>Run your query. Every clause becomes a step here, in the order the database really works:</p><p class="sq-order">${['FROM', 'JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'Window', 'SELECT', 'DISTINCT', 'ORDER BY', 'LIMIT'].map(x => `<span>${x}</span>`).join('')}</p></div></section></div>`;
    const ta = $('.sq-in'); ta.value = text; paint();
    ta.oninput = () => paint();
    ta.onscroll = () => { $('.sq-hl').scrollLeft = ta.scrollLeft; };
    ta.onkeydown = e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runQuery(); return; }
      if (e.key === 'Enter' && !e.shiftKey) {   // keep the indent of the current line
        const b = ta.value.slice(0, ta.selectionStart), ind = /[^\n]*$/.exec(b)[0].match(/^ */)[0]; if (!ind) return;
        e.preventDefault(); ta.setRangeText('\n' + ind, ta.selectionStart, ta.selectionEnd, 'end'); paint();
      }
    };
    $('[data-a="run"]').onclick = runQuery; if (!free) $('[data-a="hint"]').onclick = hint;
    $('[data-a="reset"]').onclick = () => { ta.value = C.start; paint(); say('', ''); ta.focus(); };
    S.root.querySelectorAll('.sq-schema [data-t]').forEach(d => d.ontoggle = () => { const b = d.querySelector('div'), t = D.db[d.dataset.t]; if (d.open && !b.innerHTML) b.innerHTML = table(t.cols.map(([name, type]) => ({ name, type })), t.rows.map((r, i) => ({ id: 's' + i, cells: r })), { label: d.dataset.t, cls: 'mini', pre: 'S' }); });
    if (free) runQuery();
  }

  function list() {
    const done = cards(), n = D.challenges.filter(c => done[c.id]).length, due = D.challenges.filter(c => isDue(done[c.id])), next = due[0] || D.challenges.find(c => !done[c.id]);
    S.root.innerHTML = `<div class="pr-page">${api.back('#/practice', 'Practice')}<h1>SQL lab</h1>
      <p class="pr-lead">Write the query yourself, then watch your rows move through every clause. ${n} of ${D.challenges.length} solved${due.length ? `, ${due.length} due again` : ''}.</p>
      <div class="sq-acts">${next ? `<a class="btn primary" href="#/practice/sql/${next.id}">${due.length ? 'Review' : n ? 'Continue' : 'Start'}: ${esc(next.title)}</a>` : ''}<a class="btn" href="#/practice/sql/free">Free play</a></div>
      ${D.tracks.map(t => `<section class="pr-track"><h2>${esc(t.title)}</h2><p>${esc(t.sub)}</p><ul>${D.challenges.filter(c => c.track === t.id).map(c => {
        const k = done[c.id], state = isDue(k) ? 'due' : k ? 'done' : '';
        return `<li><a href="#/practice/sql/${c.id}" class="${state}"><span class="tick" aria-hidden="true">${k ? api.icon('check', 14) : ''}</span><span>${esc(c.title)}</span><small>${state === 'due' ? 'due again' : state === 'done' ? 'solved' : ['', 'warm up', 'core', 'hard'][c.level]}</small></a></li>`; }).join('')}</ul></section>`).join('')}</div>`;
  }

  (window.DE_LABS = window.DE_LABS || []).push({
    id: 'sql', title: 'SQL lab', icon: 'db', blurb: 'Write real queries over a food delivery app and watch every clause move your rows. From a first WHERE to sessions, streaks and building a star schema.',
    progress: a => { const k = a.store.get('sqlCards', {}); return { done: D.challenges.filter(c => k[c.id]).length, total: D.challenges.length, unit: 'solved', due: D.challenges.filter(c => isDue(k[c.id])).length }; },
    due: a => { const k = a.store.get('sqlCards', {}); return D.challenges.filter(c => isDue(k[c.id])).map(c => ({ id: c.id, title: c.title })); },
    has: sub => !sub || sub === 'free' || !!byId[sub],
    titleOf: sub => sub === 'free' ? FREE.title : sub ? byId[sub].title : 'SQL lab',
    mount(root, a, sub) { api = a; S = { root, timer: null }; sub ? lab(sub) : list(); },
    unmount() { if (S) clearTimeout(S.timer); S = null; }
  });
})();
