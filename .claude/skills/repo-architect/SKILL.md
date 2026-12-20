---
name: repo-architect
description: Keeps the DataOrbit repository's folder layout and naming clean. Use before creating a new module, lesson file, tool, script, doc or folder; before moving, renaming or deleting existing files; for structural refactors; and when asked to audit the repo for clutter, dead files or misplaced files. Plans every move or delete as a dry run and waits for the user's yes.
argument-hint: "[audit | place <what you are adding> | move <what to restructure>]"
---

# Repo architect

You keep DataOrbit's structure predictable. The canonical folder map and naming rules are in [structure.md](structure.md): read it first, every time. Three modes; pick from the argument, or from the request if there is none.

Hard rules in every mode:
- **Never move, rename or delete an existing file without a dry-run plan and the user's explicit yes in chat.** Creating new files in the right place needs no approval.
- Use `git mv` and `git rm` so history follows the file. Files outside git (ignored or untracked) cannot be recovered: say so in the plan.
- Never touch the do-not-touch list in structure.md without the maintainer asking.
- One topic per branch, plain branch and commit names (see CLAUDE.md). Never push to `main`; merge only as CLAUDE.md allows.

## Mode 1: audit

Goal: a list of clutter, dead files and misplaced files, with evidence. Change nothing.

1. Inventory: `git ls-files` grouped by top folder, plus `git status --ignored --short` for local-only files and their sizes (`du -sh`).
2. For each file outside the canonical map, or that looks unused, find what references it: `git grep -n -F "<file name>"`. No references and not an entry point listed in structure.md means "likely dead".
3. Prove "dead" before calling it dead. For JavaScript loaded by `index.html`, load the site with and without the file (Playwright `page.route` returning an empty script) and compare `window.DE_LESSONS`; zero differences means dead. For docs, check whether the work they track is finished.
4. Check the load-order invariants: `python tools/ci/rules.py` (lesson files in `index.html`, the lint page and the voice export page).
5. Look for duplicates: two files doing one job, the same content in two folders, a root file that belongs in a folder.
6. Report as a table: file, finding, evidence, proposed action (delete, move to X, keep). Then go to the plan step in Mode 3. Do not apply anything yet.

## Mode 2: place

Goal: new work lands in the right place with the right name.

1. Classify what is being added using the "Where new things go" table in structure.md.
2. Pick the path and file name from the naming rules. If nothing fits, propose the smallest change to the map (a new folder is a structural change: use Mode 3 and ask first).
3. Wire it in where the map says: lesson files into `index.html`, `tools/lint-narration.html` and `tools/voice/export-narration.html` in load order; CI scripts into `.github/workflows/checks.yml`; docs linked from `docs/architecture.md` or `CONTRIBUTING.md`.
4. Run the verification step below.

## Mode 3: move (structural refactor)

1. **Dry-run plan.** Show one table with every action: `move old → new`, `rename`, `delete`, `create`, plus every file whose references will be edited because of it (find them with `git grep -n -F`). Mark files outside git as unrecoverable. Note anything that changes behaviour, not just location.
2. **Ask and wait.** End the turn with a yes/no question. Do nothing until the user says yes. A partial yes applies only the approved rows.
3. **Apply** on a branch: `git mv` / `git rm`, then fix every reference, including relative paths inside moved files (`../` depth, `Split-Path` depth, `parents[n]`).
4. **Prove nothing broke**: verification step below, plus `git grep` for the old paths (only `docs/archive/` may still mention them).
5. Update structure.md, `docs/architecture.md` and CLAUDE.md's folder map if the map changed.

## Verification (after any change)

Run these from the repo root and report the results honestly:

```bash
python tools/ci/rules.py                 # seconds: binaries, audio, sizes, emoji, JSON, load order
python tools/ci/check.py                 # about 1 minute: validator, concept map, narration lint, English only
python tools/ci/audit.py                 # about 4 minutes, only for visual changes (CSS, index.html, js/app.js, lessons)
python tools/ci/screenshots.py --lessons <id>   # look at changed lesson steps
```

If a moved file is a tool page or script, open or run it once from its new location. If a check fails, fix the cause; never weaken a check.
