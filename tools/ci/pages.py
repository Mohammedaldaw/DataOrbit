"""Getting in and out of every page, in a real browser. Run by CI on every pull request.

    python tools/ci/pages.py

Every page has a title of its own and a way back that names where it goes. Back returns to the place you left, unfinished
sessions are kept, search finds lessons, ideas, exercises and questions, and no page is a dead end.
Exits non-zero if anything fails.
"""
import sys

from playwright.sync_api import sync_playwright

from check import BASE, start_server


def go(page, route, wait):
    page.goto(f"{BASE}/#/{route}")
    page.wait_for_selector(wait)


def follow(page, act, want=None):
    """Do something that opens another page, and wait until that page is drawn, not only until the address changed."""
    page.evaluate("document.querySelector('.top').dataset.old = 1")
    act()
    page.wait_for_function("h => !document.querySelector('.top').dataset.old && (!h || location.hash === h)", arg=want)


def ways_back(page, expect):
    """Every exercise, lesson and drill: one Back button, first on the page, that lands on its parent."""
    items = page.evaluate("DEPractice.all()")
    expect(len({(x["lab"], x["id"]) for x in items}) == len(items) > 40, "the practice index lists every exercise once")
    ids = set(page.evaluate("DE_LESSONS.map(l => l.id)"))
    titles = set()
    for x in items:
        go(page, f"practice/{x['lab']}/{x['id']}", ".backbar")
        expect(page.locator(".back-btn").count() == 1 and page.inner_text(".back-btn").strip() == x["labTitle"], f"{x['href']}: Back names the lab")
        expect(x["title"] in page.title(), f"{x['href']}: the tab shows the exercise")
        expect(not x["lesson"] or x["lesson"] in ids, f"{x['href']}: its lesson exists")
        titles.add(page.title())
    expect(len(titles) == len(items), "every exercise has its own title")
    page.click(".back-btn")
    page.wait_for_selector(".pr-track")
    expect(page.evaluate("location.hash") == "#/practice/mock", "Back goes up to the lab")
    page.click(".back-btn")
    page.wait_for_selector(".pr-lab")
    expect(page.evaluate("location.hash") == "#/practice", "and from the lab to Practice")
    for lab in page.evaluate("DE_LABS.map(l => l.id)"):
        go(page, f"practice/{lab}", ".back-btn")
        expect(page.inner_text(".back-btn").strip() == "Practice", f"{lab}: Back goes to Practice")
    go(page, "review/interview/modeling", ".trick")
    expect(page.locator('.back-btn[href="#/review/interview"]').count() == 1, "a module drill can be left halfway")

    go(page, "practice/sql/fan-out", ".backbar")
    follow(page, lambda: page.click('.bb-end [aria-label^="Next"]'))
    expect(page.evaluate("location.hash") != "#/practice/sql/fan-out", "Next opens another exercise")
    follow(page, lambda: page.click('.bb-end [aria-label^="Previous"]'), "#/practice/sql/fan-out")
    page.click('.bb-end a[href^="#/lesson/"]')
    page.wait_for_selector(".lesson-do")
    expect(page.locator('.lesson-do a[href="#/practice/sql/fan-out"]').count() == 1, "the lesson links back to the exercise")
    page.click(".map-link")
    page.wait_for_selector(".cmap-back")
    expect("Back to" in page.get_attribute(".cmap-back", "aria-label"), "the map leads back to the lesson it was opened from")
    page.click(".cmap-back")
    page.wait_for_selector(".lesson-do")


def side_at(page):
    return page.get_attribute(".side a.on", "data-side")


