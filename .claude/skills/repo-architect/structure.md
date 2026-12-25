# DataOrbit structure and naming

The canonical layout. Anything outside it is either an entry point listed here or a candidate for the audit.

## Folder map

| Path | Holds | Notes |
|---|---|---|
| `index.html` | The app shell; loads every script in order | Entry point |
| `css/` | `style.css` (theme tokens, base and flat diagram styles), `v2.css` (loaded after: full-width layout, home, player, stage, isometric scenes), `map.css` (concept map) | Colours only through variables (see `.claude/rules/brand.md`) |
| `js/` | App code: `app.js` (router, player, quiz, review), `engine.js` / `iso.js` / `scene3d.js` (diagram engines), `board.js` (board lessons), `map.js` + `map-layout.js` + `graph-data.js` + `graph-why.js` (concept map), `fsrs.js` (spaced repetition), `find.js` (search), `practice-index.js` (every lab exercise in one list), `coach.js` (today's list, weak spots, backup), `progress.js` (Progress page), `motion.js` (moving pictures or not), `cues.js` (narration cues) | No build step: plain browser scripts, no `import` |
| `js/lessons/` | Course content, flat, by file family (below) | Flat on purpose; families are the prefixes |
| `js/vendor/` | Third-party libraries, unmodified (`gsap.min.js`, `three.min.js`, `motion-canvas.min.js`) | Do not edit |
| `js/<lab>-*.js` | Practice labs, one prefix per lab: `sql-data.js` (content), `sql-engine.js`, `sql-lab.js` (page); `pipe-data.js`, `pipe-sim.js`, `pipe-lab.js`; `model-data.js`, `model-check.js`, `model-lab.js`; `store-sim.js`, `store-data.js`, `store-lab.js`; `mix-build.js`, `mix-lab.js`; `link-lab.js`; `mock-data.js`, `mock-lab.js`; styles in `css/practice.css` | A lab registers in `window.DE_LABS` |
| `audio/` | Index files in git (`manifest*.json`, `manifest.js`, `words*`, `boards.js`, `captions-ar.js`); recordings in `audio/en/` are not in git | Recordings come from a release |
| `tools/` | Browser QA tools: `validate.js`, `audit.js`, `lint-narration.html` | Loaded by CI and by hand in the console |
| `tools/ci/` | Python CI scripts (`check.py`, `rules.py`, `audit.py`, `tricks.py`, `screenshots.py`, `sql.py`, `pipeline.py`, `model.py`, `storage.py`, `practice.py`, `pages.py`, `coach.py`, `captions.py`), `requirements.txt`, `audit-known.json` | Import `BASE`, `ROOT`, `start_server` from `check.py` |
| `tools/voice/` | Narration pipeline and audio distribution: `gen-voice.ps1`, `align-words.ps1`, `align_words.py`, `export-narration.html`, `get-audio.ps1`, `get_audio.py`, `publish-audio.ps1` | Regenerating audio only when the maintainer says "generate" |
| `launcher/` | Windows tray launcher source, its build script and icon | Builds `DataOrbit.exe` (not in git) |
| `deploy/`, `Dockerfile` | nginx container and Kubernetes manifests | `Dockerfile` stays at the root by convention |
| `docs/` | Living docs: `architecture.md`, `build-spec.md`, `narration-style.md`, `lesson-audit.md` | |
| `docs/research/` | Research behind the course; `curriculum/` holds the curriculum report and its notes | Reference only |
| `docs/screenshots/readme/` | Images the README uses | Other screenshots come from CI artifacts, not git |
| `docs/archive/` | Finished project logs kept for history | Never edited, never referenced by living docs |
| `.github/` | Workflows, the `setup-browser` composite action, templates, Dependabot, CODEOWNERS | See `.claude/rules/ci.md` |
| `.claude/` | `settings.json`, path-scoped `rules/`, `skills/` | `settings.local.json` and `CLAUDE.local.md` are personal and gitignored |
| Root files | `README.md`, `CONTRIBUTING.md`, `CLAUDE.md`, `CHANGELOG.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE`, `LICENSE-CONTENT.txt`, `NOTICE`, `serve.ps1`, dotfiles | Nothing else belongs at the root |

## Where new things go

| Adding | Goes in | Name |
|---|---|---|
| Lessons for an existing module | Append to the module's file; a batch of new lessons goes in the next numbered file (`foundations3.js` after `foundations2.js`). Files today run about 500 to 800 lines | Module id, lowercase |
| Lessons for a new module | `js/lessons/<module>.js`, plus a cluster, colour and row in the concept map | Module id with hyphens: `ai-foundations` |
| A lesson's group, question and tools on the Learn page, and the job of a new tool (`DE_TOOLS`) | `js/lessons/outline.js` | Lesson id |
| The logo of a tool | `js/tool-icons.js` | Tool name, as in `DE_TOOLS` |
| Narration | `js/lessons/story-<module>.js` for the original modules; `story-added.js` for lessons in later files (`foundations3.js`, `ai-foundations.js`, `interviews.js`, `history.js`) | `story-` prefix |
| Storyboards of board lessons | `js/lessons/board-<module>.js`, next numbered file when it passes about 100 KB. New ones use `board-kit.js` | `board-` prefix |
| "Try it" controls and sources | `js/lessons/extras-<module>.js` | `extras-` prefix |
| Interview tables and trick questions | `js/lessons/interview-<module>.js` | `interview-` prefix |
| A diagram engine or app feature | `js/<feature>.js`, loaded from `index.html` before `app.js` needs it | Short lowercase noun |
| A practice lab | `js/<lab>-data.js`, an engine file, `js/<lab>-lab.js`, plus checks in `tools/ci/` | One short prefix |
| Styles | The existing file for that area; a new CSS file only for a new top-level view | |
| A CI check | `tools/ci/<check>.py` plus a job or step in `checks.yml` | Verb or noun, lowercase, underscores |
| A browser QA tool | `tools/<tool>.js` or `.html` | Lowercase, hyphens |
| A voice or audio script | `tools/voice/` | PowerShell: `verb-noun.ps1`; Python: `verb_noun.py` |
| A doc for contributors | `docs/<topic>.md`, linked from `CONTRIBUTING.md` or `docs/architecture.md` | Lowercase, hyphens |
| Research notes | `docs/research/<topic>/` | |
| Finished plans and logs | `docs/archive/` | |

General naming: lowercase file names with hyphens, except Python modules (underscores) and the standard root files (`README.md`, `LICENSE`). Branches: a few plain words with hyphens.

## Do not touch (without the maintainer asking)

- `js/vendor/` contents.
- Trick question order in `interview-*.js` (append only).
- `audio/en/` recordings, and running the voice scripts.
- `LICENSE`, `LICENSE-CONTENT.txt`, `NOTICE`, the contributor agreement in `CONTRIBUTING.md`.
- `.github/CODEOWNERS`, the branch ruleset, required check names.
- Port 8765 (the maintainer's launcher and saved progress depend on it).
- `docs/archive/`.
