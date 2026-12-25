"""Practice page checks: uses the labs the way a learner does, in a real browser. Run by CI on every pull request.

    python tools/ci/practice.py

SQL lab: solve a challenge by typing, see a wrong answer explained, spend hints, answer the "Ask me first" questions,
walk every step of every solution, and check that progress survives a reload.
Pipeline lab: every incident fails, gets diagnosed, refuses the tempting fix, and is solved with the controls on the page.
Modeling lab: every exercise by mouse, one by keyboard and one by dragging; wrong columns explained, the answer accepted.
Storage lab: every exercise runs, gets diagnosed, refuses the tempting choice and accepts the answer.
Mixed practice: every question can be built and has one right answer, sessions are varied, misses come back first.
Mock interview: every query is checked, a whole interview is taken and graded, and one survives a reload.
Exits non-zero if anything fails.
"""
import sys

from playwright.sync_api import sync_playwright

from check import BASE, start_server


def landing(page, expect):
    """One exercise in front; the labs stay folded until the learner opens them, and then stay open."""
    first = page.get_attribute(".pr-next a.primary", "href")
    expect(page.locator(".pr-next a").count() == 1 and not page.is_visible(".pr-lab"), "one exercise is in front")
    page.click("[data-other]")
    other = page.get_attribute(".pr-next a.primary", "href")
    expect(other.split("/")[2] != first.split("/")[2], "Something else offers another kind of exercise")
    page.click(".pr-next a.primary")
    page.wait_for_selector(".backbar")
    expect(page.url.endswith(other), "Start opens the exercise")
    page.goto(f"{BASE}/#/practice")
    page.click(".pr-all summary")
    page.wait_for_timeout(100)
    page.reload()
    page.wait_for_selector(".pr-lab")
    expect(page.locator(".pr-lab:visible").count() == page.evaluate("DE_LABS.length"), "every lab is on the list")


def sql_lab(page, expect):
    def open_(item):
        page.goto(f"{BASE}/#/practice/sql/{item}")
        page.wait_for_selector(".sq-in")

    def run(sql):
        page.fill(".sq-in", sql)
        page.press(".sq-in", "Control+Enter")
        return page.inner_text(".sq-verdict") if page.is_visible(".sq-verdict") else ""

    challenges = page.evaluate("DE_SQL.challenges")
    c = next(x for x in challenges if x["id"] == "never-ordered")
    open_(c["id"])
    expect("not in" in c["trap"]["sql"].lower() and "Not yet" in run(c["trap"]["sql"]), "a wrong answer says Not yet")
    expect("NOT EXISTS" in page.inner_text(".sq-verdict"), "the NOT IN trap shows its warning")
    expect("no table called" in run("SELECT * FROM nowhere"), "an unknown table is explained")
    expect(page.locator(".sq-hl .bad").count() == 1, "the error is underlined")
    for _ in range(3):
        page.click('[data-a="hint"]')
    expect(page.locator(".sq-hints li").count() == 3 and page.locator(".sq-sol").count() == 0, "three hints come before the solution")
    expect("Correct" in run(c["sol"]), "the solution is accepted")
    page.click('[data-a="trap"]')
    expect(page.locator(".sq-trap").count() == 1, "the usual mistake can be watched")
    page.reload()
    page.goto(f"{BASE}/#/practice/sql")
    expect(page.locator(".pr-track a.done").count() == 1, "a solved challenge stays solved after a reload")

    # passes on the visible rows only: caught by the second set of data
    open_("top-three")
    expect("wrong on others" in run("SELECT id, amount FROM orders WHERE id IN (108, 103, 106) ORDER BY amount DESC"), "a typed-in answer is caught")

    # every solution: accepted, and every step draws
    for c in challenges:
        open_(c["id"])
        expect("Correct" in run(c["sol"]), f"{c['id']}: the solution is accepted")
        n = page.locator(".sq-chip").count()
        empty = page.evaluate("""() => [...document.querySelectorAll('.sq-chip')].filter(b => { b.click(); return !document.querySelector('.sq-view .sq-t') || !document.querySelector('.sq-say').textContent.trim(); }).length""")
        expect(n >= 3 and empty == 0, f"{c['id']}: every step shows a table and a sentence")
    page.goto(f"{BASE}/#/practice")
    expect(f"{len(challenges)} of {len(challenges)} solved" in page.inner_text('.pr-lab[href$="sql"]'), "the Practice page counts solved challenges")

    # predict first
    open_("free")
    page.check(".sq-toggle input")
    chips = page.locator(".sq-chip")
    where = next(i for i in range(chips.count()) if "WHERE" in chips.nth(i).inner_text())
    chips.nth(where).click()
    expect(page.locator(".sq-ask .btn").count() >= 3 and page.locator(".sq-view .sq-t").count() == 0, "Ask me first hides the answer")
    page.click('.sq-ask .btn[data-n="10"]')
    expect("Yes, 10" in page.inner_text(".sq-guess"), "a right guess is confirmed")


