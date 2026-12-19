"""Practice page checks: uses the labs the way a learner does, in a real browser. Run by CI on every pull request.

    python tools/ci/practice.py

SQL lab: solve a challenge by typing, see a wrong answer explained, spend hints, answer the "Ask me first" questions,
walk every step of every solution, and check that progress survives a reload.
Pipeline lab: every incident fails, gets diagnosed, refuses the tempting fix, and is solved with the controls on the page.
Modeling lab: every exercise by mouse, one by keyboard and one by dragging; wrong columns explained, the answer accepted.
Exits non-zero if anything fails.
"""
import sys

from playwright.sync_api import sync_playwright

from check import BASE, start_server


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
    expect(f"{len(challenges)} of {len(challenges)} solved" in page.inner_text(".pr-labs"), "the Practice page counts solved challenges")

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
        page.click('[data-a="run"]')   # reduced motion: the run ends at once

    for c in pipes:
        page.goto(f"{BASE}/#/practice/pipeline/{c['id']}")
        page.wait_for_selector(".pp-first button")
        expect(not page.is_visible(".pp-ask") and not page.is_visible(".pp-fix"), f"{c['id']}: nothing is given away before the run")
        page.click('[data-a="watch"]')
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
    expect(f"{len(pipes)} of {len(pipes)} fixed" in page.inner_text(".pr-labs"), "fixed incidents stay fixed after a reload")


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


def review(page, expect):
    """Solved lab items come back on the Review page once their day arrives, and leave it when solved again."""
    page.goto(f"{BASE}/#/review")
    page.reload()
    page.wait_for_selector(".review")
    expect(page.locator(".review .pr-track").count() == 0, "nothing solved today is due yet")
    badge = page.locator('.topnav a[href="#/review"] .count')
    before = int(badge.inner_text()) if badge.count() else 0
    page.evaluate("""() => ['sqlCards', 'pipeCards', 'modelCards'].forEach(n => {
      const key = 'dea.' + n, all = JSON.parse(localStorage.getItem(key)); Object.values(all)[0].due = Date.now() - 1000; localStorage.setItem(key, JSON.stringify(all)); })""")
    page.reload()
    page.wait_for_selector(".review .pr-track")
    expect(not page.locator("#revBox .empty").count() and page.locator(".review .pr-track li").count() == 3, "one due item per lab shows in Review")
    expect(int(badge.inner_text()) == before + 3, "the Review count includes the labs")
    page.click('.review .pr-track a[href*="/pipeline/"]')
    page.wait_for_selector(".pp-lab")
    page.click('[data-a="watch"]')
    page.click('[data-d="0"]')
    page.click('[data-k="sink"][data-i="1"]')
    page.click('[data-a="run"]')
    page.goto(f"{BASE}/#/review")
    page.wait_for_selector(".review")
    expect(page.locator(".review .pr-track li").count() == 2, "solving it again takes it off the list")


def animation(browser, expect, failures):
    """With motion on, a run plays by itself, can be paused, and leaving the page stops it."""
    page = browser.new_page(viewport={"width": 1280, "height": 900}, reduced_motion="no-preference")
    page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
    page.goto(f"{BASE}/#/practice/pipeline/too-much-revenue")
    page.click('[data-a="watch"]')
    page.wait_for_function("+document.querySelector('.pp-time').value > 8")
    page.click('[data-a="pause"]')
    at = page.input_value(".pp-time")
    page.wait_for_timeout(300)
    expect(page.input_value(".pp-time") == at and not page.is_visible(".pp-ask"), "pause holds the run")
    page.click('[data-a="speed"]')
    page.click('[data-a="pause"]')
    page.wait_for_function("!document.querySelector('.pp-ask').hidden", timeout=30_000)
    expect(page.locator(".pp-goals .no").count() == 1, "the run ends with a verdict on the goals")
    page.evaluate("document.querySelector('[data-a=pause]').click()")
    page.evaluate("location.hash = '#/practice'")
    page.wait_for_selector(".pr-lab")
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
            page.set_default_timeout(15_000)
            page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
            page.goto(f"{BASE}/#/practice")
            page.wait_for_selector(".pr-lab")
            sql_lab(page, expect)
            pipeline_lab(page, expect)
            model_lab(page, expect)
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
