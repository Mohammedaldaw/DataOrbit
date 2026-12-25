/* DataOrbit modeling lab checker: judges a model from the rows, not from an answer key alone, so a wrong column comes
   back with the damage it does. js/labs/model-lab.js shows the result; tools/ci/model.py checks every possible placement.

   DEModel.judge(exercise, placed) -> { column: { ok } | { kind: 'conflict', key, a, b } | { kind: 'repeat', ... } }
     conflict   one row of that table would need two different values
     repeat     it fits, but the same value is stored many times (and a number would be added up too often)
   DEModel.reason(exercise, column, table, judged) -> one sentence of HTML
   DEModel.build(exercise, placed) -> { table: { cols: [[name, type]], rows, from } }   from: the flat row each row came from */
(function () {
  'use strict';
  const index = ex => Object.fromEntries(Object.keys(ex.cols).map((c, i) => [c, i]));
  const type = t => t.replace('+', '');

  function build(ex, placed) {
    const at = index(ex), out = {};
    ex.tables.forEach(t => {
      const names = [...t.key, ...(t.fks || []), ...Object.keys(ex.place).filter(c => placed[c] === t.id)], seen = new Set(), rows = [], from = [];
      ex.rows.forEach((r, i) => { const k = JSON.stringify(t.key.map(c => r[at[c]])); if (!seen.has(k)) { seen.add(k); rows.push(names.map(c => r[at[c]])); from.push(i); } });
      out[t.id] = { pk: t.key.length === 1 ? t.key[0] : undefined, cols: names.map(c => [c, type(ex.cols[c])]), rows, from };
    });
    return out;
  }

  // value of `col` for each key of table t, or the first key that would need two values
  function perKey(ex, t, get) {
    const at = index(ex), seen = new Map();
    for (const r of ex.rows) {
      const key = t.key.map(c => r[at[c]]), k = JSON.stringify(key), v = get(r);
      if (seen.has(k) && seen.get(k) !== v) return { clash: { key: t.key.map((c, i) => `${c} ${key[i]}`).join(', '), a: seen.get(k), b: v } };
      if (!seen.has(k)) seen.set(k, v);
    }
    return { values: [...seen.values()] };
  }

  function judgeOne(ex, col, id) {
    const home = ex.place[col]; if (id === home) return { ok: true };
    const at = index(ex), t = ex.tables.find(x => x.id === id), right = ex.tables.find(x => x.id === home), here = perKey(ex, t, r => r[at[col]]);
    if (here.clash) return { kind: 'conflict', ...here.clash };
    // it fits: say how often the fullest value is stored here, and how often where it belongs
    const there = perKey(ex, right, r => r[at[col]]).values, count = (a, v) => a.filter(x => x === v).length, sum = a => a.reduce((s, v) => s + v, 0);
    const value = here.values.reduce((a, b) => count(here.values, b) - count(there, b) > count(here.values, a) - count(there, a) ? b : a), adds = ex.cols[col].endsWith('+');
    return { kind: 'repeat', value, times: count(here.values, value), once: count(there, value), sum: adds ? sum(here.values) : null, truth: adds ? sum(there) : null,
      // true when each row here really leads to one row there. If not, the sample rows only happen to agree (model.py refuses that)
      real: !perKey(ex, t, r => JSON.stringify(right.key.map(c => r[at[c]]))).clash };
  }
  const judge = (ex, placed) => Object.fromEntries(Object.entries(placed).map(([c, id]) => [c, ex.cards ? { ok: ex.cards[c][1] === id } : judgeOne(ex, c, id)]));
  const flat = ex => ({ cols: Object.entries(ex.cols).map(([c, t]) => [c, type(t)]), rows: ex.rows });
  // the damage in one sentence (HTML), for a column that judge() refused in table `id`
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), show = v => v === null ? 'NULL' : String(v);
  function reason(ex, k, id, r) {
    if (ex.cards) return `<b>${esc(ex.cards[k][0])}</b> is not ${esc(id)}. Was it left alone, cleaned, or shaped for one question?`;
    const col = `<code>${esc(k)}</code>`, t = `<code>${esc(id)}</code>`;
    if (r.kind === 'conflict') return `${col} cannot live in ${t}. The row for ${esc(r.key)} would need two values: <b>${esc(show(r.a))}</b> and <b>${esc(show(r.b))}</b>.`;
    if (r.sum !== null) return `${col} repeats in ${t}. Add it up there and you get <b>${r.sum}</b>, but the true total is <b>${r.truth}</b>.`;
    return `${col} repeats in ${t}. <b>${esc(show(r.value))}</b> would be written ${r.times} times. In its own table it is written ${r.once === 1 ? 'once' : r.once + ' times'}.`;
  }
  window.DEModel = { build, judge, reason, flat };
})();