def pipeline_lab(page, expect):
    knobs = page.evaluate("DE_PIPE_KNOBS")
    pipes = page.evaluate("DE_PIPES.map(c => ({ id: c.id, start: c.start, fix: c.fix, trap: c.trap.set, right: c.diagnose.right }))")

    def apply(settings):
        for k, v in settings.items():
            i = next(i for i, o in enumerate(knobs[k]["options"]) if o[0] == v and type(o[0]) is type(v))
            page.click(f'[data-k="{k}"][data-i="{i}"]')
        page.click('[data-a="run"]')   # DE_CALM: the run ends at once

    for c in pipes:
        page.goto(f"{BASE}/#/practice/pipeline/{c['id']}")
        page.wait_for_selector('.pp-lab [data-a="pause"]')
        expect(not page.is_visible(".pp-ask") and not page.is_visible(".pp-fix"), f"{c['id']}: nothing is given away before the run")
        page.click('[data-a="end"]')
        expect(page.is_visible(".pp-ask") and not page.is_visible(".pp-fix"), f"{c['id']}: the diagnosis comes before the controls")
        expect(page.locator(".pp-goals .no").count() >= 1, f"{c['id']}: a goal is missed at the start")
        expect(page.locator(".pp-story li").count() >= 1, f"{c['id']}: what happened is told in words")
        page.click(f'[data-d="{c["right"]}"]')
        expect("Yes." in page.inner_text(".pp-why"), f"{c['id']}: the right diagnosis is confirmed")
        apply(c["trap"])
        expect("Not yet" in page.inner_text(".sq-verdict"), f"{c['id']}: the tempting fix is refused")
        page.click('[data-a="reset"]')
        apply(c["fix"])
        expect("Fixed" in page.inner_text(".sq-verdict") and page.locator(".pp-goals .no").count() == 0, f"{c['id']}: the fix is accepted")
        drawn = page.evaluate("() => { const c = document.querySelector('.pp-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 0; return n; }")
        expect(drawn > 5000, f"{c['id']}: the pipeline is drawn")

    page.goto(f"{BASE}/#/practice/pipeline/{pipes[0]['id']}")
    page.click('[data-a="end"]')
    page.click(f'[data-d="{pipes[0]["right"]}"]')
    for _ in range(4):
        page.click('[data-a="hint"]')
    expect(page.locator(".sq-hints li").count() == 3 and page.locator(".pp-fix .sq-sol").count() == 1, "three hints, then the fix")
    page.reload()
    page.goto(f"{BASE}/#/practice")
    expect(f"{len(pipes)} of {len(pipes)} fixed" in page.inner_text('.pr-lab[href$="pipeline"]'), "fixed incidents stay fixed after a reload")


