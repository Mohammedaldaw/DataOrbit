"""Storage lab checks, run by CI on every pull request. No server needed, a few seconds.

    python tools/ci/storage.py

  1. The simulator against a real table: rows are generated, partitioned, sorted and cut into files one by one, the min
     and max of every file are measured, and the files a query must open are counted. The simulator has to agree.
  2. Rules that must hold for any layout: nothing is counted twice, no filter makes a query read more, sorting never
     opens more files, and a merge never rewrites more than the table.
  3. Every exercise: the starting layout misses a goal, the answer meets all of them, the tempting choice does not.
Exits non-zero if anything fails.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]

CHECK = """() => {
  const bad = [], S = DEStore, opts = k => DE_STORE_KNOBS[k].options.map(o => o[0]); let real = 0, rules = 0;
  // ---- 1. a real table. 16,384 rows a day, so the smallest file still holds 256, values spread evenly and shuffled
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const t = { ...S.TABLE, customers: 512, cities: [['a', .5], ['b', .25], ['c', .125], ['d', .125]] }, perDay = 16384, rowMb = t.dayMb / perDay, rows = [];
  const spread = (n, max) => { const a = Array.from({ length: n }, (_, i) => Math.floor(i * max / n)); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let day = 0; day < t.days; day++) t.cities.forEach(([, share], city) => { const n = perDay * share, r = spread(n, t.restaurants), c = spread(n, t.customers); for (let i = 0; i < n; i++) rows.push({ day, city, restaurant: r[i], customer: c[i] }); });
  for (let i = rows.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rows[i], rows[j]] = [rows[j], rows[i]]; }
  const asks = [{ id: 'day', days: [15, 15], cols: 3 }, { id: 'week', days: [9, 15], cols: 4 }, { id: 'all', cols: 2 }, { id: 'city', city: 1, cols: 4 }, { id: 'rest', days: [9, 15], restaurant: 100, cols: 10 }, { id: 'cust', customer: 201, cols: 40 }, { id: 'merge', days: [15, 15], restaurant: 100, cols: 40, merge: true }];
  for (const partition of ['none', 'day', 'city', 'day, city']) for (const sort of opts('sort')) for (const size of [16, 128, 1024]) {
    const cols = partition === 'none' ? [] : partition.split(', '), groups = new Map();
    rows.forEach(r => { const k = cols.map(c => r[c]).join(); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
    const files = [];
    groups.forEach(g => { if (sort !== 'none') g = g.slice().sort((a, b) => a[sort] - b[sort]); const n = Math.ceil(g.length * rowMb / size), step = g.length / n; for (let i = 0; i < n; i++) files.push(g.slice(Math.round(i * step), Math.round((i + 1) * step))); });
    const stat = files.map(f => Object.fromEntries(['day', 'city', 'restaurant', 'customer'].map(c => [c, [Math.min(...f.map(r => r[c])), Math.max(...f.map(r => r[c]))]])));
    const sim = S.run({ partition, sort, size, format: 'parquet' }, asks, t); if (sim.files !== files.length) bad.push(`${partition}/${sort}/${size}: ${sim.files} files, really ${files.length}`);
    asks.forEach((q, i) => {
      const want = { day: q.days, city: q.city != null && [q.city, q.city], restaurant: q.restaurant != null && [q.restaurant, q.restaurant], customer: q.customer != null && [q.customer, q.customer] }, hit = (s, c) => !want[c] || s[c][0] <= want[c][1] && s[c][1] >= want[c][0];
      const open = stat.filter(s => ['day', 'city', 'restaurant', 'customer'].every(c => hit(s, c))).length, got = sim.results[i]; real++;
      if (got.opened !== open) bad.push(`${partition}/${sort}/${size} ${q.id}: the lab opens ${got.opened}, a real table opens ${open}`);
      if (got.mb > files.length * size) bad.push('reads more than the table');
    });
  }
  // ---- 2. rules
  for (const partition of opts('partition')) for (const sort of opts('sort')) for (const size of opts('size')) for (const format of opts('format')) {
    const set = { partition, sort, size, format }, total = S.TABLE.days * S.TABLE.dayMb, say = m => bad.push(m + ' ' + JSON.stringify(set)), one = q => S.run(set, [q]).results[0], r = S.run(set, asks); rules++;
    if (Math.abs(r.parts.reduce((a, p) => a + p.mb * p.count, 0) - total) > .01) say('the partitions do not add up to the table');
    r.results.forEach(x => {
      if (x.opened + x.cut + x.skipped !== r.files) say(x.q.id + ': files do not add up'); if (x.mb > total + .01) say(x.q.id + ': more than the table');
      const st = x.states.join(''); if (partition !== 'customer' && [...st].filter(c => c === 'o').length !== x.opened) say(x.q.id + ': the drawing disagrees with the count');
      if (!x.opened || !(x.seconds > 0)) say(x.q.id + ': nothing was opened');
      if (S.run({ ...set, sort: 'none' }, [x.q]).results[0].opened < x.opened) say(x.q.id + ': sorting opened more files');
      if (format === 'csv' && !x.q.merge && S.run({ ...set, format: 'parquet' }, [x.q]).results[0].mb > x.mb) say(x.q.id + ': parquet read more than csv');
    });
    if (one({ cols: 4 }).opened < one({ cols: 4, days: [3, 5] }).opened) say('a filter opened more files');
  }
  // ---- 3. exercises
  DE_STORES.forEach(c => {
    const say = m => bad.push(c.id + ': ' + m), go = fix => { const by = Object.fromEntries(S.run({ ...c.start, ...fix }, c.queries).results.map(r => [r.q.id, r])); return c.goals.map(g => [g.label, g.ok(by), g.show(by)]); };
    if (go({}).every(g => g[1])) say('the start already meets every goal'); if (!go(c.fix).every(g => g[1])) say('the answer misses a goal ' + JSON.stringify(go(c.fix))); if (go(c.trap.set).every(g => g[1])) say('the tempting choice works');
    if (c.hints.length !== 3 || !c.explain || !c.say || !c.trap.why || c.diagnose.options.length !== 3) say('something is missing');
    [c.fix, c.trap.set].forEach(s => Object.entries(s).forEach(([k, v]) => { if (!c.knobs.includes(k) || !opts(k).includes(v)) say(`${k}=${v} is not on offer`); }));
    c.knobs.forEach(k => { if (!opts(k).includes({ ...S.DEFAULTS, ...c.start }[k])) say(k + ' starts outside its options'); });
  });
  const table = DE_STORES.map(c => [c.id, ...['start', 'fix', 'trap'].map(w => S.run({ ...c.start, ...(w === 'fix' ? c.fix : w === 'trap' ? c.trap.set : {}) }, c.queries).results.map(r => `${r.opened}f ${DE_STORE_SHOW.size(r.mb)} ${DE_STORE_SHOW.time(r.seconds)}`).join(' | '))]);
  return { bad, real, rules, n: DE_STORES.length, lessons: DE_STORES.map(c => c.lesson), table };
}"""


def main():
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
        for f in ("store-sim.js", "store-data.js"):
            page.add_script_tag(path=str(ROOT / "js/labs" / f))
        result = page.evaluate(CHECK)
        browser.close()
    failures += result["bad"]
    lessons = "".join(f.read_text(encoding="utf-8") for f in (ROOT / "js/lessons").rglob("*.js"))
    failures += [f"unknown lesson {x}" for x in result["lessons"] if f"'{x}'" not in lessons]

    print(f"storage lab: {result['real']} queries compared with a real table, {result['rules']} layouts, {result['n']} exercises")
    for name, start, fix, trap in result["table"]:
        print(f"  {name}\n    start {start}\n    fix   {fix}\n    trap  {trap}")
    if failures:
        print(f"\nFAILED ({len(failures)})")
        for f in failures[:25]:
            print(f" - {f[:400]}")
        return 1
    print("All storage lab checks pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