def scrolling(page, expect):
    """Every part on one page: the list at the side follows, and Back returns to where you were."""
    go(page, "", ".ls")
    parts = page.evaluate("DE_PARTS.map(p => p[0])")
    expect(page.locator(".ls").count() == page.evaluate("DE_LESSONS.length"), "every lesson has its square")
    expect(page.locator('.side a[href^="#/learn/"]').count() == len(parts), "every part is in the list at the side")
    expect(page.evaluate("document.querySelector('.side-list').getBoundingClientRect().bottom <= innerHeight"), "and can be seen without scrolling")
    for part in parts:
        page.click(f'.side a[href="#/learn/{part}"]')
        page.wait_for_function("p => document.querySelector('.side a.on').dataset.side === p", arg=part)
        page.wait_for_timeout(60)
        box = page.evaluate("p => { const r = document.getElementById('part-' + p).getBoundingClientRect(); return [r.top, document.querySelector('.top').offsetHeight, innerHeight]; }", part)
        expect(side_at(page) == part and box[1] <= box[0] < box[2] - 60, f"{part}: the list brings the part into sight and marks it, {box}")
    expect(page.evaluate("document.activeElement.matches('.side a.on')"), "the chosen part keeps the focus")
    seen = []
    for y in range(0, page.evaluate("document.documentElement.scrollHeight"), 150):
        page.evaluate("y => window.scrollTo(0, y)", y)
        page.wait_for_timeout(25)
        seen.append(side_at(page))
    expect(list(dict.fromkeys(seen)) == parts, f"the list follows the page part by part: {list(dict.fromkeys(seen))}")
    page.evaluate("document.getElementById('part-streaming').scrollIntoView()")
    top = page.evaluate("scrollY")
    enter = lambda: page.evaluate("document.querySelector('.preview .btn') && (location.hash = '#/lesson/kafka')")
    enter()
    page.wait_for_selector(".player")
    expect(page.evaluate("scrollY") == 0, "a lesson opens at its top")
    page.click(".back-btn")
    page.wait_for_selector(".ls")
    expect(page.evaluate("location.hash") == "#/learn/streaming" and abs(page.evaluate("scrollY") - top) < 3, "Back returns to the part and to where you were")
    enter()
    page.wait_for_selector(".player")
    page.go_back()
    page.wait_for_selector(".ls")
    expect(abs(page.evaluate("scrollY") - top) < 3, "so does the browser's own Back button")
    page.click('.topnav a[href="#/practice"]')
    page.wait_for_selector(".pr-lab")
    page.click('.topnav a[href="#/"]')
    page.wait_for_selector(".ls")
    expect(page.evaluate("scrollY") == 0, "the menu opens a page at its top")
    page.goto("about:blank")
    go(page, "lesson/kafka", ".player")
    page.click(".back-btn")
    page.wait_for_selector(".ls")
    expect(side_at(page) == "streaming" and page.evaluate("scrollY") > 300, "from a direct link, Back shows the lesson's part")