def model_lab(page, expect):
    models = page.evaluate("DE_MODELS.map(x => ({ id: x.id, right: x.grain.right, tables: x.tables.map(t => t.id), want: x.cards ? Object.fromEntries(x.cards.map((c, i) => [i, c[1]])) : x.place, cards: !!x.cards }))")

    def open_(x):
        page.goto(f"{BASE}/#/practice/model/{x['id']}")
        page.wait_for_selector(f'.md-lab [data-g="{x["right"]}"]')

    def put(k, t):
        page.click(f'[data-c="{k}"]')
        page.click(f'[data-drop="{t}"]')

    for x in models:
        open_(x)
        expect(not page.is_visible(".md-work"), f"{x['id']}: the first question comes first")
        page.click(f'[data-g="{(x["right"] + 1) % 3}"]')
        expect("Not quite" in page.inner_text(".pp-why") and not page.is_visible(".md-work"), f"{x['id']}: a wrong first answer is explained")
        page.click(f'[data-g="{x["right"]}"]')
        page.click('[data-a="check"]')
        expect("Not finished" in page.inner_text(".sq-verdict"), f"{x['id']}: an empty model is not checked")
        for k in x["want"]:
            put(k, x["tables"][0])
        page.click('[data-a="check"]')
        wrong = sum(t != x["tables"][0] for t in x["want"].values())
        expect(page.locator(".md-why li").count() == wrong == page.locator(".md-chip.no").count(), f"{x['id']}: every wrong column gets a reason")
        for k, t in x["want"].items():
            if t != x["tables"][0]:
                put(k, t)
        page.click('[data-a="check"]')
        expect("That is the model" in page.inner_text(".sq-verdict"), f"{x['id']}: the right model is accepted")
        if not x["cards"]:
            expect(page.locator(".md-t .sq-t").count() == len(x["tables"]), f"{x['id']}: every table is filled")
            a, b = (page.locator(".md-rep .sq-t tbody").nth(i).inner_text() for i in (0, 1))
            expect(a == b and a.strip() != "", f"{x['id']}: both reports agree on screen")

    x = models[0]   # the whole exercise with the keyboard
    open_(x)
    page.focus(f'[data-g="{x["right"]}"]')
    page.keyboard.press("Enter")
    for k, t in x["want"].items():
        page.focus(f'[data-c="{k}"]')
        page.keyboard.press("Enter")
        page.focus(f'[data-drop="{t}"]')
        page.keyboard.press("Enter")
    page.focus('[data-a="check"]')
    page.keyboard.press("Enter")
    expect("That is the model" in page.inner_text(".sq-verdict"), "the modeling lab works with the keyboard alone")

    x = models[1]   # dragging, and the answer button
    open_(x)
    page.reload()
    page.click(f'[data-g="{x["right"]}"]')
    k, t = next(iter(x["want"].items()))
    page.drag_and_drop(f'[data-c="{k}"]', f'[data-t="{t}"]')
    expect(page.locator(f'[data-t="{t}"] [data-c="{k}"]').count() == 1, "a column can be dragged into its table")
    for _ in range(4):
        page.click('[data-a="hint"]')
    expect(page.locator(".sq-hints li").count() == 3 and page.locator(".md-tray [data-c]").count() == 0, "three hints, then the answer")
    page.goto(f"{BASE}/#/practice")
    expect(f"{len(models)} of {len(models)} solved" in page.inner_text('.pr-lab[href$="model"]'), "solved exercises stay solved after a reload")


def storage_lab(page, expect):
    knobs = page.evaluate("DE_STORE_KNOBS")
    stores = page.evaluate("DE_STORES.map(c => ({ id: c.id, fix: c.fix, trap: c.trap.set, right: c.diagnose.right, queries: c.queries.length }))")

    def apply(settings):
        for k, v in settings.items():
            i = next(i for i, o in enumerate(knobs[k]["options"]) if o[0] == v and type(o[0]) is type(v))
            page.click(f'[data-k="{k}"][data-i="{i}"]')
        page.click('[data-a="run"]')   # DE_CALM: the scan ends at once

    for c in stores:
        page.goto(f"{BASE}/#/practice/storage/{c['id']}")
        page.wait_for_selector(".st-lab .pp-first button")
        expect(not page.is_visible(".pp-ask") and not page.is_visible(".pp-fix"), f"{c['id']}: nothing is given away before the run")
        page.click('[data-a="watch"]')
        expect(page.is_visible(".pp-ask") and not page.is_visible(".pp-fix"), f"{c['id']}: the diagnosis comes before the controls")
        expect(page.locator(".pp-goals .no").count() >= 1, f"{c['id']}: a goal is missed at the start")
        page.click(f'[data-d="{(c["right"] + 1) % 3}"]')
        expect("Not quite" in page.inner_text(".pp-why"), f"{c['id']}: a wrong diagnosis is explained")
        apply(c["trap"])
        expect("Not yet" in page.inner_text(".sq-verdict"), f"{c['id']}: the tempting choice is refused")
        page.click('[data-a="reset"]')
        apply(c["fix"])
        expect("That layout works" in page.inner_text(".sq-verdict") and page.locator(".pp-goals .no").count() == 0, f"{c['id']}: the answer is accepted")
        expect(page.locator(".st-q").count() == c["queries"], f"{c['id']}: every query has its numbers")
        for i in range(c["queries"]):
            page.click(f'[data-q="{i}"]')
            drawn = page.evaluate("() => { const c = document.querySelector('.st-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 0; return n; }")
            expect(drawn > 3000 and page.get_attribute(f'[data-q="{i}"]', "aria-pressed") == "true", f"{c['id']}: the files of query {i + 1} are drawn")
    page.goto(f"{BASE}/#/practice/storage/{stores[0]['id']}")
    page.reload()
    page.click('[data-a="watch"]')
    page.click(f'[data-d="{stores[0]["right"]}"]')
    for _ in range(4):
        page.click('[data-a="hint"]')
    expect(page.locator(".sq-hints li").count() == 3 and page.locator(".pp-fix .sq-sol").count() == 1, "storage: three hints, then the answer")
    page.goto(f"{BASE}/#/practice")
    expect(f"{len(stores)} of {len(stores)} solved" in page.inner_text('.pr-lab[href$="storage"]'), "storage exercises stay solved after a reload")


