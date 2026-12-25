/* DataOrbit lesson validator. In the browser console on the running site:
     const s = document.createElement('script'); s.src = 'tools/validate.js'; document.head.appendChild(s);
     await DEValidate()            // all lessons
     await DEValidate('modeling')  // one module
   Checks ids, references, quiz answers, and runs every step to catch errors. */
window.DEValidate = async function (module) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const L = (window.DE_LESSONS || []).filter(l => !module || l.module === module);
  const problems = [];
  // js/lessons/outline.js: every lesson needs a group (or none), a question and its tools (or an empty list), and nothing else may be listed
  const O = window.DE_OUTLINE, parts = new Set(window.DE_PARTS.map(p => p[0]));
  L.forEach(l => { const o = O[l.id]; if (!o || typeof o[0] !== 'string' || !/\?$/.test(o[1] || '') || !Array.isArray(o[2])) problems.push(`${l.id}: no complete entry in js/lessons/outline.js`); if (!parts.has(l.module)) problems.push(`${l.id}: unknown part ${l.module}`); });
  if (!module) Object.keys(O).forEach(id => { if (!L.some(l => l.id === id)) problems.push(`js/lessons/outline.js: no lesson ${id}`); });
  // the page "Find by tool" sorts the tools by their job: every tool has one place there, and nothing is listed without a lesson
  if (!module) {
    const used = new Set(L.flatMap(l => (O[l.id] || [])[2] || [])), listed = window.DE_TOOLS.flatMap(g => g[1]);
    used.forEach(x => { if (!listed.includes(x)) problems.push(`js/lessons/outline.js: DE_TOOLS has no place for ${x}`); });
    listed.forEach(x => { if (!window.DEToolIcon(x, 20)) problems.push(`js/tool-icons.js: no logo or icon for ${x}`); });
    listed.forEach((x, i) => { if (!used.has(x)) problems.push(`js/lessons/outline.js: no lesson names the tool ${x}`); if (listed.indexOf(x) !== i) problems.push(`js/lessons/outline.js: ${x} is in DE_TOOLS twice`); });
  }
  for (const l of L) if (l.view === 'board') problems.push(...await window.DEBoard.audit(l));
  for (const l of L) {
    const all = [...(l.nodes || []), ...(l.edges || []), ...(l.tables || []), ...(l.zones || [])];
    const ids = new Set();
    all.forEach(x => { if (ids.has(x.id)) problems.push(`${l.id}: duplicate id ${x.id}`); ids.add(x.id); });
    const mids = new Set((l.metrics || []).map(m => m.id)), edges = new Set((l.edges || []).map(e => e.id)), tables = new Set((l.tables || []).map(t => t.id));
    (l.edges || []).forEach(e => { if (!ids.has(e.from) || !ids.has(e.to)) problems.push(`${l.id}: edge ${e.id} bad endpoint`); });
    if (l.view === 'iso') (l.nodes || []).forEach(n => { if (n.gx == null || n.gy == null) problems.push(`${l.id}: node ${n.id} missing gx/gy`); });
    l.steps.forEach((s, i) => {
      if ((l.view === 'iso' || l.view === 'board') && (!s.say.en || !s.title)) problems.push(`${l.id} step ${i + 1}: missing text`);
      (s.do || []).forEach(a => {
        const chk = (id, set, k) => { if (!set.has(id)) problems.push(`${l.id} step ${i + 1}: ${k} ${id} missing`); };
        if (a.flow) { chk(a.flow, edges, 'flow'); return; }
        if (a.note) { chk(a.note, ids, 'note'); return; }
        (a.show || []).forEach(id => chk(id, ids, 'show')); (a.hide || []).forEach(id => chk(id, ids, 'hide')); (a.focus || []).forEach(id => chk(id, ids, 'focus'));
        if (a.rows) chk(a.rows, tables, 'rows'); if (a.metric) chk(a.metric, mids, 'metric'); if (a.state) chk(a.state, ids, 'state'); if (a.label) chk(a.label, ids, 'label');
      });
    });
    (l.quiz || []).forEach((q, qi) => { if (q.c >= q.a.length) problems.push(`${l.id}: quiz ${qi + 1} answer out of range`); });
    if (!l.deep || !l.rules || !l.interview) problems.push(`${l.id}: missing deep/rules/interview`);
    // Interview tab (js/lessons/interview-*.js): every lesson needs trick questions; tables must be rectangular.
    if (!l.iv || !l.iv.tricks.length) problems.push(`${l.id}: no interview trick questions`);
    else l.iv.tricks.forEach((t, i) => { if (!t.q || !t.a) problems.push(`${l.id}: trick ${i + 1} missing q or a`); });
    ((l.iv && l.iv.compare) || []).forEach((c, ci) => {
      if (!c.title || !c.cols || !c.rows || !c.rows.length) problems.push(`${l.id}: compare table ${ci + 1} incomplete`);
      else c.rows.forEach((r, ri) => { if (r.length !== c.cols.length) problems.push(`${l.id}: compare ${ci + 1} row ${ri + 1} has ${r.length} cells, expected ${c.cols.length}`); });
    });
  }
  const errs = [];
  const onErr = e => errs.push(location.hash + ' ' + e.message);
  window.addEventListener('error', onErr);
  for (const l of L) {
    location.hash = '#/lesson/' + l.id; await sleep(250);
    for (const b of document.querySelectorAll('.tl-step')) { try { b.click(); } catch (e) { errs.push(l.id + ': ' + e.message); } await sleep(60); }
  }
  window.removeEventListener('error', onErr);
  return { lessons: L.map(l => l.id), steps: L.reduce((s, l) => s + l.steps.length, 0), problems, errs };
};