def squares(page, expect):
    """A square shows its lesson beside it when you point at it, opens in place when you press it, and can be starred."""
    go(page, "", ".ls")
    page.evaluate("window.scrollTo(0, 0)")
    first = page.evaluate("DE_LESSONS[0].id")
    expect("Your next lesson" in page.inner_text("#preview") and page.locator(f'#preview a[href="#/lesson/{first}"]').count() == 1, "the preview starts with your next lesson")
    page.hover('.ls[data-id="oltp-olap"] b')
    page.wait_for_selector('#preview a[href="#/lesson/oltp-olap"]')
    page.wait_for_function("document.querySelector('#preview img').naturalWidth === 640")
    expect(page.evaluate("DE_LESSONS.find(l => l.id === 'oltp-olap').ask") in page.inner_text("#preview"), "pointing at a square shows its picture and its question")
    page.focus('.ls[data-id="row-vs-column"] .ls-link')
    expect(page.locator('#preview a[href="#/lesson/row-vs-column"]').count() == 1, "so does reaching it with the keyboard")
    for lid in page.evaluate("DE_LESSONS.map(l => l.id)")[::5]:
        square = page.locator(f'.ls[data-id="{lid}"] .ls-link')
        square.scroll_into_view_if_needed()
        square.press("Enter")
        r = page.evaluate("""id => { const li = document.querySelector(`.ls[data-id="${id}"]`), o = document.getElementById('lsOpen'), a = li.getBoundingClientRect(), b = o && o.getBoundingClientRect();
          return o && { n: document.querySelectorAll('.ls-open').length, under: b.top - a.bottom, seen: a.top >= 50 && (b.bottom <= innerHeight || a.top < 90), at: [a.top, a.bottom, b.bottom, innerHeight], open: li.querySelector('a').getAttribute('aria-expanded'), ways: [...o.querySelectorAll('.rev-actions a')].map(x => x.getAttribute('href')).join() }; }""", lid)
        expect(bool(r) and r["n"] == 1 and 0 < r["under"] < 60 and r["seen"] and r["open"] == "true" and r["ways"] == ",".join(f"#/lesson/{lid}{x}" for x in ("", "/deep", "/quiz", "/interview")), f"{lid}: opens under its own row, in sight, with every way in: {r}")
    page.keyboard.press("Escape")
    expect(page.locator(".ls-open").count() == 0 and page.evaluate("document.activeElement.matches('.ls-link')"), "Escape closes it and stays on the square")
    page.click('.ls[data-id="kafka"] b')
    expect(page.locator(".lo-do a").count() > 0 and page.locator(".lo-steps li").count() == page.evaluate("DE_LESSONS.find(l => l.id === 'kafka').steps.length"), "it lists the steps and the exercises")
    page.click(".lo-steps li:nth-child(3) a")
    page.wait_for_selector(".player")
    expect(page.locator('.tl-step[data-i="2"][aria-current]').count() == 1, "a step in the list opens the lesson there")
    page.go_back()
    page.wait_for_selector(".ls")
    page.click('.ls[data-id="cdc"] .fav-btn')
    expect(page.locator('.ls[data-id="cdc"] .fav-btn[aria-pressed="true"]').count() == 1 and page.inner_text('.side a[href="#/favorites"] small') == "1" and not page.locator(".ls-open").count(), "the star keeps a lesson and opens nothing")
    page.click('.side a[href="#/favorites"]')
    page.wait_for_function("document.querySelectorAll('.ls').length === 1")
    page.click(".ls .fav-btn")
    page.wait_for_selector('.learn-body a.btn[href="#/"]')
    expect(page.locator(".ls").count() == 0, "and Favorites lets it go again")


def tools(page, expect):
    """A tool lights up its lessons, wherever they are; pointing at a logo names it."""
    go(page, "", ".ls")
    page.evaluate("window.scrollTo(0, 0)")
    page.hover('.ls[data-id="de-lifecycle"] .ls-tool >> nth=1')
    name = page.evaluate("""() => { const e = document.querySelectorAll('.ls[data-id="de-lifecycle"] .ls-tool')[1], s = getComputedStyle(e, '::after'); return [s.display, s.content]; }""")
    expect(name[0] == "block" and "Airbyte" in name[1], f"pointing at a logo names the tool: {name}")
    empty = page.evaluate("[...document.querySelectorAll('.tl-logo use')].filter(u => !document.querySelector(u.getAttribute('href'))?.children.length).length")
    expect(empty == 0 and page.locator(".tl-list .tl-tool").count() == page.evaluate("new Set(DE_LESSONS.flatMap(l => l.tools)).size"), f"every tool is there with its logo, {empty} without")
    page.click('.tl-row [data-tool="Kafka"]')
    want = page.evaluate("DE_LESSONS.filter(l => l.tools.includes('Kafka')).map(l => l.id).sort()")
    lit = lambda: page.evaluate("[...document.querySelectorAll('.ls:not(.is-dark)')].map(e => e.dataset.id).sort()")
    expect(lit() == want and f"{len(want)} lessons" in page.inner_text("#toolOn"), "a tool lights up its lessons and says how many")
    expect(page.evaluate("[...document.querySelectorAll('.side small.lit')].reduce((n, e) => n + +e.textContent, 0)") == len(want), "the list at the side counts them in each part")
    page.click('.side a[href="#/learn/streaming"]')
    expect(lit() == want and side_at(page) == "streaming", "going to a part keeps the tool lit")
    page.evaluate("location.hash = '#/lesson/kafka'")
    page.wait_for_selector(".player")
    page.go_back()
    page.wait_for_selector("#toolOff")
    expect(lit() == want, "and Back from a lesson returns to that tool")
    page.click("#toolOff")
    expect(len(lit()) == page.evaluate("DE_LESSONS.length") and page.evaluate("location.hash") == "#/", "one press shows all lessons again")
    page.click('.side a[href="#/tools"]')
    page.wait_for_selector("#toolQ")
    page.fill("#toolQ", "debez")
    expect(page.locator(".tl-list .tl-tool:visible").count() == 1 and page.locator(".tl-job:visible").count() == 1, "typing narrows the tools down")
    page.press("#toolQ", "Enter")
    expect(page.evaluate("location.hash") == "#/tools/Debezium" and "cdc" in lit(), "Enter lights up the one that is left")
    go(page, "tools", "#toolQ")
    page.fill("#toolQ", "zzz")
    expect(page.is_visible("#toolNone"), "a name nobody uses says so")


