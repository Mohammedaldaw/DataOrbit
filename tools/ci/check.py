"""DataOrbit headless checks, run by CI on every pull request and locally before each commit.

    python -m pip install -r tools/ci/requirements.txt
    python -m playwright install chromium
    python tools/ci/check.py

Runs, in a headless Chromium against a local static server:
  1. the lesson validator (tools/validate.js): ids, references, quizzes, trick questions, every step executed
  2. the concept map audit (DEMap.audit): every concept and link points at something real
  3. the narration lint (tools/lint-narration.html): spoken-English style rules
and, without a browser:
  4. the English-only scan: no Arabic script in the site's source files
Exits non-zero if anything fails.
"""
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
PORT = int(os.environ.get("DATAORBIT_TEST_PORT", 8791))   # set it to run several checks at the same time
BASE = f"http://127.0.0.1:{PORT}"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server():
    socketserver.TCPServer.allow_reuse_address = True
    socketserver.TCPServer.request_queue_size = 128   # the page asks for some 80 files at once; the default of 5 drops a few
    server = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), functools.partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def english_only():
    arabic = re.compile("[؀-ۿ]")
    hits = []
    for pattern in ("index.html", "js/**/*.js", "css/**/*.css", "tools/**/*.html"):
        for path in ROOT.glob(pattern):
            if "vendor" in path.parts:
                continue
            if arabic.search(path.read_text(encoding="utf-8", errors="ignore")):
                hits.append(str(path.relative_to(ROOT)))
    return hits


def main():
    failures = []
    server = start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1280, "height": 800})
            page.set_default_timeout(300_000)
            page_errors = []
            page.on("pageerror", lambda e: page_errors.append(str(e)))

            # 1 and 2: validator and concept map audit
            page.goto(f"{BASE}/", wait_until="load")
            page.wait_for_function("window.DE_LESSONS && window.DE_LESSONS.length > 0 && window.DEMap")
            page.add_script_tag(url=f"{BASE}/tools/validate.js")
            page.wait_for_function("typeof window.DEValidate === 'function'")
            result = page.evaluate(
                """async () => {
                    const v = await window.DEValidate();
                    const byId = Object.fromEntries(window.DE_LESSONS.map(l => [l.id, l]));
                    return { lessons: v.lessons.length, steps: v.steps, problems: v.problems, errs: v.errs, map: window.DEMap.audit(byId) };
                }"""
            )
            print(f"validator: {result['lessons']} lessons, {result['steps']} steps")
            for label, items in (("validator problem", result["problems"]), ("step error", result["errs"]), ("map", result["map"])):
                for item in items:
                    failures.append(f"{label}: {item}")

            # 3: narration lint
            page.goto(f"{BASE}/tools/lint-narration.html", wait_until="load")
            page.wait_for_function("/PASS|problem/.test(document.body.innerText)")
            lint = page.inner_text("body")
            summary = next((line for line in lint.splitlines() if "lessons," in line), "").strip()
            print(f"narration lint: {summary}")
            if "PASS" not in lint:
                failures.append("narration lint:\n" + lint)

            for err in page_errors:
                failures.append(f"page error: {err}")
            browser.close()
    finally:
        server.shutdown()

    # 4: English only
    for path in english_only():
        failures.append(f"Arabic text found in {path} (the site is English only)")

    if failures:
        print("\nFAILED")
        for f in failures:
            print(f" - {f}")
        return 1
    print("\nAll checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
