"""Modeling lab checks, run by CI on every pull request. No server needed, a few seconds.

    python tools/ci/model.py

For every exercise: each column is tried in every table. The right table accepts it, and every wrong one gives a reason
that is true of the rows (a row that needs two values, or a value stored more often than it should be). The report
question gives the same answer on the flat table and on the finished tables, using the SQL lab's engine.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]

CHECK = """() => {
  const bad = []; let tried = 0;
  for (const ex of DE_MODELS) {
    const say = m => bad.push(ex.id + ': ' + m), ids = ex.tables.map(t => t.id);
    if (ex.hints.length !== 3 || !ex.explain || !ex.say || !ex.story) say('needs three hints, a story, an explanation and a spoken answer');
    if (ex.grain.options.length !== ex.grain.why.length || !(ex.grain.right in ex.grain.options)) say('every option of the first question needs a reason');
    if (ex.cards) { ex.cards.forEach(([t, id, why]) => { tried++; if (!ids.includes(id) || !why) say(`card "${t}" needs a known layer and a reason`); }); ids.forEach(id => { if (!ex.cards.some(c => c[1] === id)) say(id + ' gets no card'); }); continue; }
    const names = Object.keys(ex.cols), fixed = new Set(ex.tables.flatMap(t => [...t.key, ...(t.fks || [])]));
    ex.rows.forEach(r => { if (r.length !== names.length) say('a row has the wrong number of columns: ' + r); });
    names.forEach(c => { if (fixed.has(c) === (c in ex.place)) say(c + ' must be either a key or something to place'); });
    ex.tables.forEach(t => [...t.key, ...(t.fks || [])].forEach(c => { if (!names.includes(c)) say('unknown column ' + c); }));
    for (const c in ex.place) for (const id of ids) {
      tried++;
      const j = DEModel.judge(ex, { [c]: id })[c], right = id === ex.place[c];
      if (right !== !!j.ok) say(`${c} in ${id} is judged wrongly`);
      if (j.kind === 'repeat' && (!j.real || j.times <= j.once || (j.sum !== null && j.sum <= j.truth))) say(`${c} in ${id}: the rows do not show why it is wrong ${JSON.stringify(j)}`);
      if (j.kind === 'conflict' && j.a === j.b) say(`${c} in ${id}: a conflict between equal values`);
    }
    // each finished table holds one value per key, for its foreign keys too
    const built = DEModel.build(ex, ex.place);
    ex.tables.forEach(t => (t.fks || []).forEach(c => { const k = names.indexOf(c), m = new Map(); ex.rows.forEach(r => { const key = t.key.map(x => r[names.indexOf(x)]).join(); if (m.has(key) && m.get(key) !== r[k]) say(`${t.id}.${c} changes within one key`); m.set(key, r[k]); }); }));
    try {
      const a = DESql.run(ex.report.flat, { flat: DEModel.flat(ex) }), b = DESql.run(ex.report.star, built);
      if (!a.rows.length || JSON.stringify(a.rows) !== JSON.stringify(b.rows)) say('the report differs: ' + JSON.stringify([a.rows, b.rows]));
    } catch (e) { say('the report does not run: ' + e.message); }
  }
  return { bad, tried, n: DE_MODELS.length, lessons: DE_MODELS.map(e => e.lesson) };
}"""


def main():
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
        for f in ("sql-engine.js", "model-data.js", "model-check.js"):
            page.add_script_tag(path=str(ROOT / "js/labs" / f))
        result = page.evaluate(CHECK)
        browser.close()
    failures += result["bad"]
    lessons = "".join(f.read_text(encoding="utf-8") for f in (ROOT / "js/lessons").rglob("*.js"))
    failures += [f"unknown lesson {x}" for x in result["lessons"] if f"'{x}'" not in lessons]

    print(f"modeling lab: {result['n']} exercises, {result['tried']} placements tried")
    if failures:
        print(f"\nFAILED ({len(failures)})")
        for f in failures[:25]:
            print(f" - {f[:500]}")
        return 1
    print("All modeling lab checks pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