def unfinished(page, expect):
    """Leaving in the middle of a session keeps it."""
    go(page, "practice/mix", '[data-a="go"]')
    page.click('[data-a="go"]')
    for _ in range(3):
        page.click("[data-o] >> nth=0")
        page.click('[data-a="next"]')
    page.click('[data-a="leave"]')
    expect("question 4" in page.inner_text('[data-a="resume"]'), "mixed practice is kept when you leave")
    page.reload()
    page.click('[data-a="resume"]')
    expect("4 of 10" in page.inner_text(".mk-n"), "and goes on after a reload")
    for _ in range(7):
        page.click("[data-o] >> nth=0")
        page.click('[data-a="next"]')
    expect("of 10 right" in page.inner_text("h1"), "the result counts the questions from before the break")
    go(page, "practice", ".pr-lab")
    go(page, "practice/mix", '[data-a="go"]')
    expect(page.locator('[data-a="resume"]').count() == 0, "a finished session is not offered again")
    page.evaluate("localStorage.setItem('dea.mixRun', JSON.stringify({ keys: ['quiz:gone:0', 'quiz:gone:1'], i: 1, log: [] }))")
    page.reload()
    page.wait_for_selector('[data-a="go"]')
    expect(page.locator('[data-a="resume"]').count() == 0, "a session with questions that no longer exist is dropped")
    go(page, "practice/mock/modeling", '[data-a="start"]')
    page.click('[data-a="start"]')
    page.fill(".mk-in", "one row per order")
    page.click('[data-a="leave"]')
    page.click('[data-a="resume"]')
    expect(page.input_value(".mk-in") == "one row per order", "a mock interview keeps your notes when you leave")
    page.click('[data-a="leave"]')


def search(page, expect):
    go(page, "practice/pipeline", ".pr-track")
    page.keyboard.press("/")
    page.keyboard.type("star schema")
    expect("Tables built for questions" in page.inner_text(".find"), "search works away from the home page")
    page.keyboard.press("Escape")
    expect(not page.is_visible(".find") and page.input_value("#q") == "", "Escape closes it")
    for text, group, href in (("kafka", "Lessons", "#/lesson/kafka"), ("airflow", "Lessons", "#/lesson/orchestration"), ("debezium", "Lessons", "#/lesson/cdc"), ("fan-out", "Ideas", "#/lesson/sql-joins/s"), ("dinner rush", "Practice", "#/practice/pipeline/"), ("duplicates", "Ideas", "#/map/p-")):
        page.fill("#q", text)
        hits = page.evaluate("[...document.querySelectorAll('.find a')].map(a => a.getAttribute('href'))")
        expect(any(h.startswith(href) for h in hits) and group in page.inner_text(".find"), f"search finds {text}")
    bad = page.evaluate("""() => { const ids = new Set(DE_LESSONS.map(l => l.id)), steps = Object.fromEntries(DE_LESSONS.map(l => [l.id, l.steps.length])), out = [];
      ['a', 'e', 'data', 'sql', 'key', 'table', 'model'].forEach(w => DEFind.search(w).forEach(x => { const p = x.href.split('/'); if (p[1] === 'lesson' && (!ids.has(p[2]) || (/^s\\d+$/.test(p[3] || '') && +p[3].slice(1) >= steps[p[2]]))) out.push(x.href); })); return out; }""")
    expect(not bad, f"every result opens something: {bad}")
    page.fill("#q", "<img src=x onerror=alert(1)>")
    expect(page.locator(".find img").count() == 0 and "Nothing found" in page.inner_text(".find"), "what you type is shown as text")
    page.fill("#q", "watermark")
    page.keyboard.press("ArrowDown")
    page.keyboard.press("ArrowDown")
    want = page.get_attribute('.find [aria-selected="true"]', "href")
    follow(page, lambda: page.keyboard.press("Enter"), want)
    expect(not page.is_visible(".find"), "Enter opens the marked result")
    page.keyboard.press("Control+k")
    expect(page.evaluate("document.activeElement.id") == "q", "Ctrl+K jumps to search")


