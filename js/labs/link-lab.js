/* DataOrbit Connections (#/practice/link): two ideas from the concept map and one question, why are they connected? You answer
   in your own words, then compare with the reason and grade yourself. Explaining in your own words is the point
   (docs/research/interactive-learning/report.md), so nothing here can be answered by recognising the right option.

   The questions are the links in js/map/graph-data.js and the reasons in js/map/graph-why.js. Cards are kept in dea.linkCards under
   "from>to"; the map's Challenge mode writes to the same cards. Registers itself in window.DE_LABS. */
(function () {
  'use strict';
  const G = window.DE_GRAPH, WHY = window.DE_GRAPH_WHY, N = 8;
  const VERB = { needs: 'needs', vs: 'or', part: 'is part of', feeds: 'feeds', solves: 'helps with' };
  let S = null, api = null;
  const $ = s => S.root.querySelector(s), esc = s => api.esc(s);
  const cards = a => a.store.get('linkCards', {}), isDue = k => k && k.due <= Date.now();
  const con = Object.fromEntries([...G.concepts, ...G.problems].map(c => [c.id, c]));
  const label = id => G.short[id] || (con[id] && con[id].label) || id, lessonOf = id => con[id] ? con[id].l : id;
  const ALL = G.links.map(([a, t, b, s]) => ({ key: `${a}>${b}`, a, t, b, s, why: WHY[`${a}>${b}`] }));
  const dueKeys = a => { const k = cards(a); return ALL.filter(x => isDue(k[x.key])); };

  // due first, then links between lessons you have met, then the rest. Choices and fixes before "part of"
  function pick() {
    const k = cards(api), met = new Set([...api.store.get('done', []), ...api.store.get('log', []).map(r => r[1])]), used = {};
    const score = x => (isDue(k[x.key]) ? 20 : k[x.key] ? -20 : 0) + (met.has(lessonOf(x.a)) ? 4 : 0) + (met.has(lessonOf(x.b)) ? 4 : 0) + ({ vs: 2, solves: 1.5, needs: 1 }[x.t] || 0) + Math.random() * 2;
    const list = ALL.map(x => [score(x), x]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    const out = list.filter(x => { const l = lessonOf(x.a); used[l] = (used[l] || 0) + 1; return used[l] <= 2; }).slice(0, N);   // at most two about one lesson
    return out.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }

  function show() {
    const x = S.x = S.list[S.i], ask = window.DE_GRAPH_ASK(x.t, label(x.a), label(x.b));
    S.root.innerHTML = `<div class="pr-page ln"><div class="mk-bar"><button class="btn back-btn" data-a="leave">${api.icon('back', 16)}<span>Leave</span></button><p class="mk-n">${S.i + 1} of ${S.list.length}</p></div><div class="prog mk-prog"><i style="width:${S.i / S.list.length * 100}%"></i></div>
      <p class="ln-pair"><b>${esc(label(x.a))}</b><span class="ln-rel ${x.t}">${VERB[x.t]}</span><b>${esc(label(x.b))}</b></p>
      <h1 class="mx-q" tabindex="-1">${esc(ask)}</h1>
      <label class="sr-only" for="lnIn">Your answer</label><textarea id="lnIn" class="mk-in" rows="3" placeholder="Say it out loud, or write it here in one or two sentences"></textarea>
      <div class="sq-acts"><button class="btn primary" data-a="show">Compare with the reason</button></div><div class="ln-ans" role="status"></div></div>`;
    $('[data-a="leave"]').onclick = () => { S.log.length ? finish() : intro(); };
    $('[data-a="show"]').onclick = reveal; $('#lnIn').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); reveal(); } };
    $('h1').focus({ preventScroll: true }); window.scrollTo(0, 0);
  }
  function reveal() {
    if ($('.g-btn')) return;
    const x = S.x, c = con[x.a], href = c ? c.l ? `#/lesson/${c.l}/s${c.s}` : '' : `#/lesson/${x.a}`; $('[data-a="show"]').hidden = true;
    $('.ln-ans').innerHTML = `<div class="ln-why"><p>${esc(x.why)}</p><p class="pg-note">On the map: ${esc(x.s)}</p></div>
      <div class="grade" role="group" aria-label="How close were you?"><span class="grade-l">How close were you?</span><div class="grade-btns">${[[1, 'Did not know'], [2, 'Partly'], [3, 'Said it']].map(([g, t]) => `<button class="g-btn g${g}" data-g="${g}"><b>${t}</b></button>`).join('')}</div></div>
      <p class="ln-more">${href ? `<a href="${href}">See it in the lesson</a>` : ''}<a href="#/map/${x.a}">See it on the map</a></p>`;
    S.root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => grade(+b.dataset.g)); $('.g3').focus({ preventScroll: true });
    $('.ln-ans').scrollIntoView({ block: 'nearest' });
  }
  function grade(g) {
    const all = cards(api); all[S.x.key] = window.FSRS.review(all[S.x.key], g); api.store.set('linkCards', all);
    S.log.push([S.x, g]); S.i++; if (S.i < S.list.length) show(); else finish();
  }
  function finish() {
    const good = S.log.filter(l => l[1] === 3).length, again = S.log.filter(l => l[1] < 3);
    S.root.innerHTML = `<div class="pr-page ln">${api.back('#/practice', 'Practice')}<h1 tabindex="-1">You explained ${good} of ${S.log.length}</h1>
      ${again.length ? `<section class="pr-track"><h2>Look at these on the map</h2><p>What you did not know comes back first</p><ul>${again.map(([x]) => `<li><a href="#/map/${x.a}" class="due"><span class="tick" aria-hidden="true"></span><span>${esc(label(x.a))} ${VERB[x.t]} ${esc(label(x.b))}</span></a></li>`).join('')}</ul></section>` : '<p class="pr-lead">All of them. They come back when you would start to forget them.</p>'}
      <div class="sq-acts"><button class="btn primary" data-a="go">Eight more</button><a class="btn" href="#/map">Open the map</a></div></div>`;
    $('[data-a="go"]').onclick = go; $('h1').focus({ preventScroll: true }); window.scrollTo(0, 0);
  }
  function go() { Object.assign(S, { list: pick(), i: 0, log: [] }); show(); }
  function intro() {
    const k = cards(api), n = ALL.filter(x => k[x.key] && !isDue(k[x.key])).length, due = dueKeys(api).length;
    S.root.innerHTML = `<div class="pr-page ln">${api.back('#/practice', 'Practice')}<h1>Connections</h1><p class="pr-lead">Knowing each idea is not enough; interviews ask how they fit together. You get two ideas and say why one needs the other, or when you would pick which. Then you see the reason.</p>
      <p>Eight questions, about five minutes. ${n} of ${ALL.length} explained${due ? `, ${due} to say again` : ''}.</p><div class="sq-acts"><button class="btn primary big" data-a="go">Start</button></div></div>`;
    $('[data-a="go"]').onclick = go;
  }

  (window.DE_LABS = window.DE_LABS || []).push({
    id: 'link', title: 'Connections', icon: 'dag', group: 'test', blurb: 'Two ideas, one question: why does this need that, or when do you pick which? Answer in your own words, then compare.',
    progress: a => { const k = cards(a); return { done: ALL.filter(x => k[x.key] && !isDue(k[x.key])).length, total: ALL.length, unit: 'explained', due: dueKeys(a).length }; },
    due: a => { const n = dueKeys(a).length; return n ? [{ id: '', title: `${n} connection${n === 1 ? '' : 's'} to explain again` }] : []; },
    has: sub => !sub,
    mount(root, a) { api = a; S = { root }; intro(); },
    unmount() { S = null; }
  });
})();
