"""The learner's own record: today's list, weak spots, recall, the chatbot prompt, backup and Connections. Run by CI.

    python tools/ci/coach.py

Plays learners with a known history in a real browser and checks what the app concludes from it. A saved file must bring
everything back on another browser, must never remove what is already there, and a bad file must change nothing.
Exits non-zero if anything fails.
"""
import json
import pathlib
import sys
import tempfile

from playwright.sync_api import sync_playwright

from check import BASE, start_server

# a history: [lesson, question, right, days ago]
WRITE = """rows => { const D = 864e5, now = Date.now(), cards = {}, log = rows.map(([id, q, ok, ago]) => [now - ago * D, id, q, ok]).sort((a, b) => a[0] - b[0]);
  log.forEach(([t, id, q, ok]) => { const k = id + ':' + q; cards[k] = FSRS.review(cards[k], ok ? 3 : 1, t); });
  localStorage.setItem('dea.log', JSON.stringify(log)); localStorage.setItem('dea.cards', JSON.stringify(cards)); }"""


def fresh(page, rows=(), done=()):
    page.goto(f"{BASE}/#/review")
    page.evaluate("localStorage.clear()")
    page.evaluate(WRITE, list(rows))
    page.evaluate("d => localStorage.setItem('dea.done', JSON.stringify(d))", list(done))
    page.goto("about:blank")


def home(page):
    page.goto("about:blank")
    page.goto(f"{BASE}/#/")
    page.wait_for_selector(".today")


def todays_list(page, expect):
    fresh(page)
    home(page)
    expect(page.locator(".today-list").count() == 0 and page.locator(".today .btn.primary").count() == 1, "a new learner gets a welcome with one clear start")

    # wrong on slowly changing dimensions, and never looked at the star schema it builds on
    fresh(page, [["scd", 0, 0, 1], ["scd", 1, 0, 1], ["scd", 2, 1, 1], ["oltp-olap", 0, 1, 12]], ["scd", "oltp-olap"])
    home(page)
    items = page.evaluate("JSON.parse(localStorage.getItem('dea.today')).items")
    kinds = [x["k"] for x in items]
    expect(kinds[0] == "review" and items[0]["n"] == 3, f"what is due comes first: {items[0]}")
    root = next((x for x in items if x["k"] == "root"), None)
    expect(root and root["id"] == "star-schema" and "2 questions" in root["why"], f"a miss leads to the idea underneath: {root}")
    expect("lesson" in kinds and len(items) == 4, "the next lesson and an exercise follow")
    expect(page.locator(".today-list .done").count() == 0, "nothing is ticked yet")
    hrefs = page.evaluate("[...document.querySelectorAll('.today-list a')].map(a => a.getAttribute('href'))")
    for h in hrefs:
        page.goto(f"{BASE}/{h}")
        page.wait_for_selector("#main")
        expect(page.evaluate("location.hash") == h, f"{h} opens")
    home(page)
    expect(page.locator(".today-list .done").count() == 0, "opening a new lesson does not finish it")
    page.evaluate("localStorage.setItem('dea.done', JSON.stringify(['scd', 'oltp-olap', 'star-schema']))")
    home(page)
    expect(page.locator(".today-list .done").count() == 1, "finishing the idea underneath ticks it off")
    ex = next(x for x in items if x["k"] in ("do", "links"))
    key = ex.get("cards", "linkCards")
    page.evaluate("([key, id]) => localStorage.setItem('dea.' + key, JSON.stringify({ [id]: FSRS.review(null, 3) }))", [key, ex.get("id", "x")])
    home(page)
    expect(page.evaluate("JSON.parse(localStorage.getItem('dea.today')).items") == items, "the list stays the same all day")

    # everything done: the list says so and offers another round
    page.evaluate("() => { const t = JSON.parse(localStorage.getItem('dea.today')); t.items = t.items.filter(x => x.k === 'root'); localStorage.setItem('dea.today', JSON.stringify(t)); }")
    home(page)
    page.click("#moreToday")
    page.wait_for_selector(".today .btn.primary")
    expect(len(page.evaluate("JSON.parse(localStorage.getItem('dea.today')).items")) > 1, "another round makes a new list")
    page.evaluate("() => { const t = JSON.parse(localStorage.getItem('dea.today')); t.day = '2020-1-1'; localStorage.setItem('dea.today', JSON.stringify(t)); }")
    home(page)
    expect(page.evaluate("JSON.parse(localStorage.getItem('dea.today')).day") != "2020-1-1", "a new day makes a new list")


def numbers(page, expect):
    rows = [["kafka", q, 1, 9] for q in range(3)] + [["kafka", 0, 1, 5], ["kafka", 1, 0, 5], ["kafka", 2, 1, 5], ["kafka", 0, 1, 4.9], ["kafka", 0, 1, 2], ["kafka", 1, 1, 2]]
    fresh(page, rows, ["kafka"])
    page.goto(f"{BASE}/#/progress")
    page.wait_for_selector(".pg")
    expect("4 of 5" in page.inner_text(".pg-big"), "recall counts only answers after a night or more")   # the one at 4.9 days came two hours later
    expect("None right now" in page.inner_text(".pg"), "a miss that was repaired is no weak spot")
    fresh(page, [["kafka", 0, 1, 1]])
    page.goto(f"{BASE}/#/progress")
    page.wait_for_selector(".pg")
    expect("Not enough answers yet" in page.inner_text(".pg"), "no number is shown before there is one")


