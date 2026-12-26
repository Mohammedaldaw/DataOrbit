# DataOrbit structure and naming

The canonical layout. Anything outside it is either an entry point listed here or a candidate for the audit.

## Folder map

| Path | Holds | Notes |
|---|---|---|
| `index.html` | The app shell; loads every script in order | Entry point |
| `css/` | `style.css` (theme tokens, base styles), `v2.css` (loaded after: layout, home, player), `map.css` (concept map), `practice.css` (labs) | Colours only through variables (see `.claude/rules/brand.md`) |
| `js/app/` | The app: `app.js` (router, player, quiz, review), `board.js` (plays the lessons), `fsrs.js` (spaced repetition), `find.js` (search), `coach.js` (today's list, weak spots, backup), `progress.js` (Progress page), `motion.js` (moving pictures or not), `icons.js`, `tool-icons.js` (logos) | No build step: plain browser scripts, no `import` |
| `js/map/` | The concept map: `graph-data.js`, `graph-why.js`, `map-layout.js`, `map.js` | |
| `js/labs/` | Practice labs, one prefix per lab: `sql-*`, `pipe-*`, `model-*`, `store-*`, `mix-*`, `mock-*`, `link-lab.js`; `practice-index.js` lists every exercise | A lab registers in `window.DE_LABS` |
| `js/lessons/` | Lesson data, one file per module, and `outline.js`; the folders `story/` (words), `board/` (pictures), `pictures/` (one still of each lesson, drawn by a script), `extras/` ("Try it" and sources), `interview/` | The same module name in every folder |
| `js/vendor/` | Third-party libraries, unmodified (`gsap.min.js`, `motion-canvas.min.js`) | Do not edit |
| `audio/` | `boards.js` (when each word is spoken) and `captions-ar.js`; recordings in `audio/en/` are not in git | Recordings come from a release |
| `tools/` | Browser QA tools: `validate.js`, `audit.js`, `lint-narration.html` | Loaded by CI and by hand in the console |
| `tools/ci/` | Python CI scripts (`check.py`, `rules.py`, `audit.py`, `tricks.py`, `screenshots.py`, `pictures.py`, `sql.py`, `pipeline.py`, `model.py`, `storage.py`, `practice.py`, `pages.py`, `coach.py`, `captions.py`), `requirements.txt`, `audit-known.json` | Import `BASE`, `ROOT`, `start_server` from `check.py` |
| `tools/voice/` | Narration pipeline and audio distribution: `record.py` with `words.py` and `sound.py`, `get-audio.ps1`, `get_audio.py`, `publish-audio.ps1` | Regenerating audio only when the maintainer says "generate" |
| `launcher/` | Windows tray launcher source, its build script and icon, and `serve.ps1`, a small server that needs no installs | Builds `DataOrbit.exe` (not in git) |
| `deploy/` | `Dockerfile`, nginx settings and Kubernetes manifests | Build from the main folder: `docker build -f deploy/Dockerfile .` |
| `docs/` | Living docs: `architecture.md`, `build-spec.md`, `narration-style.md`, `CHANGELOG.md` | |
| `docs/research/` | Research behind the course; `curriculum/` holds the curriculum report and its notes | Reference only |
| `docs/screenshots/readme/` | Images the README uses | Other screenshots come from CI artifacts, not git |
| `docs/archive/` | Finished project logs kept for history | Never edited, never referenced by living docs |
| `.github/` | Workflows, the `setup-browser` composite action, templates, Dependabot, CODEOWNERS, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` | See `.claude/rules/ci.md` |
| `.claude/` | `settings.json`, path-scoped `rules/`, `skills/` | `settings.local.json` and `CLAUDE.local.md` are personal and gitignored |
| Root files | `README.md`, `CLAUDE.md`, `LICENSE`, `LICENSE-CONTENT.txt`, `NOTICE`, `index.html`, dotfiles | Nothing else belongs at the root; `rules.py` checks it |

## Where new things go

| Adding | Goes in | Name |
|---|---|---|
| Lessons for an existing module | Append to the module's file; a batch of new lessons goes in the next numbered file (`foundations3.js` after `foundations2.js`). Files today run about 500 to 800 lines | Module id, lowercase |
| Lessons for a new module | `js/lessons/<module>.js`, plus a cluster, colour and row in the concept map | Module id with hyphens: `ai-foundations` |
| A lesson's group, question and tools on the Learn page, and the job of a new tool (`DE_TOOLS`) | `js/lessons/outline.js` | Lesson id |
| The logo of a tool | `js/app/tool-icons.js` | Tool name, as in `DE_TOOLS` |
| Narration | `js/lessons/story/<module>.js`; `story/added.js` for lessons in later files (`foundations3.js`, `ai-foundations.js`, `interviews.js`, `history.js`) | Module id |
| The picture of a lesson | `js/lessons/board/<module>.js`, next numbered file when it passes about 100 KB. New ones use `board/kit.js` | Module id |
| The still of a lesson on the Learn page | `js/lessons/pictures/<lesson-id>.webp`, drawn by `python tools/ci/pictures.py --lessons <id>`, never by hand | Lesson id |
| "Try it" controls and sources | `js/lessons/extras/<module>.js` | Module id |
| Interview tables and trick questions | `js/lessons/interview/<module>.js` | Module id |
| An app feature | `js/app/<feature>.js`, loaded from `index.html` before `app.js` needs it | Short lowercase noun |
| A practice lab | `js/labs/<lab>-data.js`, an engine file, `js/labs/<lab>-lab.js`, plus checks in `tools/ci/` | One short prefix |
| Styles | The existing file for that area; a new CSS file only for a new top-level view | |
| A CI check | `tools/ci/<check>.py` plus a job or step in `checks.yml` | Verb or noun, lowercase, underscores |
| A browser QA tool | `tools/<tool>.js` or `.html` | Lowercase, hyphens |
| A voice or audio script | `tools/voice/` | PowerShell: `verb-noun.ps1`; Python: `verb_noun.py` |
| A doc for contributors | `docs/<topic>.md`, linked from `.github/CONTRIBUTING.md` or `docs/architecture.md` | Lowercase, hyphens |
| Research notes | `docs/research/<topic>/` | |
| Finished plans and logs | `docs/archive/` | |

General naming: lowercase file names with hyphens, except Python modules (underscores) and the standard root files (`README.md`, `LICENSE`). Branches: a few plain words with hyphens.

## Do not touch (without the maintainer asking)

- `js/vendor/` contents.
- Trick question order in `js/lessons/interview/` (append only).
- `audio/en/` recordings, and running the voice scripts.
- `LICENSE`, `LICENSE-CONTENT.txt`, `NOTICE`, the contributor agreement in `.github/CONTRIBUTING.md`.
- `.github/CODEOWNERS`, the branch ruleset, required check names.
- Port 8765 (the maintainer's launcher and saved progress depend on it).
- `docs/archive/`.