def no_dead_ends(page, expect):
    go(page, "lesson/star-schema/quiz", ".q")
    right = page.evaluate("DE_LESSONS.find(l => l.id === 'star-schema').quiz.map(q => q.c)")
    for i, c in enumerate(right):
        page.click(f'.q[data-q="{i}"] .q-opt[data-a="{c}"]')
    expect(f"{len(right)} of {len(right)} right" in page.inner_text(".q-end"), "the quiz ends with a score")
    expect(page.locator('.q-end a[href^="#/practice/"]').count() == 1, "and an exercise on the same idea")
    page.click("#quizAgain")
    expect(page.locator(".q[data-done]").count() == 0, "the quiz can be taken again")
    page.evaluate("localStorage.clear()")
    page.reload()
    go(page, "review", ".rev-actions")
    expect(page.locator("#revBox .rev-actions a").count() >= 2, "an empty Review offers something to do")
    go(page, "favorites", ".side")
    expect(page.locator('.learn-body a.btn[href="#/"]').count() == 1 and page.locator('.side a.on[href="#/favorites"]').count() == 1, "empty Favorites offers a way to the lessons")


def unread(page, expect):
    """A lesson whose words are not recorded yet says so, and plays with captions from one button."""
    page.goto("about:blank")
    go(page, "", ".ls")
    page.evaluate("() => { DE_BOARD_WORDS.cdc.est = 1; location.hash = '#/lesson/cdc'; }")   # as if it was not recorded yet
    page.wait_for_selector(".player")
    expect("voice" not in page.get_attribute("#playBtn", "aria-label") and not page.locator("#volBar").count(), "no button promises a voice that is not there")
    expect("no voice yet" in page.inner_text("#modePill"), "the lesson says it has captions only")
    page.click("#playBtn")
    page.wait_for_function("!document.querySelector('#seekTime').textContent.startsWith('0:00')")
    expect(page.get_attribute("#playBtn", "aria-label") == "Pause", "and it plays")


def watching(page, expect):
    """The controls are inside the picture, the same ones in the window and in full screen, and captions can be in Arabic."""
    go(page, "lesson/oltp-olap", ".player")
    expect(page.locator("#stageBox #seekBar").count() == 1, "the bar is a part of the picture")
    page.focus("#seekBar")
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowRight")
    expect(page.locator(".vbar").count() == 1 and page.locator("#stageBox .vbar").count() == 1, "there is one set of controls, on the picture")
    expect(page.inner_text("#seekTime").startswith("0:10"), "an arrow key moves five seconds")
    page.select_option("#capSel", "ar")
    page.wait_for_function("window.DE_CAPTIONS_AR")
    page.reload()
    page.wait_for_selector(".player")
    expect(page.input_value("#capSel") == "ar", "the language of the captions is remembered")
    buttons = """[...document.querySelectorAll('#stageBox button, #stageBox input, #stageBox select, #stageBox a')]
        .filter(x => x.checkVisibility() && x.id !== 'boardPlay').map(x => x.id).sort().join()"""
    if page.locator("#viewToggle").is_visible():
        window = page.evaluate(buttons)
        page.click("#viewToggle")
        page.wait_for_function("document.fullscreenElement")
        expect(page.evaluate("document.fullscreenElement.id") == "stageBox", "full screen is the picture alone")
        full = page.evaluate(buttons)
        expect(full == window, f"full screen has the controls of the window ({window}), not {full}")
        for need in ("playBtn", "prevBtn", "nextBtn", "capSel", "rateSel", "seekBar"):
            expect(need in full.split(","), f"full screen has {need}")
        page.select_option("#rateSel", "1.5")
        expect(page.inner_text("#rateText").startswith("1.5"), "the speed can change in full screen")
        page.select_option("#rateSel", "1")
        page.click("#playBtn")
        page.wait_for_selector("#stageBox.resting")
        page.mouse.move(200, 200)
        expect(page.locator("#stageBox.resting").count() == 0, "moving the mouse brings the controls back")
        page.click("#playBtn")
        expect("Play" in page.get_attribute("#playBtn", "aria-label"), "the lesson can be paused in full screen")
        page.click("#nextBtn")
        page.keyboard.press("f")
        page.wait_for_function("!document.fullscreenElement")
    page.select_option("#capSel", "off")