MIX = """() => {
  const L = DE_LESSONS, bad = [], keys = DEMix.keys(L), text = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.trim(); };
  if (new Set(keys).size !== keys.length) bad.push('a key is used twice');
  for (const k of keys) {
    const x = DEMix.item(k, L), say = m => bad.push(k + ': ' + m), o = x.options.map(text);
    if (o.length < 2 || !(x.right in o)) say('no right option'); if (new Set(o).size !== o.length) say('two options are the same: ' + o.join(' / '));
    if (['pipeline', 'storage'].includes(x.kind) && o.length !== 4) say(`has ${o.length} options, not 4`);
    o.forEach((_, p) => { const w = text(x.why(p)); if (!w || /undefined|NaN|null/.test(w)) say('no reason for option ' + p + ': ' + w); });
    if (/undefined|[[]object/.test(x.q + x.from + (x.lead || '') + (x.note || ''))) say('broken text');
  }
  let seed = 5; const r = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, kind = k => k.split(':')[0], want = DEMix.SHARE;
  for (let i = 0; i < 400; i++) {
    const s = DEMix.pick(10, L, () => 0, r), n = {}; s.forEach(k => { n[kind(k)] = (n[kind(k)] || 0) + 1; });
    if (s.length !== 10 || new Set(s).size !== 10) bad.push('a session has the wrong size'); if (Object.keys(want).some(k => n[k] !== want[k])) bad.push('wrong mix ' + JSON.stringify(n));
    if (s.some((k, j) => j && kind(k) === kind(s[j - 1]))) bad.push('two of a kind in a row ' + s.join(' '));
  }
  const miss = keys.find(k => k.startsWith('sql:')); if (!DEMix.pick(10, L, k => k === miss ? 6 : 0, r).includes(miss)) bad.push('a missed question does not come first');
  return { bad, n: keys.length };
}"""


def mixed(page, expect):
    built = page.evaluate(MIX)
    expect(built["n"] > 200 and not built["bad"], f"mixed practice questions: {built['bad'][:6]}")
    page.goto(f"{BASE}/#/practice/mix")
    page.click('[data-a="go"]')
    missed = set()
    for i in range(10):
        page.wait_for_selector(".mx-q")
        expect(f"{i + 1} of 10" in page.inner_text(".mk-n") and page.locator(".mx-why a").count() == 0, "the topic is not named before the answer")
        key = page.evaluate("""() => { const t = e => e.textContent.trim(), q = t(document.querySelector('.mx-q')), o = [...document.querySelectorAll('[data-o]')].sort((a, b) => a.dataset.o - b.dataset.o).map(t).join('|'), lead = document.querySelector('.mx-lead'), tx = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent.trim(); };
          return DEMix.keys(DE_LESSONS).find(k => { const x = DEMix.item(k, DE_LESSONS); return tx(x.q) === q && x.options.map(tx).join('|') === o && tx(x.lead) === (lead ? t(lead) : ''); }); }""")
        right = page.evaluate("k => DEMix.item(k, DE_LESSONS).right", key)
        pick = right if i % 3 else next(n for n in (0, 1) if n != right)
        if pick != right:
            missed.add(key)
        page.click(f'[data-o="{pick}"]')
        expect(("Yes." if pick == right else "Not quite.") in page.inner_text(".mx-why") and page.locator("[data-o].right").count() == 1, f"{key}: the answer is graded")
        if key.startswith("sql:"):
            expect(page.locator(".mx-why .mk-two > div").count() == 2, f"{key}: both results are shown")
        page.click('[data-a="next"]')
    expect("6 of 10 right" in page.inner_text("h1") and page.locator(".pr-track li").count() == 4, "the result counts right and missed answers")
    saved = page.evaluate("() => { const q = JSON.parse(localStorage.getItem('dea.cards') || '{}'), m = JSON.parse(localStorage.getItem('dea.mixCards') || '{}'); return [...Object.entries(q).map(([k, c]) => ['quiz:' + k, c]), ...Object.entries(m)].filter(([k, c]) => c.lapses || c.due - c.last < 6e5).map(([k]) => k); }")
    expect(missed <= set(saved), f"missed questions are saved to come back: {missed - set(saved)}")


