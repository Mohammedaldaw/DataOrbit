"""DataOrbit accessibility and layout audit, run by CI on every pull request.

    python tools/ci/audit.py                 # fail on any new issue (the CI setting)
    python tools/ci/audit.py --fail-on high  # fail only on new high-severity issues
    python tools/ci/audit.py --fail-on none  # report only

Runs tools/audit.js (DEAudit.sweep: every page, every lesson step, light and dark themes) in headless
Chromium at desktop (1280 px) and phone (375 px) width. Checks WCAG text contrast, accessible names,
touch targets, overflow, headings, landmarks, duplicate ids, focus styles and diagram layout.
Issues listed in tools/ci/audit-known.json already exist on main and are tracked in GitHub issues;
they are reported but do not fail the build. Writes a table to the GitHub job summary in Actions.
"""
import argparse
import json
import os
import pathlib
import sys

from playwright.sync_api import sync_playwright

from check import BASE, start_server

WIDTHS = {"desktop": 1280, "phone": 375}
LEVELS = ["high", "medium", "low"]
KNOWN_FILE = pathlib.Path(__file__).with_name("audit-known.json")


def known_issue(width, rule, msg):
    """Returns the tracking issue if this audit finding is a known one, else None."""
    for k in json.loads(KNOWN_FILE.read_text(encoding="utf-8"))["known"]:
        if k["rule"] == rule and k.get("width", width) == width and k["message"] in msg:
            return k["issue"]
    return None


def sweep(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 900})
    page.set_default_timeout(900_000)
    page.goto(f"{BASE}/", wait_until="load")
    page.wait_for_function("window.DE_LESSONS && window.DE_LESSONS.length > 0")
    page.add_script_tag(url=f"{BASE}/tools/audit.js")
    page.wait_for_function("window.DEAudit && typeof window.DEAudit.sweep === 'function'")
    result = page.evaluate("async () => await window.DEAudit.sweep()")
    page.close()
    return result["issues"]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--fail-on", choices=LEVELS + ["none"], default="low")
    parser.add_argument("--width", choices=[*WIDTHS, "all"], default="all", help="one width only, to run both side by side")
    args = parser.parse_args()

    rows = []
    server = start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for label, width in WIDTHS.items():
                if args.width not in (label, "all"):
                    continue
                issues = sweep(browser, width)
                print(f"{label} ({width} px): {len(issues)} distinct issues")
                for i in issues:
                    rule, msg = i.get("rule", ""), str(i.get("msg", ""))
                    rows.append((label, i.get("sev", "low"), rule, i.get("count", 1), msg, str(i.get("ctx", "")), known_issue(label, rule, msg)))
            browser.close()
    finally:
        server.shutdown()

    rows.sort(key=lambda r: (r[6] is not None, LEVELS.index(r[1]) if r[1] in LEVELS else 9, r[0]))
    for r in rows:
        tag = f"known, {r[6]}" if r[6] else "NEW"
        print(f" - [{r[1]}] [{tag}] {r[0]} {r[2]} x{r[3]}: {r[4][:200]}  ({r[5]})")

    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as f:
            f.write("## Accessibility and layout audit\n\n")
            if not rows:
                f.write("No issues at desktop or phone width, in light or dark theme.\n")
            else:
                f.write("| Status | Severity | Width | Rule | Times | Example | Where |\n|---|---|---|---|---|---|---|\n")
                for r in rows:
                    msg = r[4].replace("|", "\\|").replace("\n", " ")[:160]
                    status = f"known ({r[6]})" if r[6] else "**new**"
                    f.write(f"| {status} | {r[1]} | {r[0]} | {r[2]} | {r[3]} | {msg} | {r[5]} |\n")

    if args.fail_on == "none":
        return 0
    limit = LEVELS.index(args.fail_on)
    failing = [r for r in rows if r[6] is None and r[1] in LEVELS and LEVELS.index(r[1]) <= limit]
    if failing:
        print(f"\nFAILED: {len(failing)} new issue(s). Open the site, run `await DEAudit.sweep()` in the browser console, and fix them.")
        return 1
    print("\nAudit passed: no new issues.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