def map_reasons(page, expect):
    """Pressing a connection, in the panel or as a line on the map, says why it exists."""
    go(page, "map/covering", ".cp-row")
    n = page.locator(".cp-row").count()
    for i in range(n):
        page.locator(".cp-open").nth(i).click()
        expect(page.locator(".cp-why:visible").count() == 1 and len(page.inner_text(".cp-why:visible")) > 90, f"connection {i + 1} explains itself")
    expect(page.locator(".cp-open").nth(n - 1).get_attribute("aria-expanded") == "true", "the open reason is announced")
    page.locator(".cp-open").nth(n - 1).click()
    expect(page.locator(".cp-why:visible").count() == 0, "a second press closes it")
    page.locator(".cp-open").nth(0).click()
    label = page.inner_text(".cp-why:visible .btn").replace("Go to ", "")
    page.click(".cp-why:visible .btn")
    expect(page.inner_text(".cp-head h2") == label, "and leads to the other idea")
    # press the middle of a line, with nothing selected
    page.click(".cp-close")
    page.evaluate("DEMap.advance(4000)")
    spot = page.evaluate("""() => { const S = DEMap.state(), r = document.querySelector('.cmap-canvas').getBoundingClientRect();
      for (const e of S.links) { if (!e.path || e.a.kind === 'problem' || e.b.kind === 'problem') continue;
        const p = e.path.pts[e.path.pts.length >> 1], x = (p[0] - S.cam.x) * S.cam.k + S.W / 2, y = (p[1] - S.cam.y) * S.cam.k + S.H / 2;
        const near = S.nodes.some(n => Math.hypot(n.x - p[0], n.y - p[1]) * S.cam.k < 30), el = document.elementFromPoint(r.left + x, r.top + y);
        if (!near && el && el.classList.contains('cmap-canvas')) return [r.left + x, r.top + y]; } return null; }""")
    expect(spot is not None, "a line can be reached on the overview")
    page.mouse.move(*spot)
    page.mouse.click(*spot)
    page.wait_for_selector(".cp-why:visible")
    asked = page.inner_text(".cp-ask:visible")
    page.click(".cp-close")
    expect(page.evaluate("getComputedStyle(document.querySelector('.cmap-panel')).pointerEvents") == "none", "a closed panel lets presses through while it slides away")
    # a direct link opens its idea after the map has flown in, but never over something you opened first
    go(page, "favorites", ".side")
    go(page, "map/covering", ".cmap-canvas")
    page.evaluate("DEMap.advance(4000)")
    page.evaluate("document.querySelector('[data-mode=problems]').click()")
    page.locator(".dr-card").first.click()
    page.wait_for_selector(".cp-head h2")
    mine = page.inner_text(".cp-head h2")
    page.wait_for_timeout(2000)
    expect(page.inner_text(".cp-head h2") == mine, "what you opened stays open")
    page.goto("about:blank")
    go(page, "map/covering", ".cp-row")
    expect(page.inner_text(".cp-head h2") == "Covering index", "a direct link opens its idea")
    expect("when" in asked.lower() or asked.strip().endswith("?"), "pressing a line asks and answers why it is there")