def chatbot(page, expect):
    fresh(page, [["kafka", 0, 0, 1], ["scd", 1, 1, 1]], ["kafka"])
    page.goto(f"{BASE}/#/progress")
    page.wait_for_selector(".pg")
    page.click('[data-a="copy"]')
    page.wait_for_selector("#toast.show")
    text = page.evaluate("navigator.clipboard.readText()")
    text = text.replace("\r\n", "\n")   # the Windows clipboard changes line ends
    q = page.evaluate("DE_LESSONS.find(l => l.id === 'kafka').quiz[0]")
    expect(q["q"][:40] in text and q["why"][:30] in text and "Never give the answer" in text, "the prompt carries the missed question, its answer and the rules")
    expect(text == page.evaluate("document.querySelector('.pg-text pre').textContent"), "what is copied is what is shown")
    page.goto(f"{BASE}/#/lesson/star-schema/interview")
    page.click("#askBot")
    page.wait_for_function("() => navigator.clipboard.readText().then(t => t.startsWith('Interview me'))")
    text = page.evaluate("navigator.clipboard.readText()")
    expect("</" not in text and text.count("- Q:") == page.evaluate("DE_LESSONS.find(l => l.id === 'star-schema').iv.tricks.length"), "a lesson's prompt has all its questions, as plain text")


def backup(browser, page, expect, failures):
    fresh(page, [["kafka", 0, 1, 3], ["scd", 1, 0, 2]], ["kafka", "scd"])
    page.goto(f"{BASE}/#/review")
    page.evaluate("""() => { localStorage.setItem('dea.favs', '["kafka"]'); localStorage.setItem('dea.sqlCards', JSON.stringify({ 'fan-out': FSRS.review(null, 3) })); localStorage.setItem('dea.sqlDrafts', '{"fan-out":"SELECT 1"}'); }""")
    page.goto(f"{BASE}/#/progress")
    page.wait_for_selector(".pg")
    with page.expect_download() as d:
        page.click('[data-a="save"]')
    folder = pathlib.Path(tempfile.mkdtemp())
    path = folder / d.value.suggested_filename
    d.value.save_as(path)
    expect("Saved as" in page.inner_text('.pg-note[role="status"]'), "saving says where the file went")
    mine = json.loads(path.read_text(encoding="utf-8"))["data"]

    other = browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
    other.add_init_script("window.DE_CALM = true")
    p = other.new_page()
    p.on("pageerror", lambda e: failures.append(f"page error: {e}"))
    p.goto(f"{BASE}/#/progress")
    p.wait_for_selector(".pg")
    p.evaluate("""() => { localStorage.setItem('dea.done', '["cdc"]'); localStorage.setItem('dea.cards', JSON.stringify({ 'kafka:0': FSRS.review(null, 4) })); }""")
    newer = p.evaluate("JSON.parse(localStorage.getItem('dea.cards'))['kafka:0']")
    read = lambda: p.evaluate("Object.fromEntries(Object.keys(localStorage).filter(k => !/today|settings|seen/.test(k)).sort().map(k => [k, localStorage.getItem(k)]))")

    before = read()
    bad = {"not json": "hello", "another app": '{"app":"Other","version":1,"data":{}}', "a later version": '{"app":"DataOrbit","version":9,"data":{}}', "no data": '{"app":"DataOrbit","version":1}', "null": "null"}
    for what, text in bad.items():
        f = folder / "bad.json"
        f.write_text(text, encoding="utf-8")
        p.set_input_files('input[type="file"]', str(f))
        p.wait_for_function("() => document.querySelector('.pg-note[role=status]').textContent.length > 10")
        expect(read() == before, f"a bad file changes nothing ({what})")
        p.evaluate("document.querySelector('.pg-note[role=status]').textContent = ''")

    p.set_input_files('input[type="file"]', str(path))
    p.wait_for_selector("#toast.show")
    got = lambda k: json.loads(p.evaluate("k => localStorage.getItem('dea.' + k)", k))
    expect(set(got("done")) == {"cdc", "kafka", "scd"}, "loading adds lessons and keeps the ones here")
    expect(got("cards")["kafka:0"] == newer and got("cards")["scd:1"] == mine["cards"]["scd:1"], "for each card the newer answer wins")
    expect(got("sqlDrafts") == {"fan-out": "SELECT 1"} and "fan-out" in got("sqlCards") and got("favs") == ["kafka"] and len(got("log")) == 2, "exercises, drafts, favorites and answers come along")
    once = read()
    p.set_input_files('input[type="file"]', str(path))
    p.wait_for_function("() => performance.getEntriesByType('navigation')[0].type === 'reload' && document.querySelector('#toast.show')")
    expect(read() == once, "loading the same file twice changes nothing more")

    # a damaged or hostile file: wrong shapes are dropped, text stays text
    f = folder / "odd.json"
    f.write_text(json.dumps({"app": "DataOrbit", "version": 1, "data": {"done": ["<img src=x onerror=alert(1)>", 5], "cards": {"kafka:1": {"s": "x"}, "kafka:2": None, "gone:9": {"s": 1, "d": 5, "last": 1, "due": 1}},
        "log": [[1, "gone", 0, 1], "x", [1, 2]], "mockLast": {"modeling": {"pct": 10, "missed": [["<img src=x onerror=alert(1)>"]]}}, "settings": {"theme": "x"}, "sqlDrafts": {"fan-out": {"a": 1}}}}), encoding="utf-8")
    p.set_input_files('input[type="file"]', str(f))
    p.wait_for_timeout(600)
    for route in ("", "progress", "review", "map", "practice", "practice/mock/modeling", "practice/sql/fan-out"):
        p.goto(f"{BASE}/#/{route}")
        p.wait_for_selector("#main")
        expect(p.locator('#main img:not([src^="js/lessons/pictures/"])').count() == 0, f"odd content in a file is shown as text on #/{route}")
    expect("kafka:1" not in got("cards") and got("sqlDrafts") == {"fan-out": "SELECT 1"}, "entries with the wrong shape are dropped")
    other.close()


