"""Pipeline lab checks, run by CI on every pull request. No server needed, a few seconds.

    python tools/ci/pipeline.py

  1. Rules that must hold for any settings, tried on hundreds of random pipelines: no order disappears unexplained,
     commit-after never loses, commit-before never repeats, upsert never double counts, the same settings give the same run.
  2. Every incident: the starting settings fail, the solution passes, the solution uses only the controls on offer,
     and the tempting wrong fix fails.
Exits non-zero if anything fails.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
RUNS = 600

RULES = """runs => {
  let s = 42; const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, pick = a => a[Math.floor(r() * a.length)];
  const bad = [], saw = { lost: 0, dup: 0, late: 0, idle: 0 };
  for (let i = 0; i < runs; i++) {
    const c = { partitions: 1 + Math.floor(r() * 6), consumers: 1 + Math.floor(r() * 6), key: pick(['order', 'restaurant']), commit: pick(['before', 'after']), sink: pick(['append', 'upsert']),
      dlq: r() < .6, wait: pick([0, 10, 30]), windows: r() < .4, rate: .5 + r() * 2, spike: pick([0, 2, 3]), crash: pick([0, 40, 90, 150]), poison: pick([0, 0, 70]), late: pick([0, 0, .2]), hot: pick([.1, .6]), seed: 1 + i };
    const a = DEPipe.run(c), m = a.sum, say = x => bad.push(x + ' ' + JSON.stringify(c) + ' ' + JSON.stringify(m));
    saw.lost += m.lost; saw.dup += m.duplicates; saw.late += m.dropped; saw.idle += m.idle;
    if (JSON.stringify(DEPipe.run(c).sum) !== JSON.stringify(m)) say('not repeatable');
    if (m.rows + m.lost + m.dropped + m.missing !== m.orders) say('orders do not add up');
    if (m.missing > m.left) say('an order vanished without a reason');
    if (c.commit === 'after' && m.lost) say('commit after the write lost an order');
    if (c.commit === 'before' && m.replayed) say('commit before the write repeated an order');
    if (c.sink === 'upsert' && m.duplicates) say('upsert counted twice');
    if (!c.crash && (m.lost || m.replayed)) say('no crash, but orders were lost or repeated');
    if (!c.windows && m.dropped) say('dropped a late order without windows');
    if (m.warehouse > m.truth && !m.duplicates) say('too much revenue without duplicates');
    if (m.lost + m.dropped + m.missing + m.duplicates === 0 && m.warehouse !== m.truth) say('clean run, wrong revenue');
    if (!c.crash && c.consumers > c.partitions && m.idle < c.consumers - c.partitions) say('a consumer without a partition did work');
    a.frames.forEach(f => { if (f.lag.some(x => x < 0) || f.committed.some((x, p) => x > f.size[p])) say('an offset is past the end of its log'); });
    a.logs.forEach((l, p) => l.forEach(o => { if ((c.key === 'order' ? o.id : o.rest) % c.partitions !== p) say('an order is in the wrong partition'); }));
    if (c.windows) { const lo = DEPipe.run({ ...c, wait: 0 }).sum, hi = DEPipe.run({ ...c, wait: 60 }).sum; if (hi.dropped > lo.dropped) say('waiting longer dropped more'); }
  }
  for (const [k, v] of Object.entries(saw)) if (!v) bad.push('the random runs never produced: ' + k);
  return bad;
}"""

INCIDENTS = """() => DE_PIPES.map(c => {
  const go = fix => { const r = DEPipe.run({ ...c.world, ...c.start, ...fix }); return c.goals.map(g => [g.label, g.ok(r.sum)]); };
  const opts = k => (DE_PIPE_KNOBS[k].options || []).map(o => o[0]);
  return { id: c.id, start: go({}), fix: go(c.fix), trap: go(c.trap.set), hints: c.hints.length, lesson: c.lesson, say: !!c.say && !!c.explain, options: c.diagnose.options.length, right: c.diagnose.right,
    off: [c.fix, c.trap.set].flatMap(s => Object.entries(s)).filter(([k, v]) => !c.knobs.includes(k) || !opts(k).includes(v)).map(x => x.join('=')),
    unset: c.knobs.filter(k => !opts(k).includes({ ...DEPipe.DEFAULTS, ...c.world, ...c.start }[k])) };
})"""


def main():
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
        for f in ("pipe-sim.js", "pipe-data.js"):
            page.add_script_tag(path=str(ROOT / "js/labs" / f))
        failures += page.evaluate(RULES, RUNS)
        incidents = page.evaluate(INCIDENTS)
        browser.close()

    lessons = "".join(f.read_text(encoding="utf-8") for f in (ROOT / "js/lessons").rglob("*.js"))
    for c in incidents:
        if all(ok for _, ok in c["start"]):
            failures.append(f"{c['id']}: nothing is wrong at the start")
        if not all(ok for _, ok in c["fix"]):
            failures.append(f"{c['id']}: the solution misses {[g for g, ok in c['fix'] if not ok]}")
        if all(ok for _, ok in c["trap"]):
            failures.append(f"{c['id']}: the tempting wrong fix works")
        if c["off"] or c["unset"]:
            failures.append(f"{c['id']}: uses settings the learner cannot choose: {c['off']} {c['unset']}")
        if c["hints"] != 3 or not c["say"] or f"'{c['lesson']}'" not in lessons or not 0 <= c["right"] < c["options"]:
            failures.append(f"{c['id']}: needs three hints, an explanation, a spoken answer, a diagnosis and a known lesson")

    print(f"pipeline lab: {RUNS} random pipelines, {len(incidents)} incidents")
    if failures:
        print(f"\nFAILED ({len(failures)})")
        for f in failures[:25]:
            print(f" - {f[:700]}")
        return 1
    print("All pipeline lab checks pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
