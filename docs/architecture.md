# DataOrbit architecture

How the site is put together, for anyone changing more than one lesson. The folder map and naming rules for new files are in `.claude/skills/repo-architect/structure.md`; the lesson format is in `build-spec.md`.

## The site in one paragraph

DataOrbit is a static site: `index.html` loads plain browser scripts in a fixed order, with no bundler, no modules and no backend. Lesson files push plain objects onto global arrays, later files enrich those objects in place, and `js/app.js` reads the finished data and renders everything through a hash router (`#/`, `#/lesson/<id>`, `#/map`, `#/review`, `#/cheatsheet`). Progress, favorites and review schedules live in the browser's `localStorage`, keyed by the site address.

## Script load order (`index.html`)

Order matters: each group relies on the ones before it.

0. **`js/motion.js`** comes first: `DEMotion` decides if pictures move. They do unless the learner turns movement down on the Progress page; the Windows setting that switches off animation effects no longer ends a simulation at once.
1. **Diagram engines:** `js/engine.js` (flat SVG), `js/iso.js` (isometric SVG), `js/vendor/three.min.js`, `js/vendor/gsap.min.js`, `js/scene3d.js` (3D), `js/vendor/motion-canvas.min.js` with `js/board.js` (board lessons: one black board, one recording, one clock).
2. **`js/lessons/outline.js`:** the parts of the Learn page in order (`DE_PARTS`), and for each lesson its group, the question it answers and its tools (`DE_OUTLINE`). `DE_TOOLS` sorts the tools by their job for the page "Find by tool", and `js/tool-icons.js` (`DEToolIcon`) has their logos. `tools/validate.js` fails when a lesson has no entry or a tool has no place or no icon.
   **Lesson data** (each starts with `window.DE_LESSONS = window.DE_LESSONS || []` and pushes lessons): `foundations.js`, `foundations2.js`, `modeling.js`, `pipelines.js`, `streaming.js`, `storage.js`, `quality-ai.js`, `foundations3.js`, `ai-foundations.js`, `interviews.js`, `history.js`.
3. **`narrate.js`** defines the three enrichers: `DE_NARRATE`, `DE_EXTRAS`, `DE_INTERVIEW`.
4. **Narration:** `story-*.js` call `DE_NARRATE({ lessonId: [{ en }, ...] })`, one line per step. `story-added.js` covers the lessons from step 2's later files.
   **Storyboards:** `board-*.js` call `DE_BOARDS` to attach the board of each `view: 'board'` lesson. `board-kit.js` loads before them: a short way to write a board as a list of scenes.
5. **Extras:** `extras-*.js` call `DE_EXTRAS` to attach the "Try it" knob and the sources list.
6. **Interview:** `interview-*.js` call `DE_INTERVIEW` to attach the 30-second answer, comparison tables and trick questions (`lesson.iv`).
7. **Runtime helpers:** `js/cues.js` (narration cue marks), `audio/manifest.js` (`DE_AUDIO`: which recorded clips exist, with text hashes), `audio/words.js` (`DE_WORDS`: word timings for highlighted captions), `audio/boards.js` (`DE_BOARD_WORDS`: when every word of a board lesson is spoken), `js/fsrs.js` (spaced repetition).
   **Arabic captions:** `audio/captions-ar.js` (`DE_CAPTIONS_AR`) is not in `index.html`. `js/board.js` loads it the first time somebody picks Arabic, and shows each line at the time of its English caption.
8. **Concept map:** `js/graph-data.js` (concepts and typed links), `js/map-layout.js` (where every node sits and how every link is routed around the others), `js/map.js` (drawing and interaction).
9. **`js/app.js`** last: router, lesson player, quiz, review, Interview tab, settings.

Two other pages load the same files and must stay in step (`tools/ci/rules.py` checks it):
- `tools/lint-narration.html`: every file except `interview-*`; prints the narration lint report.
- `tools/voice/export-narration.html`: lesson data, `story-*` and `board-*`; prints each step's narration as JSON for the voice pipeline. Board lessons are left out of the output, because each has one recording for the whole lesson.

## A lesson's life

1. A lesson object (id, module, steps with `do` actions, deep dive, quiz, rules) is pushed in a lesson data file.
2. `DE_NARRATE` replaces each step's spoken line; `DE_EXTRAS` and `DE_INTERVIEW` add the knob, sources and interview content.
3. `app.js` renders the lesson. Going to step N replays steps 1 to N-1, so step state is cumulative.
4. When a recorded clip exists in `DE_AUDIO` and its text hash matches the current narration, the player plays it; otherwise it shows captions. That is why text edits are safe before audio is regenerated.
5. A board lesson plays `audio/en/<lesson>/lesson.mp3` from start to end; its steps are places in that recording. Its text and its recording have to match word for word (`tools/validate.js` checks it).

## Getting in and out

- **Back.** Every page below a top-level one starts with `back(href, label, options)` in `js/app.js` (labs get it as `api.back`). It names where it goes and carries `data-up`, which makes the router restore the scroll position there. Never build a page without one.
- **Search.** `js/find.js` indexes lessons, map concepts, lab exercises and trick questions the first time someone types.
- **Lessons and labs.** `js/practice-index.js` lists every exercise with the lesson that explains it, so each side links to the other.

## The learner's record

