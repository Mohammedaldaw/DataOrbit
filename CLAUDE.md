# CLAUDE.md

Working rules for the DataOrbit repository. Every contributor follows them, and so does any coding assistant a contributor uses (this file name is the one those tools read). Read this before changing anything. Details live in `CONTRIBUTING.md`, `docs/build-spec.md` and `docs/narration-style.md`.

## What DataOrbit is

An interactive course of animated, narrated lessons on data engineering and AI, built as a static site: plain HTML, CSS and JavaScript, no build step, no backend. It serves two goals, and every change must serve at least one:

1. **Real understanding** without walls of text: animations, step-by-step visuals, the concept map.
2. **Fast interview refresh**: the "X vs Y, when to use each" answers, trick questions and spaced repetition.

**Build things fully or not at all.** Nothing weak, partial or unneeded. Plan first, then build.

## Git workflow (mandatory)

- **Never push to `main`.** `main` is protected. All work happens on a branch and lands through a pull request.
- **One topic per branch.** Commit only work that passes the checks below; never commit broken or half-done work.
- **Pull requests:** link the issue, add screenshots for visual changes, and wait for the `checks` workflow to pass.
- **Only the maintainer, Mohammed Aldawod (@Mohammedaldaw), merges pull requests.** An assistant opens the pull request, makes the checks pass, reports that it is ready, and stops. It never merges, force-pushes, rewrites published history, or changes branch protection.
- Do not commit generated narration audio (`audio/en/`, `audio/ar/`, `audio/samples/`), built binaries (`*.exe`), or secrets.

## Writing style for branches, commits and pull requests

Write like a person, short and to the point. No jargon, no prefixes such as `feat:`, `fix:` or `chore:`.

- **Branch:** a few plain words joined by hyphens: `add-isolation-lesson`, `fix-map-crash`.
- **Commit:** one short line that says what changed, under about 60 characters: `Add the isolation levels lesson`, `Fix the map crash after adding a module`. Add a second line only when the reason is not obvious.
- **Pull request title:** the same style; it becomes the commit on `main`.
- **Pull request description:** what changed and why in a few short bullets, plus screenshots for visual changes. No filler.
## Checks to run before every commit

```bash
python -m pip install -r tools/ci/requirements.txt
python -m playwright install chromium
python tools/ci/check.py
```

This runs the lesson validator, the concept map audit, the narration lint and the English-only scan in a headless browser, exactly like CI. Also run `python tools/ci/rules.py` (seconds). For visual changes, run `python tools/ci/audit.py` (about 4 minutes; it fails on any issue not listed in `tools/ci/audit-known.json`) and look at the steps with `python tools/ci/screenshots.py --lessons <id>`: the audit does not catch every overlap.

CI (`.github/workflows/checks.yml`) runs all of these on every pull request, plus the Docker image build, a check that trick questions were only appended, and a plain-title check. Required checks must pass before merge; never weaken a check or add to `audit-known.json` to get a pull request through. Fix the cause, or open an issue and ask the maintainer. After merge, `deploy.yml` publishes the site to GitHub Pages; pushing a `v*.*.*` tag runs `release.yml` (GitHub Release and Docker image on GHCR).

## Content rules

- **English only.** No Arabic text, no `ar:` keys, no right-to-left layouts, no Arabic voices.
- **No emoji in the interface.**
- **Every fact must be true.** Use primary sources (official docs pinned to a version, specs, peer-reviewed papers, recognised books). Verify anything uncertain before writing it; leave it out if it cannot be verified. Version-stamp volatile facts (defaults, versions, prices) in the deep-dive text.
- **Every number spoken must be visible on screen**, and on-screen data must agree with itself. Draw structures (blocks, files, partitions); do not describe them in a note.
- Every lesson explains why the thing exists, when to use it versus the alternative (with real business cases), what it costs, and gives an interview-ready answer.
- **Step budget:** about 8 to 11 steps per lesson. More material goes to the deep dive, the Interview tab, or a new lesson.
- The running example is a food delivery app in Riyadh.

## Brand and colours

Everything DataOrbit makes, inside the site or outside it (app icon, launcher, screenshots, social images), uses this one palette. The source of truth is the `:root` variables in `css/style.css`; if a colour changes there, update this table in the same pull request.

