# Contributing to DataOrbit

Thanks for helping. This guide covers how work flows through the repo, how lessons are built, and what every change must pass.

## Workflow

1. **Open or pick an issue** first, so work is not duplicated. Small fixes can skip this.
2. **Branch from `main`** with a few plain words: `add-isolation-lesson`, `fix-map-crash`.
3. **Commit in small steps**, each with one short plain line saying what changed: `Add the isolation levels lesson`. No prefixes like `feat:` or `chore:`, no jargon.
4. **Open a pull request** into `main` with a plain title and a few short bullets on what changed and why. Link the issue (`Closes #12`). For anything visual, CI takes the screenshots for you (see below); attach a few of them.
5. **Checks must pass.** The maintainer, Mohammed Aldawod (@Mohammedaldaw), reviews every pull request and decides when it merges; please never merge your own. Pull requests are squash-merged, so the pull request title becomes the one commit on `main`, and the branch is deleted after merge.

`main` is protected: no direct pushes, no force pushes. If you work with an AI assistant, it must follow [CLAUDE.md](CLAUDE.md), which states these rules for assistants.

## Running locally

```bash
python -m http.server 8080      # or: powershell -ExecutionPolicy Bypass -File serve.ps1
```

Open http://localhost:8080. Edits show up on refresh; there is no build step.

## Checks

Every pull request runs these on GitHub (`.github/workflows/checks.yml`). The first four must pass before a pull request can merge.

| Check | What it catches | Run it locally |
|---|---|---|
| **Repository rules** | Committed binaries or audio, files over 2 MB, emoji in the interface, broken JSON, lesson files missing from `index.html` or the lint page, JavaScript syntax errors, broken workflow files | `python tools/ci/rules.py` |
| **Lessons, concept map and narration** | The lesson validator (every step of every lesson runs), concept map links, narration style, English only, and trick questions that were deleted or moved | `python tools/ci/check.py` |
| **Lessons, concept map and narration** (labs) | The SQL engine gives the same rows as SQLite, the pipeline simulator never loses an order without a reason, every challenge and incident has a right solution and a wrong trap, every column of a modeling exercise is right in one table only, the storage simulator opens the same files as a real table, and the Practice page works in a real browser | `python tools/ci/sql.py`, `python tools/ci/pipeline.py`, `python tools/ci/model.py`, `python tools/ci/storage.py` and `python tools/ci/practice.py` |
| **Accessibility and layout** | Text contrast, accessible names, touch targets, overflow and diagram layout on every page and lesson step, at desktop and phone width, in light and dark themes | `python tools/ci/audit.py` (about 4 minutes) |
| **Docker image** | The container builds and serves the site | `docker build -t dataorbit .` |
| **Plain pull request title** | Titles like `feat: add thing` or titles ending in a period | (see Workflow above) |
| **Screenshots for review** | Nothing; it captures every step of each lesson you changed, at desktop (light) and phone (dark) width | `python tools/ci/screenshots.py` |

Set up once, with Python 3.10 or later:

```bash
python -m pip install -r tools/ci/requirements.txt
python -m playwright install chromium
```

**Screenshots:** open your pull request's **checks** run, scroll to the bottom of its summary page, and download the **screenshots** artifact. Attach the relevant images to the pull request.

**Accessibility issues that already exist** on `main` are listed in `tools/ci/audit-known.json`, each with the GitHub issue that tracks it. They are reported but do not fail your pull request; anything new does. If you fix one, delete its entry in the same pull request.

## What happens after merge

- **The site deploys** to GitHub Pages automatically once the checks pass on `main` (`.github/workflows/deploy.yml`).
- **Releases** are cut by the maintainer by pushing a version tag (`git tag v1.2.0`, then `git push origin v1.2.0`). That creates a GitHub Release with notes from the merged pull requests and publishes the Docker image `ghcr.io/mohammedaldaw/dataorbit` (`.github/workflows/release.yml`).
- **Dependencies** (GitHub Actions, Playwright, the nginx base image) are updated by Dependabot once a month, grouped into one pull request per kind.

## Building a lesson

Read `docs/build-spec.md` (format and step actions) and `docs/narration-style.md` (how narration is written) before writing a lesson. In short:

- Lesson data lives in `js/lessons/*.js` and is pushed onto `window.DE_LESSONS`.
- Narration goes in a `story-*.js` file through `DE_NARRATE`, one line per step, at most 40 words, no digits or symbols, with `{n}` cue marks pointing at step actions.
- Foundations lessons are drawn by hand on one sheet: their drawings are in `sheet-*.js` (see section 2b of the build spec).
- "Try it" controls and sources go through `DE_EXTRAS`; interview tables and trick questions through `DE_INTERVIEW`.
- **Trick questions are spaced-repetition cards keyed by position: append new ones, never reorder or delete.**
- Add the lesson's ideas to the concept map in `js/graph-data.js`.
- **Every fact must be true.** Cite primary sources (official docs, specs, papers, or recognised books) in the lesson's `sources`. Mark volatile facts (versions, defaults, prices) with their version or date.
- English only, no emoji in the interface.

## Narration audio

Recorded narration is generated by `tools/voice/gen-voice.ps1` and is not stored in git. Do not commit audio files; pull requests change text, and recordings are regenerated by the maintainer.

To hear the narrator locally, download the recordings from the latest release: `python tools/voice/get_audio.py`, or on Windows `powershell -ExecutionPolicy Bypass -File tools\voice\get-audio.ps1`. Without them, lessons play with captions.

The maintainer publishes new recordings by tagging a release and then running `tools\voice\publish-audio.ps1 -Tag v1.2.0`, which attaches `dataorbit-audio-en.zip` to the release and redeploys the site with the voice.

## Contributor agreement

By submitting a contribution (code, lesson content, or anything else) to this repository, you agree that:

1. You created the contribution, or otherwise have the right to submit it under these terms.
2. You license your contribution under the same terms as the rest of the project: PolyForm Noncommercial 1.0.0 for code and CC BY-NC-SA 4.0 for content.
3. You also grant Mohammed Aldawod a perpetual, worldwide, non-exclusive, royalty-free, irrevocable license to use, reproduce, modify, distribute, sublicense and relicense your contribution, including under commercial terms.
4. You keep the copyright in your contribution, and you will be credited in the project history.

The pull request template asks you to confirm this with a checkbox. If you cannot agree, please open an issue instead of a pull request.

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). Be kind, be specific, assume good intent.
