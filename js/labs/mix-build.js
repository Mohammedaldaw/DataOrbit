/* DataOrbit mixed practice, the question builder (js/labs/mix-lab.js shows the session). It writes no content of its own: every
   question comes from a lesson quiz or from a lab, turned into "which of these is right?".

   DEMix.keys(lessons) -> every question key: quiz:<lesson>:<n>, sql:<id>, pipeline:<id>, model:<exercise>:<column>, storage:<id>
   DEMix.item(key, lessons) -> { key, kind, q, lead, code, options: [HTML], right, why(picked) -> HTML, href, from }
   DEMix.pick(n, lessons, score, random) -> keys for one session. score(key): higher comes first

   Wrong options are never guessed. Pipeline and storage options are run in their simulators, and only settings that miss a
   goal are offered as wrong. tools/ci/practice.py checks every question. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const code = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const SHARE = { quiz: 4, sql: 2, model: 2, pipeline: 1, storage: 1 };   // questions of each kind in a session of ten
  const kindOf = key => key.split(':')[0], cut = key => { const i = key.indexOf(':'), r = key.slice(i + 1), j = r.lastIndexOf(':'); return [r.slice(0, j), r.slice(j + 1)]; };

  // which change fixes it: the fix, the tempting one, and two other settings the simulator refuses
  const LABS = {
    pipeline: { all: () => window.DE_PIPES, knobs: () => window.DE_PIPE_KNOBS, name: 'Pipeline lab', base: c => Object.assign({}, window.DEPipe.DEFAULTS, c.world, c.start), win: (c, s) => { const r = window.DEPipe.run(s).sum; return c.goals.every(g => g.ok(r)); } },
    storage: { all: () => window.DE_STORES, knobs: () => window.DE_STORE_KNOBS, name: 'Storage lab', base: c => Object.assign({}, window.DEStore.DEFAULTS, c.start), win: (c, s) => { const by = Object.fromEntries(window.DEStore.run(s, c.queries).results.map(r => [r.q.id, r])); return c.goals.every(g => g.ok(by)); } }
  };
  const SIMPLE = c => Object.keys(c.fix).length <= 2;   // the everything-at-once exercises do not fit in one line
  const label = (K, k, v) => `${K[k].label}: <b>${esc(K[k].options.find(o => o[0] === v)[1])}</b>`;
  const words = (K, set) => Object.entries(set).map(([k, v]) => label(K, k, v)).join('<br>');
  function change(kind, id) {
    const L = LABS[kind], K = L.knobs(), c = L.all().find(x => x.id === id), base = L.base(c), sets = [c.fix, c.trap.set], seen = new Set(sets.map(s => words(K, s)));
    const tries = [...c.knobs, ...Object.keys(K)].filter((k, i, a) => a.indexOf(k) === i && k in base).flatMap(k => K[k].options.map(o => ({ [k]: o[0] })));
    for (const s of tries) {
      if (sets.length === 4) break; const [k, v] = Object.entries(s)[0], w = words(K, s);
      if (base[k] === v || seen.has(w) || sets.filter(x => k in x && Object.keys(x).length === 1).length > 1 || L.win(c, Object.assign({}, base, s))) continue;
      seen.add(w); sets.push(s);
    }
    return { q: 'What do you change?', lead: esc(c.symptom), note: 'Now: ' + c.knobs.map(k => `${K[k].label.toLowerCase()} <b>${esc(K[k].options.find(o => o[0] === base[k])[1].toLowerCase())}</b>`).join(', ') + '.',
      options: sets.map(s => words(K, s)), right: 0, why: p => `${p === 1 ? esc(c.trap.why) + ' ' : ''}${esc(c.explain)}`, href: `#/practice/${kind}/${id}`, from: `${L.name}: ${c.title}` };
  }
  const BUILD = {
    quiz(key, lessons) {
      const [id, n] = cut(key), L = lessons.find(l => l.id === id), q = L.quiz[+n];
      return { q: esc(q.q), options: q.a.map(esc), right: q.c, why: () => esc(q.why), href: `#/lesson/${id}`, from: typeof L.title === 'object' ? L.title.en : L.title, quiz: [id, +n] };
    },
    sql(key) {
      const id = key.slice(4), c = window.DE_SQL.challenges.find(x => x.id === id), pre = s => `<pre><code>${esc(s)}</code></pre>`;
      return { q: 'Which query is right?', lead: code(c.ask), options: [pre(c.sol), pre(c.trap.sql)], wide: true, right: 0, why: () => `<b>The other one:</b> ${code(c.trap.why)}`, href: `#/practice/sql/${id}`, from: `SQL lab: ${c.title}`, sql: c };
    },
    model(key) {
      const [id, col] = cut(key), x = window.DE_MODELS.find(m => m.id === id), ids = x.tables.map(t => t.id), home = x.cards ? x.cards[+col][1] : x.place[col], t = x.tables.find(y => y.id === home);
      const judged = p => window.DEModel.reason(x, x.cards ? +col : col, ids[p], window.DEModel.judge(x, { [col]: ids[p] })[col]);
      return { q: x.cards ? `Which layer is this: ${esc(x.cards[+col][0])}?` : `Where does <code>${esc(col)}</code> belong?`, lead: x.cards ? '' : esc(x.story), options: x.tables.map(y => `<b>${esc(y.id)}</b><small>${x.cards ? esc(y.per) : `one row per ${esc(y.per)}`}</small>`), right: ids.indexOf(home),
        why: p => (ids[p] === home ? '' : judged(p) + ' ') + (x.cards ? esc(x.cards[+col][2]) : `In <code>${esc(home)}</code> there is one value for each ${esc(t.per)}.`), href: `#/practice/model/${id}`, from: `Modeling lab: ${x.title}` };
    },
    pipeline: key => change('pipeline', key.slice(9)),
    storage: key => change('storage', key.slice(8))
  };

  const keys = lessons => [
    ...lessons.flatMap(l => (l.quiz || []).map((q, i) => `quiz:${l.id}:${i}`)), ...window.DE_SQL.challenges.map(c => `sql:${c.id}`),
    ...window.DE_MODELS.flatMap(x => (x.cards ? x.cards.map((c, i) => i) : Object.keys(x.place)).map(c => `model:${x.id}:${c}`)),
    ...window.DE_PIPES.filter(SIMPLE).map(c => `pipeline:${c.id}`), ...window.DE_STORES.filter(SIMPLE).map(c => `storage:${c.id}`)];
  const item = (key, lessons) => Object.assign({ key, kind: kindOf(key) }, BUILD[kindOf(key)](key, lessons));

  function pick(n, lessons, score, random) {
    const r = random || Math.random, pools = {}, about = key => key.split(':').slice(0, 2).join(':');
    keys(lessons).map(k => [k, score(k) + r()]).sort((a, b) => b[1] - a[1]).forEach(([k]) => { (pools[kindOf(k)] = pools[kindOf(k)] || []).push(k); });
    const want = Object.entries(SHARE).map(([k, s]) => [k, Math.round(s * n / 10)]), chosen = [], used = new Set();
    want.forEach(([k, m]) => { for (const key of pools[k]) { if (!m) break; if (used.has(about(key))) continue; used.add(about(key)); chosen.push(key); m--; } });   // one question per lesson or exercise
    // shuffle, then deal from the largest pile left, so two of a kind never follow each other
    const piles = {}; chosen.sort(() => r() - 0.5).forEach(k => { (piles[kindOf(k)] = piles[kindOf(k)] || []).push(k); });
    const out = []; let prev = '';
    while (out.length < chosen.length) {
      const open = Object.keys(piles).filter(k => piles[k].length && k !== prev), left = Object.values(piles).reduce((a, p) => a + p.length, 0), forced = open.find(k => piles[k].length * 2 > left);
      const k = forced || open[Math.floor(r() * open.length)] || prev; out.push(piles[k].pop()); prev = k;
    }
    return out;
  }
  window.DEMix = { keys, item, pick, SHARE };
})();
