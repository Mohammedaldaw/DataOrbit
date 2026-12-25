/* DataOrbit search: one box in the header that finds lessons, ideas, exercises and interview questions, from any page.
   "/" or Ctrl+K jumps to it; arrows move, Enter opens, Escape closes.

   DEFind.attach(input, { LESSONS, T, esc, icon })   wires the box (js/app/app.js calls it every time it draws the header)
   DEFind.search(text) -> [{ group, title, sub, href }]   best matches first, a few from each group */
(function () {
  'use strict';
  const LIMIT = { Lessons: 4, Ideas: 5, Practice: 4, 'Interview questions': 4 };
  let index = null, api = null;

  function build() {
    const T = api.T, G = window.DE_GRAPH, name = id => { const l = api.LESSONS.find(x => x.id === id); return l ? T(l.title) : ''; }, out = [];
    const add = (group, title, sub, href, more) => out.push({ group, title, sub, href, t: title.toLowerCase(), alt: '', m: `${sub} ${more || ''}`.toLowerCase() });
    api.LESSONS.forEach(l => { add('Lessons', T(l.title), l.ask, `#/lesson/${l.id}`, (l.tags || []).join(' ')); out[out.length - 1].alt = [G.short[l.id] || '', ...l.tools].join(' ').toLowerCase(); });   // the map's short name counts as a title too
    G.concepts.forEach(c => add('Ideas', c.label, c.d, G.hrefOf(c), name(c.l)));
    G.problems.forEach(p => add('Ideas', p.label, p.d, `#/map/${p.id}`));
    window.DEPractice.all().forEach(x => add('Practice', x.title, x.labTitle, x.href, name(x.lesson)));
    api.LESSONS.forEach(l => ((l.iv && l.iv.tricks) || []).forEach(q => add('Interview questions', q.q.replace(/`/g, ''), T(l.title), `#/lesson/${l.id}/interview`)));
    return out;
  }
  // every word has to appear; a word that starts the title counts most, then one inside it, then the description
  function score(x, words) {
    const inTitle = (t, w) => { const i = t.indexOf(w); return i === 0 ? 6 : i > 0 ? /[\s(/-]/.test(t[i - 1]) ? 4 : 2 : 0; };
    let s = 0;
    for (const w of words) { const n = Math.max(inTitle(x.t, w), inTitle(x.alt, w)) || (x.m.includes(w) ? 1 : 0); if (!n) return 0; s += n; }
    return s + (x.t === words.join(' ') || x.alt === words.join(' ') ? 8 : 0);
  }
  function search(text) {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return [];
    index = index || build();
    const hits = index.map(x => [score(x, words), x]).filter(h => h[0]).sort((a, b) => b[0] - a[0]);
    const groups = Object.keys(LIMIT).map(g => hits.filter(h => h[1].group === g).slice(0, LIMIT[g])).filter(g => g.length);
    return groups.sort((a, b) => b[0][0] - a[0][0]).flat().map(h => h[1]);   // the group with the best hit comes first
  }

  function attach(input, a) {
    api = a;
    const box = document.createElement('div'); box.className = 'find'; box.id = 'findBox'; box.hidden = true; box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', 'Search results');
    input.closest('.search').after(box);
    let at = -1;
    const opts = () => [...box.querySelectorAll('[role="option"]')];
    const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); at = -1; };
    const move = d => {
      const o = opts(); if (!o.length) return; at = (at + d + o.length) % o.length;
      o.forEach((x, i) => x.setAttribute('aria-selected', i === at)); o[at].scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', o[at].id);
    };
    const draw = () => {
      const q = input.value.trim(); if (!q) { close(); return; }
      const hits = search(q); let g = '', n = 0; at = -1;
      box.innerHTML = hits.length ? hits.map(x => { const h = x.group !== g ? `<p class="find-g" role="presentation">${a.esc(x.group)}</p>` : ''; g = x.group; return `${h}<a role="option" aria-selected="false" tabindex="-1" id="find${n++}" href="${x.href}"><b>${a.esc(x.title)}</b>${x.sub ? `<small>${a.esc(x.sub)}</small>` : ''}</a>`; }).join('')
        : `<p class="find-none">Nothing found for "${a.esc(q)}". Try one word, such as join or partition.</p>`;
      box.hidden = false; input.setAttribute('aria-expanded', 'true');
    };
    Object.entries({ role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'findBox', 'aria-autocomplete': 'list' }).forEach(([k, v]) => input.setAttribute(k, v));
    input.oninput = draw; input.onfocus = draw;
    input.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (box.hidden) draw(); move(e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1); }
      else if (e.key === 'Enter') { const o = opts()[Math.max(0, at)]; if (o && !box.hidden) { e.preventDefault(); o.click(); } }
      else if (e.key === 'Escape') { e.preventDefault(); if (box.hidden) input.blur(); else { input.value = ''; close(); } }
    };
    input.onblur = () => setTimeout(() => { if (!box.contains(document.activeElement)) close(); }, 0);
    box.onmousedown = e => e.preventDefault();   // keep the focus in the box, so a click on a result is not lost
    box.onclick = e => { if (e.target.closest('a')) { input.value = ''; close(); input.blur(); } };
  }
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
    const hit = (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k');
    const q = document.getElementById('q'); if (!hit || !q) return;
    e.preventDefault(); q.focus(); q.select();
  });
  window.DEFind = { attach, search };
})();