def single(page, expect):
    """One question at a time: answer, compare with a good answer, then the follow-up; it is remembered and comes back."""
    page.goto(f"{BASE}/#/practice/mock")
    page.wait_for_selector(".mk-now")
    expect(page.locator(".pr-page .btn.primary").count() == 1 and not page.locator(".mk-qs").first.is_visible(), "the page asks for one thing: answer this question")
    page.click(".mk-now .btn")
    page.wait_for_selector(".mk-one .mk-in")
    first = page.inner_text("h1")
    expect(not page.locator(".mk-tick").count() and not page.locator(".mk-clock").count(), "you answer before you see the points, without a clock")
    page.fill(".mk-in", "notes <a>")
    page.click('[data-a="said"]')
    expect("notes <a>" in page.inner_text(".mk-mine") and not page.locator(".mk-good").is_visible(), "your notes stay, and the good answer waits until you ask")
    n = page.locator(".mk-tick").count()
    page.locator(".mk-tick input").first.check()
    page.click('[data-a="good"]')
    expect(page.locator(".mk-good").is_visible(), "a good answer shows")
    page.click('[data-a="good"]')
    page.wait_for_selector(".mk-next")
    expect(not page.locator(".mk-end").is_visible(), "the follow-up is asked before it is answered")
    page.click('[data-a="reply"]')
    expect(f"1 of {n}" in page.inner_text(".mk-end h2") and page.locator(".mk-end li").count() == n - 1 and page.locator(".mk-links a").count(), "what was left out is listed, with its lessons")
    page.click(".mk-end .btn.primary")
    page.wait_for_function("t => document.querySelector('h1') && document.querySelector('h1').textContent !== t", arg=first)
    page.goto(f"{BASE}/#/practice/mock/q-pipelines-3")   # a query: checked at once, on two sets of data
    page.wait_for_selector(".mk-in.code")
    page.click('[data-a="check"]')
    expect("Not yet" in page.inner_text(".mk-verdict"), "an unfinished query is not accepted")
    page.fill(".mk-in", page.evaluate("DE_MOCKS.find(x => x.id === 'pipelines').questions[2].sol"))
    page.click('[data-a="check"]')
    expect("Correct." in page.inner_text(".mk-verdict") and page.locator(".mk-one .btn.primary").count() == 1, "a right query is accepted, and the next step is one button")
    page.goto(f"{BASE}/#/practice/mock")
    page.wait_for_selector(".mk-now")
    expect("2 of" in page.inner_text(".mk-now .mk-n") and page.locator(".mk-qs .done").count() == 2, "answered questions are remembered")