def phone(browser, expect, failures):
    page = browser.new_page(viewport={"width": 360, "height": 780}, reduced_motion="reduce")
    page.add_init_script("window.DE_CALM = true")
    page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
    for route, wait in (("", ".ls"), ("learn/history", ".ls"), ("favorites", ".side"), ("lesson/star-schema", ".player"), ("practice", ".pr-next"), ("tools", "#toolQ"), ("practice/sql/fan-out", ".backbar"), ("practice/mix", ".back-btn"), ("review", ".review"), ("cheatsheet", ".cheat-card")):
        go(page, route, wait)
        expect(page.evaluate("document.documentElement.scrollWidth") <= 360, f"phone: #/{route} fits the screen")
        names = page.evaluate("[...document.querySelectorAll('.topnav .nav-t')].filter(e => e.getBoundingClientRect().width > 12 && e.scrollWidth <= e.closest('a').clientWidth).length")
        expect(names == page.locator(".topnav a").count(), f"phone: every menu name shows on #/{route}")
    go(page, "practice/mock/modeling", '[data-a="start"]')
    page.click('[data-a="start"]')
    expect(page.evaluate("document.documentElement.scrollWidth") <= 360, "phone: the interview's top row fits the screen")
    # fingers: what you press is big enough, and no words are too small to read
    for route, wait in (("", ".ls"), ("lesson/star-schema", ".vbar"), ("lesson/star-schema/deep", ".deep"), ("practice/sql/fan-out", ".backbar"), ("review", ".rev-modes"), ("favorites", ".side"), ("cheatsheet", ".cheat-card"), ("map", ".cmap-bar")):
        go(page, route, wait)
        small = page.evaluate("""() => [...document.querySelectorAll('button, a.btn, .topnav a, .icon-btn, .rev-modes a, summary, .brand')].filter(e => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== 'hidden' && (r.height < 43.5 || r.width < 43.5); }).map(e => e.className || e.textContent.trim().slice(0, 20))""")
        expect(not small, f"phone: every button on #/{route} is 44 px: {small[:4]}")
        tiny = page.evaluate("""() => [...document.querySelectorAll('body *')].filter(e => e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 12 && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => e.className || e.tagName)""")
        expect(not tiny, f"phone: no words under 12 px on #/{route}: {tiny[:4]}")
    # the row above an exercise: the longest name of a lab with all its buttons
    for w in (320, 360, 375, 390, 412):
        page.set_viewport_size({"width": w, "height": 740})
        for route in ("practice/model/customer-moved", "practice/pipeline/dinner-rush", "practice/sql/fan-out", "practice/mock/databases"):
            go(page, route, ".backbar")
            wide = page.evaluate("document.documentElement.scrollWidth - innerWidth")
            expect(wide <= 0, f"phone: #/{route} fits a screen of {w} px, it is {wide} px too wide")
    for w, h in ((320, 568), (360, 640), (360, 740), (375, 667), (412, 915)):
        page.set_viewport_size({"width": w, "height": h})
        go(page, "lesson/star-schema", ".vbar")
        page.evaluate("document.fonts.ready")
        rows = page.evaluate("new Set([...document.querySelectorAll('.vbar > .vb')].filter(e => e.offsetWidth).map(e => Math.round(e.getBoundingClientRect().top))).size")
        expect(rows == 1, f"phone: the controls of a lesson are in one row at {w} x {h}, not {rows}")
    # a square opens in place, with its picture, and the names of the tools do not make the page wider
    page.set_viewport_size({"width": 360, "height": 740})
    go(page, "", ".ls")
    page.click('.ls[data-id="kafka"] b')
    page.wait_for_selector(".ls-open")
    expect(page.is_visible(".lo-pic img") and page.evaluate("document.documentElement.scrollWidth") <= 360, "phone: a square opens in place and fits the screen")
    page.click(".side-btn")
    page.click('.side a[href="#/learn/storage"]')
    page.wait_for_function("document.querySelector('.side a.on').dataset.side === 'storage'")
    expect(not page.is_visible(".side-list") and "Storage" in page.inner_text(".side-btn"), "phone: the list folds after a choice and names the part")
    # a phone on its side: one row at the top, and it scrolls away
    for w, h in ((640, 360), (844, 390)):
        page.set_viewport_size({"width": w, "height": h})
        for route, wait in (("", ".ls"), ("map", ".cmap-bar"), ("review", ".rev-modes")):
            go(page, route, wait)
            top = page.evaluate("[document.querySelector('.top').offsetHeight, getComputedStyle(document.querySelector('.top')).position, document.documentElement.scrollWidth - innerWidth]")
            expect(top[0] < 76 and top[1] == "static" and top[2] <= 0, f"phone on its side ({w}): #/{route} has one row at the top, {top}")
    page.close()


