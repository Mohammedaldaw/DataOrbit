"""Checks the Arabic captions (audio/captions-ar.js) against the English ones (audio/boards.js).

  1. Every lesson has them, one for each English caption, so both change at the same moment.
  2. They were written for the English words of today. When the English changes, read it again, fix the Arabic, and set
     `en` to the fingerprint this check prints.
  3. A caption is at most 84 characters (two lines of 42) and can be read in time: at most 20 characters a second.
     Very short ones (under two seconds) may be faster, because a name in brackets is read at a glance.

    python tools/ci/captions.py
"""

import hashlib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
LONGEST, FASTEST, SHORT = 84, 20, 2.0
ARABIC = re.compile("[\u0600-\u06ff]")
TOOLS_ONLY = {"order."}   # an English word the lesson is about


def english():
    text = (ROOT / "audio/boards.js").read_text(encoding="utf-8")
    return {m[1]: json.loads(m[2]) for m in re.finditer(r"^'([\w-]+)': (\{.*\}),?$", text, re.M)}


def arabic():
    text = (ROOT / "audio/captions-ar.js").read_text(encoding="utf-8")
    found = re.finditer(r"^'([\w-]+)': \{ en: '(\w+)', cap: (\[.*?^\]) \},?$", text, re.M | re.S)
    return {m[1]: (m[2], json.loads(m[3])) for m in found}


def main():
    failures, en, ar = [], english(), arabic()
    for name in ar.keys() - en.keys():
        failures.append(f"{name}: Arabic captions for a lesson that does not exist")
    for name, voice in en.items():
        if name not in ar:
            failures.append(f"{name}: no Arabic captions")
            continue
        caps, (made_for, lines) = voice["cap"], ar[name]
        now = hashlib.sha1("\n".join(c[1] for c in caps).encode()).hexdigest()[:10]
        if made_for != now:
            failures.append(f"{name}: the English captions changed. Read them again, fix the Arabic, then set en to '{now}'")
        if len(lines) != len(caps):
            failures.append(f"{name}: {len(lines)} Arabic captions for {len(caps)} English ones")
            continue
        for i, line in enumerate(lines):
            end = caps[i + 1][0] if i + 1 < len(caps) else voice["d"]
            seconds, letters = end - caps[i][0], len(line.replace("|", ""))
            where = f"{name}, caption {i + 1}"
            if any(not part.strip() or len(part) > LONGEST for part in line.split("|")):
                failures.append(f"{where}: empty or longer than {LONGEST} characters; cut it with |")
            if seconds >= SHORT and letters / seconds > FASTEST:
                failures.append(f"{where}: {letters / seconds:.0f} characters a second, at most {FASTEST}")
            if not ARABIC.search(line) and line not in TOOLS_ONLY and not re.fullmatch(r"[A-Z][A-Za-z]*\.", line):
                failures.append(f"{where}: not in Arabic")
    print(f"captions: {sum(len(c) for _, c in ar.values())} Arabic captions in {len(ar)} lessons")
    if failures:
        print("\nFAILED")
        for f in failures:
            print(f" - {f}")
        return 1
    print("All caption checks pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
