"""Practice page checks: uses the labs the way a learner does, in a real browser. Run by CI on every pull request.

    python tools/ci/practice.py

SQL lab: solve a challenge by typing, see a wrong answer explained, spend hints, answer the "Ask me first" questions,
walk every step of every solution, and check that progress survives a reload. Exits non-zero if anything fails.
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