- **In CSS, use the variables**, never raw hex in components: `var(--accent)`, `var(--ink)`, `var(--panel)`. Every new colour needs a light and a dark value, defined in all three theme blocks of `style.css` (`:root`, the `prefers-color-scheme: dark` block, `[data-theme="dark"]`).
- **One accent.** Coral is the only brand colour. Anything that says "this is DataOrbit" (logo, primary buttons, the current item) is the accent with the accent ink on top. Do not bring in a second brand colour (no teal, blue or purple logos).
- **Meaning colours are for meaning only.** The `--t-*`, `--c-*` and `--z-*` colours label things inside lessons (a source, a write, an error, a bronze layer). Never use them for branding or decoration.
- Outside the site (images, icons), use the dark values: the app is used mostly in dark mode, and coral on dark is the look people know.

| Role | Variable | Light | Dark |
|---|---|---|---|
| Accent (brand) | `--accent` | `#B04A25` | `#E8794E` |
| Text on accent | `--accent-ink` | `#FFFFFF` | `#1A120D` |
| Accent tint | `--accent-soft` | `#F6E2D8` | `#3A2418` |
| Page background | `--bg` | `#F5F2EC` | `#14130F` |
| Panel / card | `--panel` | `#FFFDF9` | `#1F1D19` |
| Main text | `--ink` | `#1F1D1A` | `#F1EDE5` |
| Secondary text | `--ink-2` | `#57524A` | `#BDB6A9` |
| Lines | `--line` | `#E2DDD3` | `#2E2B25` |
| Focus ring | `--focus` | `#1F5FBF` | `#8AB8FF` |
| Read / write / ok / warn / error | `--c-read` `--c-write` `--c-ok` `--c-warn` `--c-err` | `#2869B0` `#B04A25` `#23744A` `#8F6200` `#B83232` | `#69AEF5` `#E8794E` `#5CC68A` `#E6B04A` `#EF6B6B` |

**The mark.** The app icon is **Planet D**: a solid D whose round hole holds a planet, in accent ink `#1A120D` on an accent `#E8794E` rounded square (corner radius 22 % of the side). It is drawn in `launcher/build.ps1`; rebuild with that script, never edit `launcher/app.ico` by hand. Keep the mark flat: no gradients, shadows or outlines. The site header logo and the favicon still use the older orbit glyph; when they change, they move to Planet D in these same colours.

## Lesson data rules

- Lessons live in `js/lessons/*.js` and push onto `window.DE_LESSONS`. New files must be added to `index.html` and `tools/lint-narration.html` in load order (lesson files, then `story-*`, `extras-*`, `interview-*`).
- **Step state is cumulative:** going to step N replays steps 1 to N-1. Anything a step changes (labels, states, tables, visibility) must be reset by a later step that needs the original.
- Show one docked table per step and hide the previous one; two tables overlap on narrow screens.
- **Narration** (`DE_NARRATE` in a `story-*.js` file): exactly one line per step; at most 40 words; no digits, symbols, parentheses or dashes; `{n}` cue marks point at index n of that step's `do` array and must be in ascending order; no step starts with "So"; at most two steps per module start with "Now", "Here" or "This"; the last step is a habit, not a summary. Appending actions to the end of a `do` array keeps existing cue indexes valid; inserting does not.
- **Trick questions** (`DE_INTERVIEW`) are spaced-repetition cards keyed by position: append new ones, never reorder or delete. To retire one, fix its text in place.
- "Try it" controls (`DE_EXTRAS` knobs) use `from` and `to` to stay on the right steps; update them when steps are inserted.
- New ideas go into the concept map (`js/graph-data.js`): concepts point at a real lesson step, links have a type (`needs`, `vs`, `feeds`, `part`, `solves`) and a sentence. New modules need a cluster entry, a `--m-<id>` colour in `css/map.css` (light and dark), and a place in `ROWS` in `js/map.js`.

## Voice

**Do not regenerate narration audio** (`tools/gen-voice.ps1`, `tools/align-words.ps1`) unless the maintainer explicitly says "generate". Steps whose text changed play with captions until then; that is expected.

## Local preview

Serve the folder with any static server (`python -m http.server 8790`). Do not use port 8765: the maintainer's desktop launcher uses it, and saved progress is tied to it.