def connections(page, expect):
    n = page.evaluate("DE_GRAPH.links.length")
    asks = page.evaluate("DE_GRAPH.links.map(l => DE_GRAPH_ASK(l[1], 'A', 'B'))")
    expect(len(asks) == n and all(a and "A" in a and "B" in a for a in asks), "every link can be asked about")
    fresh(page, [["kafka", 0, 1, 3]], ["kafka", "batch-stream"])
    page.goto(f"{BASE}/#/practice/link")
    page.click('[data-a="go"]')
    for i in range(8):
        expect(page.locator(".ln-why").count() == 0, "the reason waits for your answer")
        page.fill("#lnIn", "because")
        page.press("#lnIn", "Control+Enter")
        expect(len(page.inner_text(".ln-why p >> nth=0")) > 60, "then it is shown")
        expect(not page.is_visible('[data-a="show"]'), "and the button to show it is gone")
        page.click(f'[data-g="{1 if i < 2 else 3}"]')
    expect("6 of 8" in page.inner_text("h1") and page.locator(".pr-track li").count() == 2, "the result lists what to look at again")
    first = page.evaluate("Object.keys(JSON.parse(localStorage.getItem('dea.linkCards')))")
    expect(len(set(first)) == 8, "eight different links")
    page.evaluate("() => { const k = JSON.parse(localStorage.getItem('dea.linkCards')); Object.values(k).forEach(c => { c.due = c.due < Date.now() + 36e5 ? 1 : c.due; }); localStorage.setItem('dea.linkCards', JSON.stringify(k)); }")
    page.goto(f"{BASE}/#/review")
    page.reload()
    page.wait_for_selector(".review .pr-track")
    expect("2 connections to explain again" in page.inner_text(".review .pr-track"), "missed connections show up in Review")
    page.click(".review .pr-track a")
    page.click('[data-a="go"]')
    seen = []
    for _ in range(8):
        seen.append(page.inner_text(".mx-q"))
        page.click('[data-a="show"]')
        page.click('[data-g="3"]')
    expect(len(set(seen)) == 8, "no question twice in a session")
    expect(page.evaluate("Object.values(JSON.parse(localStorage.getItem('dea.linkCards'))).filter(c => c.due <= Date.now()).length") == 0, "and the missed ones were in it")

    # a map challenge feeds the same cards
    page.evaluate("localStorage.removeItem('dea.linkCards')")
    page.goto(f"{BASE}/#/map")
    page.wait_for_selector(".cmap-canvas")
    page.evaluate("DEMap.advance(3000)")
    page.click('[data-mode="challenge"]')
    total = page.locator("[data-ch]").count()
    expect(total >= 12, f"{total} map challenges")
    page.click('[data-ch="ch-index"]')
    page.evaluate("() => { const C = DEMap.state().ch; C.user.push({ a: C.answer[0].a, b: C.answer[0].b, t: C.answer[0].t, t0: 0 }); }")
    page.evaluate("document.querySelector('.ch-box [data-a=check]').disabled = false")
    page.click('.ch-box [data-a="check"]')
    cards = page.evaluate("JSON.parse(localStorage.getItem('dea.linkCards'))")
    expect(len(cards) >= 5 and sum(c["due"] > c["last"] + 3600e3 for c in cards.values()) == 1, "links you drew or missed in a challenge become cards")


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
            context = browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
            context.add_init_script("window.DE_CALM = true")
            page = context.new_page()
            page.set_default_timeout(15_000)
            page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
            for part in (todays_list, numbers, chatbot):
                part(page, expect)
            backup(browser, page, expect, failures)
            connections(page, expect)
            browser.close()
    finally:
        server.shutdown()

    print(f"coach: {passed[0]} checks passed")
    if failures:
        print(f"\nFAILED ({len(failures)})")
        for f in failures:
            print(f" - {f}")
        return 1
    print("All coach checks pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
