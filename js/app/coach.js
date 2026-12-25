/* DataOrbit coach: reads your own answers and decides what is worth doing next. No page of its own: the home page shows the
   plan, js/app/progress.js shows the rest. Every function takes ctx = { store, LESSONS, byId, T, due } (due: cards due right now).

   weak(ctx)        lessons whose latest answers were wrong, worst first, each with the idea underneath that may be the real gap
   plan(ctx)        today's list: review, weak spot, next lesson, one exercise. It stays the same until the day is over
   recall(ctx)      how often you were right when at least a night had passed since the last time you saw a question
   prompt(ctx, id)  text to paste into a chatbot: what to ask you about, with the checked answers. id: one lesson, or your weak spots
   backup(ctx) and restore(ctx, text)   all saved progress as one file, and back. Restoring adds to what is here, it never removes */
(function () {
  'use strict';
  const NIGHT = 20 * 36e5, STEPS = 4;
  const log = c => c.store.get('log', []), doneSet = c => new Set(c.store.get('done', []));
  const title = (c, id) => c.T(c.byId[id].title);

  // the latest answer to every quiz and trick question: { 'lesson:3': [time, lesson, 3, 0 or 1] }
  function latest(c) {
    const out = {};
    log(c).forEach(r => { if (c.byId[r[1]]) out[r[1] + ':' + r[2]] = r; });
    return out;
  }
  // the lessons a lesson builds on: its own "needs" links on the map, and those of its concepts
  function under(c, id) {
    const G = window.DE_GRAPH, nodes = new Set([id, ...G.concepts.filter(x => x.l === id).map(x => x.id)]), con = Object.fromEntries(G.concepts.map(x => [x.id, x]));
    return G.links.filter(l => l[1] === 'needs' && nodes.has(l[0])).map(l => {
      const k = con[l[2]], lesson = k ? k.l : l[2];
      return { lesson, href: k ? G.hrefOf(k) : `#/lesson/${lesson}`, say: l[3], own: l[0] === id };
    }).filter(x => x.lesson !== id && c.byId[x.lesson]).sort((a, b) => b.own - a.own);
  }
  function weak(c) {
    const last = Object.values(latest(c)), by = {}, done = doneSet(c);
    last.forEach(r => { const x = by[r[1]] = by[r[1]] || { id: r[1], missed: 0, of: 0, at: 0 }; x.of++; x.at = Math.max(x.at, r[0]); if (!r[3]) x.missed++; });
    const out = Object.values(by).filter(x => x.missed).sort((a, b) => b.missed - a.missed || b.at - a.at);
    out.forEach(x => {
      // the gap may sit one level down: an idea it needs that was also missed, or was never looked at
      const u = under(c, x.id);
      x.root = u.find(p => by[p.lesson] && by[p.lesson].missed) || u.find(p => p.own && !done.has(p.lesson) && !by[p.lesson]) || null;
      x.title = title(c, x.id); if (x.root) x.root = Object.assign({ title: title(c, x.root.lesson) }, x.root);
    });
    return out;
  }

  /* ---------- today ---------- */
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const n = (k, one, many) => `${k} ${k === 1 ? one : many || one + 's'}`;
  function nextLesson(c, skip) {
    const done = new Set([...doneSet(c), skip]), l = log(c), at = c.byId[l.length ? l[l.length - 1][1] : c.store.get('done', []).slice(-1)[0]];
    return at && c.LESSONS.find(x => x.module === at.module && !done.has(x.id)) || c.LESSONS.find(x => !done.has(x.id)) || null;   // stay in the module you are in
  }
  function make(c) {
    const items = [], done = doneSet(c), w = weak(c)[0], next = nextLesson(c, w && w.root && w.root.lesson);
    if (c.due) items.push({ k: 'review', n: c.due, title: `Review ${n(c.due, 'question')}`, why: 'You saw these before, and today is when you would start to forget them.', href: '#/review' });
    if (w && w.root) items.push({ k: 'root', id: w.root.lesson, met: done.has(w.root.lesson), title: `${done.has(w.root.lesson) ? 'Go back to' : 'Learn'} ${w.root.title}`, why: `You missed ${n(w.missed, 'question')} on ${w.title}, which builds on it. ${w.root.say}`, href: w.root.href });
    else if (w) items.push({ k: 'weak', id: w.id, missed: w.missed, title: `Repair ${w.title}`, why: `Your last answers had ${n(w.missed, 'miss', 'misses')} out of ${w.of}. Watch the part you are unsure of, then take the quiz again.`, href: `#/lesson/${w.id}/quiz` });
    if (next) items.push({ k: 'lesson', id: next.id, title: title(c, next.id), why: done.size ? 'The next lesson.' : 'Your first lesson.', href: `#/lesson/${next.id}` });
    const all = window.DEPractice.all(), open = x => !c.store.get(x.cards, {})[x.id], l = log(c).map(r => r[1]);
    const ex = all.filter(x => done.has(x.lesson) && open(x)).sort((a, b) => l.lastIndexOf(b.lesson) - l.lastIndexOf(a.lesson))[0];
    if (ex) items.push({ k: 'do', cards: ex.cards, id: ex.id, title: `Do it: ${ex.title}`, why: `${ex.labTitle}. It uses what you learned in ${title(c, ex.lesson)}.`, href: ex.href });
    else items.push({ k: 'links', title: 'Explain eight connections', why: 'Say why one idea needs another, or when to pick which.', href: '#/practice/link' });
    return { day: today(), at: Date.now(), items: items.slice(0, STEPS) };
  }
  function isDone(c, x, at) {
    const since = log(c).filter(r => r[0] > at);
    if (x.k === 'review') return c.due === 0 || since.length >= x.n;
    if (x.k === 'root') return since.some(r => r[1] === x.id) || (x.met ? c.store.get('seen', {})[x.id] > at : doneSet(c).has(x.id));
    if (x.k === 'weak') { const w = weak(c).find(y => y.id === x.id); return since.some(r => r[1] === x.id) && (!w || w.missed < x.missed); }
    if (x.k === 'lesson') return doneSet(c).has(x.id);
    if (x.k === 'do') { const k = c.store.get(x.cards, {})[x.id]; return !!k && k.last > at; }
    return Object.values(c.store.get('linkCards', {})).filter(k => k.last > at).length >= 8;
  }
  function plan(c, fresh) {
    if (!doneSet(c).size && !log(c).length) return null;   // a new learner gets a welcome, not a list
    let p = c.store.get('today', null);
    if (fresh || !p || p.day !== today() || !Array.isArray(p.items)) { p = make(c); c.store.set('today', p); }
    return p.items.map(x => Object.assign({ done: isDone(c, x, p.at) }, x));
  }

  /* ---------- what is left after a night ---------- */
  function recall(c) {
    const seen = {}, out = { right: 0, of: 0, modules: {} };
    log(c).forEach(r => {
      const L = c.byId[r[1]], k = r[1] + ':' + r[2]; if (!L) return;
      if (seen[k] && r[0] - seen[k] >= NIGHT) { out.of++; out.right += r[3]; const m = out.modules[L.module] = out.modules[L.module] || [0, 0]; m[0] += r[3]; m[1]++; }
      seen[k] = r[0];
    });
    return out;
  }

  /* ---------- for a chatbot ---------- */
  const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const RULES = `How to do it:
- Ask one question at a time, then stop and wait for my answer.
- Never give the answer before I have tried. If I am stuck, give one small hint.
- After each answer, tell me what was right, what was missing, and what an interviewer would ask next.
- Ask me why, and when I would choose something else. Do not accept a definition on its own.
- Use the checked answers below to judge me. If you disagree with one or are not sure, say so instead of guessing.
- After about eight questions, list what I should study again.`;
  function prompt(c, id) {
    if (id) {
      const L = c.byId[id], iv = L.iv || {}, say = iv.answer || L.interview;
      return `Interview me about "${title(c, id)}" for a data engineering job.\n\n${RULES}\n\nChecked answers, do not show them to me:\n${say ? `- Summary: ${plain(say)}\n` : ''}${(iv.tricks || []).map(q => `- Q: ${plain(q.q)}\n  A: ${plain(q.a)}`).join('\n')}\n`;
    }
    const last = latest(c), miss = Object.values(last).filter(r => !r[3]).sort((a, b) => b[0] - a[0]).slice(0, 12), done = [...doneSet(c)].filter(x => c.byId[x]);
    const line = r => {
      const L = c.byId[r[1]], t = String(r[2])[0] === 't', q = t ? ((L.iv && L.iv.tricks) || [])[+String(r[2]).slice(1)] : (L.quiz || [])[r[2]];
      return q ? `- ${title(c, r[1])}. Q: ${plain(q.q)}\n  A: ${t ? plain(q.a) : `${plain(q.a[q.c])}. ${plain(q.why)}`}` : '';
    };
    return `Be my study partner for data engineering. ${miss.length ? 'Start with the questions I got wrong, asked in a new way.' : 'Quiz me on the topics I have finished.'}\n\n${RULES}\n\n${miss.length ? `Questions I got wrong, with checked answers, do not show them to me:\n${miss.map(line).filter(Boolean).join('\n')}\n\n` : ''}Topics I have finished: ${done.length ? done.map(x => title(c, x)).join(', ') : 'none yet'}.\n`;
  }

  /* ---------- save and restore ---------- */
  const CARDS = ['cards', 'sqlCards', 'pipeCards', 'modelCards', 'storeCards', 'mixCards', 'mockCards', 'askCards', 'linkCards'];
  const num = x => typeof x === 'number' && isFinite(x), obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const keep = (o, ok) => obj(o) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => k !== '__proto__' && ok(v))) : {};
  // what may be in a file, and what a value has to look like. Everything else in the file is ignored
  const READ = Object.assign({
    done: v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [],
    favs: v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [],
    log: v => Array.isArray(v) ? v.filter(r => Array.isArray(r) && r.length === 4 && num(r[0]) && typeof r[1] === 'string' && (num(r[2]) || typeof r[2] === 'string') && (r[3] === 0 || r[3] === 1)) : [],
    mapch: v => keep(v, num),
    sqlDrafts: v => keep(v, x => typeof x === 'string'),
    mockLast: v => keep(v, x => obj(x) && num(x.pct) && Array.isArray(x.missed) && x.missed.every(m => Array.isArray(m) && typeof m[0] === 'string'))
  }, Object.fromEntries(CARDS.map(k => [k, v => keep(v, x => obj(x) && ['s', 'd', 'last', 'due'].every(f => num(x[f])) && x.s > 0)])));
  const JOIN = {
    done: (a, b) => [...new Set([...a, ...b])], favs: (a, b) => [...new Set([...a, ...b])],
    log: (a, b) => [...new Map([...a, ...b].map(r => [JSON.stringify(r), r])).values()].sort((x, y) => x[0] - y[0]).slice(-3000),
    mapch: (a, b) => { const o = Object.assign({}, b, a); Object.keys(o).forEach(k => { o[k] = Math.max(a[k] || 0, b[k] || 0); }); return o; },
    sqlDrafts: (a, b) => Object.assign({}, b, a), mockLast: (a, b) => Object.assign({}, b, a)
  };
  const newest = (a, b) => { const o = Object.assign({}, a); Object.entries(b).forEach(([k, v]) => { if (!o[k] || v.last > o[k].last) o[k] = v; }); return o; };
  const EMPTY = k => ['done', 'favs', 'log'].includes(k) ? [] : {};
  function backup(c) {
    const data = {}; Object.keys(READ).forEach(k => { data[k] = c.store.get(k, EMPTY(k)); });
    return JSON.stringify({ app: 'DataOrbit', version: 1, saved: new Date().toISOString(), data });
  }
  // returns { lessons, answers, exercises } that were added, or throws an Error worth showing
  function restore(c, text) {
    let f; try { f = JSON.parse(text); } catch (e) { throw new Error('This file cannot be read. Pick the .json file you saved from this page.'); }
    if (!obj(f) || f.app !== 'DataOrbit' || !obj(f.data)) throw new Error('This is not a DataOrbit progress file.');
    if (f.version !== 1) throw new Error('This file comes from a newer version of DataOrbit. Reload the page and try again.');
    const size = () => ({ lessons: c.store.get('done', []).length, answers: log(c).length, exercises: CARDS.slice(1).reduce((s, k) => s + Object.keys(c.store.get(k, {})).length, 0) }), was = size();
    Object.keys(READ).forEach(k => { c.store.set(k, (JOIN[k] || newest)(READ[k](c.store.get(k, EMPTY(k))), READ[k](f.data[k]))); });
    c.store.set('today', null);
    const now = size(); return { lessons: now.lessons - was.lessons, answers: now.answers - was.answers, exercises: now.exercises - was.exercises };
  }

  window.DECoach = { weak, plan, recall, prompt, backup, restore };
})();
