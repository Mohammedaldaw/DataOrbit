"""Repository rules from CLAUDE.md and CONTRIBUTING.md that a machine can check. Fast, no browser.

    python tools/ci/rules.py

  1. No built binaries in git (*.exe, *.pdb, *.dll).
  2. No narration recordings in git (audio/en/, audio/ar/, audio/samples/, *.wav, *.mp3, *.ogg).
  3. No file over 2 MB in git (large assets belong in a release).
  4. No emoji in the interface (index.html, js/, css/).
  5. Every tracked .json file parses.
  6. Every script is loaded: each file in js/ is in index.html, and every lesson file but the interview ones is in
     tools/lint-narration.html.
  7. The main folder stays tidy: only the files listed in ROOT_FILES.
  8. Every lesson in js/lessons/outline.js has its picture (tools/ci/pictures.py draws them), and no picture is left over.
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
ROOT_FILES = {".editorconfig", ".gitattributes", ".gitignore", "CLAUDE.md", "LICENSE", "LICENSE-CONTENT.txt", "NOTICE", "README.md", "index.html"}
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
    for f in files:
        if f.startswith("js/") and f.endswith(".js"):
            if f'src="{f}"' not in index:
                failures.append(f"{f}: not loaded in index.html")
            if f.startswith("js/lessons/") and "/interview/" not in f and f'src="../{f}"' not in lint:   # the lint page checks narration only
                failures.append(f"{f}: not loaded in tools/lint-narration.html")
        if "/" not in f and f not in ROOT_FILES:
            failures.append(f"{f}: nothing new goes in the main folder; see .claude/skills/repo-architect/structure.md for its place")

    lessons = set(re.findall(r"^    '?([a-z0-9-]+)'?: \['", (ROOT / "js/lessons/outline.js").read_text(encoding="utf-8"), re.M))
    pictures = {pathlib.PurePosixPath(f).stem for f in files if f.startswith("js/lessons/pictures/")}
    for lid in sorted(lessons ^ pictures):
        failures.append(f"{lid}: " + ("no picture for the Learn page; run python tools/ci/pictures.py --lessons " + lid if lid in lessons else "a picture without a lesson in js/lessons/pictures/"))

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