def mock(page, expect):
    bad = page.evaluate("""() => { const bad = [], D = DE_SQL, lessons = new Set(DE_LESSONS.map(l => l.id));
      DE_MOCKS.forEach(x => { const say = m => bad.push(x.id + ': ' + m); if (x.questions.map(q => q.kind).join() !== 'explain,compare,sql,design') say('needs the four kinds in order');
        x.questions.forEach(q => {
          if (q.kind !== 'sql') { if (q.points.length < 4 || !q.model || !q.next.a) say(q.q + ' is not complete'); q.points.forEach(p => { if (!lessons.has(p[1])) say('unknown lesson ' + p[1]); }); if (q.model.split(' ').length > 125) say('the answer is too long to say: ' + q.q); return; }
          if (!lessons.has(q.lesson)) say('unknown lesson ' + q.lesson);
          const run = (s, db) => DESql.run(s, db), h = D.hidden(); if (!run(q.sol, D.db).rows.length) say('the query returns nothing');
          if (DESql.same(run(q.trap.sql, D.db), run(q.sol, D.db), q.ordered).ok && DESql.same(run(q.trap.sql, h), run(q.sol, h), q.ordered).ok) say('the usual mistake passes');
          try { if (DESql.same(run(q.start, D.db), run(q.sol, D.db), q.ordered).ok) say('the start already passes'); } catch (e) { /* an unfinished query may fail */ }
        }); });
      return bad; }""")
    expect(not bad, f"mock interviews: {bad[:6]}")
    bad = page.evaluate("""() => { const lessons = new Set(DE_LESSONS.map(l => l.id)), ids = DE_ASKS.map(q => q.id), bad = [];
      if (new Set(ids).size !== ids.length) bad.push('two questions share an id');
      DE_ASKS.forEach(q => { if (!DE_MOCK_KINDS[q.kind] || q.points.length < 4 || !q.model || !q.next.q || !q.next.a) bad.push(q.id + ' is not complete');
        if (q.points.some(p => !lessons.has(p[1]))) bad.push(q.id + ': unknown lesson'); if (q.model.split(' ').length > 125) bad.push(q.id + ': the answer is too long to say'); });
      return bad; }""")
    expect(not bad, f"single questions: {bad[:6]}")
    single(page, expect)
    mocks = page.evaluate("DE_MOCKS.map(x => ({ id: x.id, sol: x.questions[2].sol, trap: x.questions[2].trap.sql, points: x.questions.map(q => (q.points || []).length) }))")

    def take(m, sql):
        page.goto(f"{BASE}/#/practice/mock/{m['id']}")
        page.click('[data-a="start"]')
        for i in range(4):
            page.wait_for_function(f"document.querySelector('.mk-n') && document.querySelector('.mk-n').textContent.includes('Question {i + 1} of 4')")
            page.fill(".mk-in", sql if i == 2 else f"notes <{i}>")
            if i == 2:
                page.click('[data-a="run"]')
                expect(page.locator(".mk-out .sq-t").count() == 1 and "orrect" not in page.inner_text(".mk-out"), f"{m['id']}: running shows rows, not a verdict")
            page.click('[data-a="next"]')
        page.wait_for_selector(".mk-card")

    for m in mocks:   # everything ticked and a right query
        take(m, m["sol"])
        expect("Correct." in page.inner_text(".mk-verdict") and "notes <0>" in page.inner_text(".mk-mine >> nth=0"), f"{m['id']}: the query is checked and the notes are shown")
        for b in page.locator(".mk-tick input").all():
            b.check()
        page.click('[data-a="save"]')
        expect("100%" in page.inner_text("h1"), f"{m['id']}: full marks")
    m = mocks[3]   # the trap looks right on the visible rows, and one point is ticked
    take(m, m["trap"])
    expect("second set of data" in page.inner_text(".mk-verdict"), "a query that is right by luck is caught")
    page.locator(".mk-tick input").first.check()
    page.click('[data-a="save"]')
    expect("Last time it was 100%" in page.inner_text(".pr-lead") and page.locator(".mk-miss li").count() == sum(m["points"]), "what was left out is listed")
    page.click('[data-a="again"]')
    expect("You left out" in page.inner_text(".mk-was"), "the next attempt starts with what was missed")

    page.click('[data-a="start"]')   # a reload keeps the interview, and the clock runs over without stopping it
    page.fill(".mk-in", "half an answer")
    page.reload()
    page.click('[data-a="resume"]')
    expect(page.input_value(".mk-in") == "half an answer", "an interview survives a reload")
    page.evaluate("() => { const k = 'dea.mockRun', r = JSON.parse(localStorage.getItem(k)); r.used = [119.5]; localStorage.setItem(k, JSON.stringify(r)); location.hash = '#/practice/mock'; }")
    page.wait_for_selector(".pr-track")
    page.goto(f"{BASE}/#/practice/mock/{m['id']}")
    page.click('[data-a="resume"]')
    page.wait_for_function("document.querySelector('.mk-clock').textContent.includes('over')")
    expect("Time is up" in page.inner_text(".mk-up") and page.is_enabled('[data-a="next"]'), "time running out does not cut the answer off")
    page.click('[data-a="clock"]')
    expect(page.inner_text(".mk-clock") == "", "the clock can be hidden")


