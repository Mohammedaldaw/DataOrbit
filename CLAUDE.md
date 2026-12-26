# CLAUDE.md

Working rules for the DataOrbit repository. Every contributor follows them, and so does any coding assistant a contributor uses. Area-specific rules load automatically from `.claude/rules/` when you touch those files (lessons, brand and CSS, CI). Deeper reference: `docs/architecture.md` (how the site fits together), `docs/build-spec.md` (lesson format), `docs/narration-style.md`, `.github/CONTRIBUTING.md`.

## What DataOrbit is

An interactive course of animated, narrated lessons on data engineering and AI, built as a static site: plain HTML, CSS and JavaScript, no build step, no backend. Every change must serve at least one goal:

1. **Real understanding** without walls of text: animations, step-by-step visuals, the concept map.
2. **Fast interview refresh**: the "X vs Y, when to use each" answers, trick questions and spaced repetition.

**Build things fully or not at all.** Nothing weak, partial or unneeded. Plan first, then build.

## Commands

Set up once (Python 3.10+): `python -m pip install -r tools/ci/requirements.txt` then `python -m playwright install chromium`.

| Task | Command | Notes |
|---|---|---|
| Build | none | Static site. Only the Windows launcher builds: `powershell -ExecutionPolicy Bypass -File launcher/build.ps1` |
| Run locally | `python -m http.server 8790` | Or `launcher/serve.ps1 -Port 8790`. Never port 8765 (the maintainer's launcher and saved progress) |
| Test | `python tools/ci/check.py` | Lesson validator (runs every step), concept map audit, narration lint, English only. About 1 minute |
| Test the labs | `python tools/ci/sql.py`, `python tools/ci/pipeline.py`, `python tools/ci/model.py`, `python tools/ci/storage.py`, `python tools/ci/practice.py` | SQL engine against SQLite, pipeline simulator on random settings, storage simulator against a real table, every challenge, incident and modeling exercise; then the Practice page in a real browser. Under 2 minutes |
| Test the pages | `python tools/ci/pages.py` | Back buttons, scroll position, search, kept sessions, dead ends, phone menu. Under 1 minute. To run checks side by side, give each its own `DATAORBIT_TEST_PORT` |
| Test the learner's record | `python tools/ci/coach.py` | Today's list, recall, chatbot prompt, backup and restore, Connections. Under 1 minute |
| Test the captions | `python tools/ci/captions.py` | Arabic captions against the English ones: none missing, none out of date, short enough to read. Seconds |
| Lint | `python tools/ci/rules.py` | Binaries, audio, file sizes, emoji, JSON, every script loaded, a tidy main folder. Seconds. Narration lint is inside `check.py`; CI also runs `node --check` on every JS file and `actionlint` on workflows |
| Typecheck | none | Plain browser JavaScript, no TypeScript |
| Accessibility | `python tools/ci/audit.py` | Every page and step, desktop and phone, light and dark. About 8 minutes, or half with `--width desktop` and `--width phone` side by side, each on its own `DATAORBIT_TEST_PORT`. Run for visual changes |
| Learn page pictures | `python tools/ci/pictures.py --lessons <id>` | After a change to a lesson's board |
| Screenshots | `python tools/ci/screenshots.py --lessons <id>` | Look at changed steps; the audit misses some overlaps |
| Container | `docker build -f deploy/Dockerfile -t dataorbit .` | |

Before every commit: `rules.py` and `check.py`; for visual changes also `audit.py` and a look at the screenshots. CI runs all of them on every pull request.

## Folder map

| Path | What goes there |
|---|---|
| `index.html` | App shell; loads every script in order |
| `css/` | `style.css` (tokens, base), `v2.css` (layout, player), `map.css` (concept map), `practice.css` (labs) |
| `js/app/` | The app: `app.js` (pages, player, quiz, review), `board.js` (plays the lessons), daily plan and Progress page (`coach.js`, `progress.js`), search (`find.js`), `fsrs.js`, `motion.js`, icons |
| `js/map/` | The concept map |
| `js/labs/` | Practice labs, one prefix each: `sql-*`, `pipe-*`, `model-*`, `store-*`, `mix-*`, `mock-*`, `link-lab.js`, and `practice-index.js` |
| `js/lessons/` | Course content: `<module>.js` data, `outline.js` the Learn page (groups, questions, tools); `story/` the words, `board/` the pictures, `pictures/` a still of each lesson, `extras/` "Try it" and sources, `interview/` interview content |
| `js/vendor/` | Third-party libraries. Do not edit |
| `audio/` | `boards.js` (when each word is spoken) and `captions-ar.js`; recordings (`audio/en/`) are not in git |
| `tools/` | Browser QA tools: `validate.js`, `audit.js`, `lint-narration.html` |
| `tools/ci/` | Python CI scripts and `audit-known.json` |
| `tools/voice/` | `record.py` records a lesson; scripts to download and publish the recordings |
| `launcher/` | Windows tray launcher source and icon, and `serve.ps1` |
| `deploy/` | Dockerfile, nginx and Kubernetes |
| `docs/` | Living docs and the changelog; `docs/research/` research, `docs/archive/` finished logs (read-only) |
| `.github/` | Contributing guide, code of conduct, security policy, workflows, templates, Dependabot |
| `.claude/` | Shared settings, path-scoped rules, skills |

Full map, naming rules and "where new things go": `.claude/skills/repo-architect/structure.md`.

**Structure rule:** follow this layout. **Before creating a new module, file family, tool, script, doc or folder, or before moving, renaming or deleting files, invoke `/repo-architect`.** It places new work correctly and requires a dry-run plan and the user's yes before any move or delete. Nothing new goes at the repository root.

**Experience:** every page has a way back and a next step, and gives the reason behind a fact. Run `/ux-sweep` after adding a page, lab or menu item.

**Do not touch without the maintainer asking:** `js/vendor/`, the order of existing trick questions, `audio/en/` and the voice scripts, the license files and contributor agreement, `CODEOWNERS`, the branch ruleset and required check names, port 8765, `docs/archive/`.

## Git workflow (mandatory)

- **Never push to `main`.** All work happens on a branch and lands through a squash-merged pull request.
- **One topic per branch.** Commit only work that passes the checks; never commit broken or half-done work.
- **Pull requests:** link the issue (`Closes #12`), add screenshots for visual changes (CI attaches them as the `screenshots` artifact), and wait for the checks.
- **Only the maintainer, Mohammed Aldawod (@Mohammedaldaw), decides what merges.** An assistant opens the pull request, makes the checks pass, reports that it is ready, and asks. It squash-merges only after the maintainer approves that pull request in the session, and only with every required check green; one approval covers one pull request. It never bypasses or changes branch protection, force-pushes, or rewrites published history.
- **Never weaken a check** to get a pull request through, and never add to `tools/ci/audit-known.json` to hide a new issue. Fix the cause, or open an issue and ask the maintainer.
- Do not commit narration audio, built binaries (`*.exe`), or secrets.

## Writing style for branches, commits and pull requests

Write like a person, short and to the point. No jargon, no prefixes such as `feat:`, `fix:` or `chore:` (CI rejects them in titles).

- **Branch:** a few plain words joined by hyphens: `add-isolation-lesson`, `fix-map-crash`.
- **Commit:** one short line that says what changed, under about 60 characters: `Add the isolation levels lesson`. Add a second line only when the reason is not obvious.
- **Pull request title:** the same style; it becomes the commit on `main`.
- **Pull request description:** what changed and why in a few short bullets. No filler.

## Content rules

- **English only, except the captions.** The voice, the lessons and the interface are in English: no `ar:` keys, no right-to-left layouts, no Arabic voices. The one exception is `audio/captions-ar.js`, Arabic captions the learner can pick. When the English captions change, change them too (`python tools/ci/captions.py`).
- **No emoji in the interface.**
- **Every fact must be true.** Use primary sources (official docs pinned to a version, specs, peer-reviewed papers, recognised books). Verify anything uncertain before writing it; leave it out if it cannot be verified. Version-stamp volatile facts (defaults, versions, prices) in the deep-dive text.
- **Every number spoken must be visible on screen**, and on-screen data must agree with itself. Draw structures (blocks, files, partitions); do not describe them in a note.
- Every lesson explains why the thing exists, when to use it versus the alternative (with real business cases), what it costs, and gives an interview-ready answer.
- The running example is a food delivery app in Riyadh.
- Lesson format, narration and trick-question rules: `.claude/rules/lessons.md`. Colours and the logo: `.claude/rules/brand.md`.

## Voice

**Do not regenerate narration audio** (`tools/voice/record.py`) unless the maintainer explicitly says "generate". Steps whose text changed play with captions until then; that is expected. `.claude/settings.json` makes Claude Code ask before running this script.
