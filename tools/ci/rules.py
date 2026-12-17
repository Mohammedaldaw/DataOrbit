"""Repository rules from CLAUDE.md and CONTRIBUTING.md that a machine can check. Fast, no browser.

    python tools/ci/rules.py

  1. No built binaries in git (*.exe, *.pdb, *.dll).
  2. No narration recordings in git (audio/en/, audio/ar/, audio/samples/, *.wav, *.mp3, *.ogg).
  3. No file over 2 MB in git (large assets belong in a release).
  4. No emoji in the interface (index.html, js/, css/).
  5. Every tracked .json file parses.
  6. Lesson files are loaded: every js/lessons/*.js is in index.html; all but interview-* are in
     tools/lint-narration.html; lesson data and narration files are in tools/voice/export-narration.html.
Exits non-zero if anything fails.
"""
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
MAX_BYTES = 2 * 1024 * 1024
EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-⛿✀-➿️]")
# Arrows and check marks used as typography in lessons are fine; only these pictographs count as emoji.
ALLOWED = set("✓✗✔✕✖→←↑↓★☆•…−×≈≠≤≥➜➔⟶")


def tracked():
    out = subprocess.run(["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, check=True).stdout
    return [p for p in out.decode("utf-8").split("\0") if p]


def main():
    files = tracked()
    failures = []

    for f in files:
        low = f.lower()
        if low.endswith((".exe", ".pdb", ".dll")):
            failures.append(f"{f}: built binaries are not committed (build them locally with launcher/build.ps1)")
        if low.startswith(("audio/en/", "audio/ar/", "audio/samples/")) or low.endswith((".wav", ".mp3", ".ogg")):
            failures.append(f"{f}: narration audio is published as a release asset, not committed")
        path = ROOT / f
        if path.is_file() and path.stat().st_size > MAX_BYTES:
            failures.append(f"{f}: {path.stat().st_size // 1024} KB is over the 2 MB limit; large assets belong in a release")

    for f in files:
        if f == "index.html" or (f.startswith(("js/", "css/")) and f.endswith((".js", ".css", ".html"))):
            if "/vendor/" in f:
                continue
            text = (ROOT / f).read_text(encoding="utf-8", errors="ignore")
            for n, line in enumerate(text.splitlines(), 1):
                hits = {c for c in EMOJI.findall(line) if c not in ALLOWED}
                if hits:
                    failures.append(f"{f}:{n}: emoji {' '.join(sorted(hits))} (the interface has no emoji)")

    for f in files:
        if f.endswith(".json"):
            try:
                json.loads((ROOT / f).read_text(encoding="utf-8"))
            except (ValueError, UnicodeDecodeError) as e:
                failures.append(f"{f}: not valid JSON ({e})")

    index = (ROOT / "index.html").read_text(encoding="utf-8")
    lint = (ROOT / "tools/lint-narration.html").read_text(encoding="utf-8")
    export = (ROOT / "tools/voice/export-narration.html").read_text(encoding="utf-8")
    for f in files:
        if f.startswith("js/lessons/") and f.endswith(".js"):
            name = f.split("/")[-1]
            if f"lessons/{name}" not in index:
                failures.append(f"{f}: not loaded in index.html")
            if f"lessons/{name}" not in lint and not name.startswith("interview-"):   # the lint page checks narration only
                failures.append(f"{f}: not loaded in tools/lint-narration.html")
            # the voice export needs every lesson and its narration, not the extras or interview cards
            if f"lessons/{name}" not in export and not name.startswith(("interview-", "extras-")):
                failures.append(f"{f}: not loaded in tools/voice/export-narration.html, so its lessons would get no recorded voice")

    print(f"rules: {len(files)} tracked files checked")
    if failures:
        print("\nFAILED")
        for f in failures:
            print(f" - {f}")
        return 1
    print("All repository rules pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