def two_fingers(page, expect):
    """On the map, two fingers zoom around the spot between them, and the finger that stays goes on moving the map."""
    go(page, "map", ".cmap-canvas")
    page.evaluate("DEMap.advance(4000)")
    r = page.evaluate("""() => { const c = document.querySelector('.cmap-canvas'), S = DEMap.state(), b = c.getBoundingClientRect(); c.setPointerCapture = () => {};
      const e = (t, id, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: b.left + x, clientY: b.top + y, button: 0, pointerType: 'touch' }));
      const mid = () => [(400 - S.W / 2) / S.tgt.k + S.tgt.x, (300 - S.H / 2) / S.tgt.k + S.tgt.y], k = S.tgt.k;
      e('pointerdown', 1, 350, 300); e('pointerdown', 2, 450, 300); const was = mid();
      e('pointermove', 1, 300, 300); e('pointermove', 2, 500, 300);
      const now = mid(), z = S.tgt.k / k; e('pointerup', 2, 500, 300);
      const x = S.tgt.x; e('pointermove', 1, 340, 300); const moved = (x - S.tgt.x) * S.tgt.k; e('pointerup', 1, 340, 300);
      const end = S.tgt.x; e('pointermove', 1, 600, 300);
      return { z, off: Math.hypot(now[0] - was[0], now[1] - was[1]), moved, still: end === S.tgt.x, open: S.root.classList.contains('panel-open') }; }""")
    expect(abs(r["z"] - 2) < 0.05 and r["off"] < 1, f"two fingers zoom the map around the spot between them: {r}")
    expect(20 < r["moved"] < 60 and r["still"] and not r["open"], f"the finger that stays goes on moving the map, and opens nothing: {r}")


def slow_start(browser, expect):
    """The first page does not wait for the drawings and the map, and a part that does not arrive says so."""
    page = browser.new_page(viewport={"width": 1000, "height": 700})
    held = []
    page.route("**/audio/boards.js", lambda r: held.append(r))
    page.goto(f"{BASE}/#/", wait_until="commit")
    page.wait_for_selector(".ls")
    expect(page.evaluate("!window.DE_BOARD_WORDS"), "the first page shows before the drawings are here")
    page.evaluate("location.hash = '#/lesson/kafka'")
    page.wait_for_selector("#tabBody .boot")
    page.evaluate("location.hash = '#/lesson/kafka/quiz'")
    page.wait_for_selector(".q-opts")
    page.evaluate("location.hash = '#/lesson/indexes'")
    page.wait_for_selector("#tabBody .boot")
    held[0].continue_()
    page.wait_for_selector(".vbar")
    expect("indexes" in page.inner_text("h1"), "a lesson that waited opens by itself, and only the one you are on")
    page.unroute("**/audio/boards.js")
    page.route("**/audio/boards.js", lambda r: r.abort())
    page.goto("about:blank")
    page.goto(f"{BASE}/#/lesson/kafka")
    page.wait_for_selector(".boot-off button")
    page.unroute("**/audio/boards.js")
    page.click(".boot-off button")
    page.wait_for_selector(".vbar")
    expect(True, "Try again brings the lesson")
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
            page.add_init_script("window.DE_CALM = true")
            page.set_default_timeout(15_000)
            page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
            go(page, "practice", ".pr-next")
            page.evaluate("localStorage.setItem('dea.labsOpen', 'true')")   # the list of labs unfolded
            page.reload()
            page.wait_for_selector(".pr-lab")
            for part in (ways_back, scrolling, squares, tools, unfinished, search, no_dead_ends, map_reasons, two_fingers, unread, watching):
                part(page, expect)
            phone(browser, expect, failures)
            slow_start(browser, expect)
            browser.close()
    finally:
        server.shutdown()

    print(f"pages: {passed[0]} checks passed")
    if failures:
        print(f"\nFAILED ({len(failures)})")
        for f in failures:
            print(f" - {f}")
        return 1
    print("All page checks pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
