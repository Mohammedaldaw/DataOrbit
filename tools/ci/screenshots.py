"""Screenshots of what a pull request changed, for reviewers. Run by CI; the images are attached to the run.

    python tools/ci/screenshots.py                     # compare with origin/main
    python tools/ci/screenshots.py --base main --out shots
    python tools/ci/screenshots.py --lessons indexes,cdc   # these lessons, whatever changed

Finds the lessons whose files changed (lesson data, narration, extras, interview) and captures every step
at desktop width in the light theme and at phone width in the dark theme. If the shared look changed
(index.html, css/, or app code in js/), it also captures the home page, the concept map, the cheatsheet
and one sample lesson. Nothing visual changed: no screenshots.
"""
import argparse
import os
import pathlib
import subprocess
import sys

from playwright.sync_api import sync_playwright

from check import BASE, ROOT, start_server

VIEWS = [("desktop", "light", {"width": 1280, "height": 800}), ("phone", "dark", {"width": 375, "height": 812})]
MAX_LESSONS = 4
PAGES = [("home", "#/"), ("map", "#/map"), ("cheatsheet", "#/cheatsheet")]


def changed_files(base):
    try:
        out = subprocess.run(["git", "diff", "--name-only", f"{base}...HEAD"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
        return [line.strip() for line in out.splitlines() if line.strip()]
    except (subprocess.CalledProcessError, FileNotFoundError):
        print(f"Could not diff against {base}; treating everything as changed.")
        return ["index.html"]


def plan(files, lesson_ids, forced):
    """Returns (lessons to capture, whether to capture the shared pages)."""
    if forced:
        return [i for i in forced if i in lesson_ids], False
    lessons = []
    for f in files:
        if f.startswith("js/lessons/") and f.endswith(".js") and (ROOT / f).exists():
            text = (ROOT / f).read_text(encoding="utf-8", errors="ignore")
            for lid in lesson_ids:
                if lid not in lessons and (f"'{lid}'" in text or f'"{lid}"' in text):
                    lessons.append(lid)
    shared = any(f == "index.html" or f.startswith("css/") or (f.startswith("js/") and not f.startswith("js/lessons/")) for f in files)
    if shared and not lessons:
        lessons = lesson_ids[:1]
    return lessons[:MAX_LESSONS], shared


def capture(browser, out, lessons, shared):
    count = 0
    for view, theme, size in VIEWS:
        page = browser.new_page(viewport=size)
        page.emulate_media(reduced_motion="reduce", color_scheme=theme)
        page.add_init_script("window.DE_CALM = true")   # every step at its end
        page.goto(f"{BASE}/", wait_until="load")
        page.wait_for_function("window.DE_LESSONS && window.DE_LESSONS.length > 0")
        page.evaluate(f"document.documentElement.dataset.theme = '{theme}'")
        page.add_style_tag(content=".toast { display: none !important; }")   # step pop-ups would cover the diagram
        if shared:
            for name, route in PAGES:
                page.evaluate(f"location.hash = '{route}'")
                page.wait_for_timeout(700)
                page.screenshot(path=str(out / f"{name}-{view}-{theme}.png"))
                count += 1
        for lid in lessons:
            page.evaluate(f"location.hash = '#/lesson/{lid}'")
            page.wait_for_selector(".tl-step")
            steps = page.locator(".tl-step").count()
            for i in range(steps):
                page.locator(f".tl-step[data-i='{i}']").click()
                page.evaluate("window.scrollTo(0, 0)")
                page.wait_for_timeout(600)
                page.screenshot(path=str(out / f"{lid}-step{i + 1:02d}-{view}-{theme}.png"), full_page=True)
                count += 1
        page.close()
    return count


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="origin/main")
    parser.add_argument("--out", default="screenshots")
    parser.add_argument("--lessons", default="", help="comma-separated lesson ids to capture instead of what changed")
    args = parser.parse_args()
    out = pathlib.Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)

    server = start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            probe = browser.new_page()
            probe.goto(f"{BASE}/", wait_until="load")
            probe.wait_for_function("window.DE_LESSONS && window.DE_LESSONS.length > 0")
            lesson_ids = probe.evaluate("window.DE_LESSONS.map(l => l.id)")
            probe.close()

            forced = [s.strip() for s in args.lessons.split(",") if s.strip()]
            lessons, shared = plan([] if forced else changed_files(args.base), lesson_ids, forced)
            count = capture(browser, out, lessons, shared) if (lessons or shared) else 0
            browser.close()
    finally:
        server.shutdown()

    what = ", ".join(lessons) if lessons else "no lessons"
    line = f"{count} screenshots ({what}{'; home, map and cheatsheet' if shared else ''})" if count else "Nothing visual changed, so no screenshots."
    print(line)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as f:
            f.write("## Screenshots\n\n" + line + "\n\n")
            if count:
                f.write("Download the **screenshots** artifact at the bottom of this run's summary page. "
                        "Each changed lesson step is captured at desktop width (light) and phone width (dark).\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