`js/coach.js` reads the saved answers and decides what to show; it has no page of its own.

- **Today** (home page) is made once a day and kept in `dea.today`, so ticking something off does not reshuffle the list.
- **Weak spots** are questions whose latest answer was wrong. The idea underneath comes from the map's `needs` links.
- **What stayed** counts an answer only when at least 20 hours passed since that question was last seen.
- **Backup** writes the keys listed in `READ` to a file. Restoring checks the shape of every value, joins it with what is there, and never removes anything. **A new saved key belongs in that list**, or it is lost when someone changes device.

## The Practice page

`#/practice` lists the labs, and `#/practice/<lab>/<item>` opens one. A lab pushes an object onto `window.DE_LABS` (the fields are described above `renderPractice` in `js/app.js`), and `app.js` mounts and unmounts it. Solved items are saved as FSRS cards, so they come back like quiz questions, on the Review page. Why the labs work the way they do, and what to build next: `research/interactive-learning/report.md`.

The lab files load after the runtime helpers (step 7) and before the concept map.

**SQL lab.** `js/sql-data.js` holds the tables and challenges, and `js/sql-lab.js` draws the page. `js/sql-engine.js` parses a query, runs the clauses in the order a database does, and keeps the rows after each one. It follows PostgreSQL where databases differ, and refuses what it does not support with a plain sentence. `tools/ci/sql.py` compares it with SQLite on hundreds of queries. Each answer is checked on the visible rows and on a hidden second data set, so typing the answer by hand does not pass. To add a challenge, append it to `js/sql-data.js`; `sql.py` checks that its solution is right and its usual mistake is wrong.

**Pipeline lab.** `js/pipe-sim.js` simulates a queue with partitions, a consumer group, saved positions, crashes, retries and event-time windows, one second at a time. It is deterministic: the same settings always give the same run, so a fix is compared on the same orders. `js/pipe-lab.js` draws the recorded run on a canvas and tells it in words underneath. `js/pipe-data.js` holds the incidents; `tools/ci/pipeline.py` checks that each one fails at the start, passes with its fix and still fails with the tempting fix, and tries the simulator's rules on hundreds of random settings.

**Modeling lab.** `js/model-data.js` holds one wide table per exercise and the tables it should become. `js/model-check.js` judges a column from the rows: it either clashes (one row would need two values) or repeats (stored, or added up, too often). `js/model-lab.js` is the page, and answers one report question from the wide table and from the finished model with the SQL lab's engine. `tools/ci/model.py` tries every column in every table. When you add an exercise, the sample rows must show why each wrong table is wrong, and that check tells you when they do not.

**Storage lab.** `js/store-sim.js` lays a table out as files for a partitioning, sort order, file size and format, and works out which files each query opens. `js/store-lab.js` draws every partition and file on a canvas and lists the same numbers as text. `js/store-data.js` holds the exercises. `tools/ci/storage.py` builds a real table row by row, measures each file's min and max, and checks that the simulator opens the same files.

**Mixed practice.** `js/mix-build.js` turns lesson quizzes and the other labs into "which one is right?" questions, so it has no content of its own. Wrong options for pipelines and storage are run in the simulators first, so none of them works by accident. `js/mix-lab.js` runs the session. Quiz answers update the lesson's own cards.

**Connections.** `js/link-lab.js` asks about the links in `js/graph-data.js` and answers with `js/graph-why.js`. The map's Challenge mode writes to the same cards (`dea.linkCards`).

**Mock interview.** `js/mock-data.js` holds the questions, checklists and answers: whole interviews (`DE_MOCKS`) and more single questions (`DE_ASKS`). `js/mock-lab.js` has two ways to use them. One question at a time, without a clock and with the checklist right after your answer (cards in `dea.askCards`), and the timed interview with grading at the end (`dea.mockCards`). Queries are checked like in the SQL lab.

## Narration audio pipeline (maintainer only)

`tools/voice/gen-voice.ps1` reads `export-narration.html`, synthesizes changed lines with the local TTS setup in the sibling `tts-lab` folder, and writes `audio/en/<lesson>/<step>.wav` and `audio/manifest*`. `align-words.ps1` (with `align_words.py`) writes word timings to `audio/words*`. Recordings are not committed: `publish-audio.ps1` attaches them to a GitHub Release as `dataorbit-audio-en.zip`, and `get-audio.ps1` / `get_audio.py` download them. Run the generators only when the maintainer says "generate".

## Quality gates and delivery

- **Pull requests** (`.github/workflows/checks.yml`): repository rules, the lesson validator, concept map audit, narration lint and English-only scan, the trick-question append check, the accessibility and layout audit, a Docker smoke test, screenshots of changed lessons, and a plain-title check (`pr-title.yml`). Details: `CONTRIBUTING.md`, "Checks".
- **Merges to `main`** are squash-only and need the required checks. `deploy.yml` then publishes `index.html`, `css/`, `js/` and the audio index files (plus recordings, when a release has them) to GitHub Pages.
- **Releases:** a `v*.*.*` tag runs `release.yml`, which creates the GitHub Release and publishes `ghcr.io/mohammedaldaw/dataorbit`. `deploy/k8s.yaml` runs that image.
- **Windows:** `launcher/build.ps1` builds `DataOrbit.exe`, a tray app that serves the folder on port 8765.
