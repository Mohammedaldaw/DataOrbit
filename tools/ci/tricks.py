"""Trick questions are only appended, never reordered or deleted. Run by CI on pull requests.

    git worktree add ../base origin/main
    python tools/ci/tricks.py --base ../base

Learners' spaced-repetition history is keyed trick:<lessonId>:<index>, so deleting or moving a trick
question silently gives its review history to a different question. This loads the site from the base
branch and from this branch in headless Chromium and checks, for every lesson, that no trick question
disappeared and that each one kept its position (its text may change in place; the question is matched
by position, and a full rewrite is flagged so a reviewer can confirm it is a fix, not a swap).
"""
import argparse
import difflib
import functools
import http.server
import pathlib
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory, port):
    socketserver.TCPServer.allow_reuse_address = True
    server = socketserver.ThreadingTCPServer(("127.0.0.1", port), functools.partial(QuietHandler, directory=str(directory)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def tricks(browser, directory, port):
    server = serve(directory, port)
    try:
        page = browser.new_page()
        page.goto(f"http://127.0.0.1:{port}/", wait_until="load")
        page.wait_for_function("window.DE_LESSONS && window.DE_LESSONS.length > 0")
        data = page.evaluate("Object.fromEntries(window.DE_LESSONS.map(l => [l.id, ((l.iv && l.iv.tricks) || []).map(t => t.q)]))")
        page.close()
        return data
    finally:
        server.shutdown()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", required=True, help="folder with the base branch checked out")
    args = parser.parse_args()

    with sync_playwright() as p:
        browser = p.chromium.launch()
        before = tricks(browser, pathlib.Path(args.base).resolve(), 8792)
        after = tricks(browser, ROOT, 8793)
        browser.close()

    failures, warnings = [], []
    for lesson, old in before.items():
        if lesson not in after:
            if old:
                failures.append(f"{lesson}: lesson removed, taking {len(old)} trick question(s) with it")
            continue
        new = after[lesson]
        if len(new) < len(old):
            failures.append(f"{lesson}: {len(old)} trick questions before, {len(new)} now. Never delete one; fix its text in place.")
        for i, (a, b) in enumerate(zip(old, new)):
            if a != b and difflib.SequenceMatcher(None, a, b).ratio() < 0.5:
                warnings.append(f"{lesson} #{i + 1} was rewritten: '{a[:70]}' -> '{b[:70]}'. If this is a different question, append it instead.")

    added = sum(max(0, len(after.get(k, [])) - len(v)) for k, v in before.items()) + sum(len(v) for k, v in after.items() if k not in before)
    print(f"trick questions: {sum(len(v) for v in after.values())} now, {added} added")
    for w in warnings:
        print(f"::warning::{w}")
    if failures:
        print("\nFAILED")
        for f in failures:
            print(f" - {f}")
        return 1
    print("Trick questions are only appended.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