def review(page, expect):
    """Solved lab items come back on the Review page once their day arrives, and leave it when solved again."""
    page.goto(f"{BASE}/#/review")
    page.reload()
    page.wait_for_selector(".review")
    expect(page.locator(".review .pr-track").count() == 0, "nothing solved today is due yet")
    badge = page.locator('.topnav a[href="#/review"] .count')
    before = int(badge.inner_text()) if badge.count() else 0
    page.evaluate("""() => ['sqlCards', 'pipeCards', 'modelCards', 'storeCards', 'mockCards'].forEach(n => {
      const key = 'dea.' + n, all = JSON.parse(localStorage.getItem(key)); Object.values(all)[0].due = Date.now() - 1000; localStorage.setItem(key, JSON.stringify(all)); })""")
    page.reload()
    page.wait_for_selector(".review .pr-track")
    expect(not page.locator("#revBox .empty").count() and page.locator(".review .pr-track li").count() == 5, "one due item per lab shows in Review")
    expect(int(badge.inner_text()) == before + 5, "the Review count includes the labs")
    page.click('.review .pr-track a[href*="/pipeline/"]')
    page.wait_for_selector(".pp-lab")
    page.click('[data-a="end"]')
    page.click('[data-d="0"]')
    page.click('[data-k="sink"][data-i="1"]')
    page.click('[data-a="run"]')
    page.goto(f"{BASE}/#/review")
    page.wait_for_selector(".review")
    expect(page.locator(".review .pr-track li").count() == 4, "solving it again takes it off the list")


def animation(browser, expect, failures):
    """A run plays at a pace the eye can follow, also where Windows has its own animations off. It can be paused, and leaving the page stops it."""
    page = browser.new_page(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
    page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
    page.goto(f"{BASE}/#/practice/pipeline/too-much-revenue")
    page.click('[data-a="pause"]')
    page.wait_for_timeout(1000)
    expect(0 < int(page.input_value(".pp-time")) < 20, "a run does not jump to its end")
    page.wait_for_function("+document.querySelector('.pp-time').value > 8")
    page.click('[data-a="pause"]')
    at = page.input_value(".pp-time")
    page.wait_for_timeout(300)
    expect(page.input_value(".pp-time") == at and not page.is_visible(".pp-ask"), "pause holds the run")
    page.click('[data-a="speed"]')
    page.click('[data-a="pause"]')
    page.wait_for_function("!document.querySelector('.pp-ask').hidden", timeout=60_000)
    expect(page.locator(".pp-goals .no").count() == 1, "the run ends with a verdict on the goals")
    page.evaluate("document.querySelector('[data-a=run], [data-a=pause]').click()")
    page.evaluate("location.hash = '#/practice'")
    page.wait_for_selector(".pr-next a")
    page.wait_for_timeout(200)
    page.goto(f"{BASE}/#/practice/storage/one-day")
    page.click('[data-a="watch"]')
    expect(page.locator(".st-q").count() == 0, "the numbers wait for the scan")
    page.wait_for_selector(".st-q")
    page.click('.st-q')   # leave in the middle of a scan
    page.evaluate("location.hash = '#/practice'")
    page.wait_for_selector(".pr-next a")
    page.wait_for_timeout(200)
    page.close()


def main():
    failures, passed = [], [0]

    def expect(ok, what):
        if ok:
            passed[0] += 1
        else:
            failures.append(what)

    server = start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
            page.add_init_script("window.DE_CALM = true")   # js/app/motion.js: runs and scans end at once
            page.set_default_timeout(15_000)
            page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
            page.goto(f"{BASE}/#/practice")
            landing(page, expect)
            sql_lab(page, expect)
            pipeline_lab(page, expect)
            model_lab(page, expect)
            storage_lab(page, expect)
            mixed(page, expect)
            mock(page, expect)
            review(page, expect)
            animation(browser, expect, failures)
            browser.close()
    finally:
        server.shutdown()

    print(f"practice: {passed[0]} checks passed")
    if failures:
        print(f"\nFAILED ({len(failures)})")
        for f in failures:
            print(f" - {f}")
        return 1
    print("All practice checks pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
