# DataOrbit

**Learn data engineering and AI by watching systems run.** DataOrbit is an interactive course of animated, narrated lessons: every concept is a small system you can see working, step by step, with the numbers changing as it runs. Each lesson ends with a deep dive, a quiz and an interview tab, and a spaced-repetition queue keeps it all fresh.

[![checks](https://github.com/Mohammedaldaw/DataOrbit/actions/workflows/checks.yml/badge.svg)](https://github.com/Mohammedaldaw/DataOrbit/actions/workflows/checks.yml)
![lessons](https://img.shields.io/badge/lessons-48-3463c9)
![steps](https://img.shields.io/badge/animated_steps-437-6c4cb6)
![no build](https://img.shields.io/badge/build_step-none-23744a)

<p align="center">
  <img src="docs/screenshots/readme/system-design.jpg" alt="System design lesson: one log, two paths" width="48%">
  <img src="docs/screenshots/readme/lsm-tree.jpg" alt="NoSQL lesson: the LSM-tree write path" width="48%">
</p>

## What is inside

| Module | Lessons |
|---|---|
| 01 Foundations | Data engineering lifecycle · OLTP vs OLAP · Row vs columnar storage · Normalization · Indexes · Transactions and ACID · SQL joins · Window functions · Lake vs warehouse vs lakehouse · Distributed processing · SQL interview patterns · Join algorithms and EXPLAIN · Isolation levels and MVCC |
| 02 Data modeling | Star vs snowflake · Slowly changing dimensions · Fact table types · Data Vault · Semantic layer |
| 03 Pipelines | ETL vs ELT · API ingestion · Change data capture · Medallion layers · Idempotency and backfills · Orchestration · dbt |
| 04 Streaming | Batch vs streaming · Kafka · Windows and watermarks · Delivery guarantees |
| 05 Storage at scale | Partitioning · Lakehouse table formats · Cloud warehouses · Replication and CAP · Cost optimization · NoSQL data models and LSM-trees |
| 06 AI foundations | ML basics and metrics · Embeddings and vector search · Transformers · LLM training · Inference and prompting · Feature stores and MLOps · LLM evaluation |
| 07 Quality and AI | Data quality · Governance and privacy · MCP and agents · AI-assisted engineering · RAG pipelines |
| 08 Interview practice | Data system design |

Every lesson has:

- **One black board** where the same things move from place to place while a recorded voice explains them, with captions. It is drawn wide for a computer and tall for a phone.
- **A "try it" control** that plays the moment that shows your choice.
- **A deep dive** with tables, SQL and code, **a quiz**, and an **Interview tab**: a 30-second answer, X-vs-Y tables and trick questions.
- A place on the **concept map**, which links ideas across lessons by how they relate.

The **Review** page schedules quiz and trick questions with FSRS spaced repetition, and **Interview refresh** drills one module's trick questions in a single sitting.

The **Practice** page has labs where you do the work: write SQL and watch your rows move, repair a failing pipeline, build a model, lay out files, explain how ideas connect, and sit a mock interview. **Today**, at the top of the home page, picks what is worth doing next from your own answers.

### Why not just ask a chatbot?

Ask one too. A chatbot is great at explaining, but it waits for you to know the question, it gives the answer when you ask, and it does not bring things back before you forget them. DataOrbit makes you try first, checks your work by running it, shows how the ideas fit together and why, and remembers what you missed. Then it writes a prompt with your missed questions and the checked answers, so you can talk them through with Claude or ChatGPT. The evidence behind this is in the [research report](docs/research/interactive-learning/report.md#why-not-just-ask-a-chatbot).

## Run it

DataOrbit is plain HTML, CSS and JavaScript: no build step, no backend, no npm needed to use it. Serve the folder with any static server.

```bash
python -m http.server 8080          # then open http://localhost:8080
```

On Windows without Python:

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

With Docker:

```bash
docker build -t dataorbit .
docker run -p 8080:8080 dataorbit
```

`deploy/k8s.yaml` runs the same image on Kubernetes (2 replicas, health checks, optional Ingress). On Windows, `launcher/build.ps1` builds a small tray app that serves the folder and opens it in the browser.

Progress, favorites and review schedules are saved in the browser, per site address. The Progress page saves them to a file you can load on another device.

### Narration audio

The recorded narration (several hundred MB of generated audio) is not stored in git. Without it, every lesson still works: the player shows the narration as captions. The small index files the player reads are in `audio/`.

The recordings are published as `dataorbit-audio-en.zip` on the [GitHub Releases](https://github.com/Mohammedaldaw/DataOrbit/releases) page. Download and unpack them into `audio/` with:

```bash
python tools/voice/get_audio.py                                   # any platform
powershell -ExecutionPolicy Bypass -File tools\voice\get-audio.ps1   # Windows, no installs
```

## Project layout

```
index.html            app shell; loads everything below in order
css/                  styles (light and dark themes)
js/app.js             router, lesson player, quiz, review, interview tab
js/engine.js, iso.js, scene3d.js   diagram engines (SVG isometric and Three.js)
js/board.js           board lessons: one black board that moves with the voice
js/map.js, map-layout.js,          concept map: drawing, layout
  graph-data.js                    and its data
js/fsrs.js            spaced repetition scheduler
js/lessons/           lesson data, narration, extras ("try it" controls) and interview content
js/sql-*.js           SQL lab: challenges, engine, page
js/pipe-*.js          pipeline lab: simulator, incidents, page
js/model-*.js         modeling lab: exercises, checker, page
js/store-*.js         storage lab: simulator, exercises, page
js/mix-*.js           mixed practice: question builder, page
js/mock-*.js          mock interview: questions, page
tools/                validator, narration lint, accessibility and layout audit
tools/ci/             the checks CI runs on every pull request
tools/voice/          narration pipeline; download or publish the recordings
launcher/             Windows tray launcher
docs/                 architecture, build spec, narration style, lesson audit, research
deploy/, Dockerfile   container and Kubernetes deployment
.claude/              shared settings, rules and skills for Claude Code
```

## Quality checks

Every pull request runs these on GitHub (see `.github/workflows/checks.yml`):

- **Repository rules**: no committed binaries or audio, no file over 2 MB, no emoji in the interface, valid JSON, every lesson file loaded, JavaScript that parses, valid workflow files.
- **Lessons, concept map and narration**: the lesson validator (`tools/validate.js`) runs every step of every lesson; the concept map audit checks every link; the narration lint checks spoken-English style; trick questions are only ever appended.
- **Pages**: every page has a title and a way back, search results open, unfinished sessions are kept, and nothing is cut off on a phone.
- **The learner's record**: today's list, the recall number, the chatbot prompt, and saving and loading progress, with damaged files too.
- **Practice labs**: the SQL engine is compared with SQLite, the pipeline simulator is tried on hundreds of random settings, the storage simulator is compared with a table really cut into files, every challenge, incident and exercise is solved, and the Practice page is used in a real browser.
- **Accessibility and layout**: `tools/audit.js` on every page and lesson step, at desktop and phone width, in light and dark themes.
- **Docker image**: the container builds and serves the site.
- **Screenshots for review**: every step of each changed lesson, at desktop and phone width, attached to the run.

After merge, the site deploys to GitHub Pages. Pushing a version tag creates a GitHub Release and publishes the Docker image to `ghcr.io/mohammedaldaw/dataorbit`. [CONTRIBUTING.md](CONTRIBUTING.md#checks) explains each check and how to run it locally; the core one is:

```bash
python -m pip install -r tools/ci/requirements.txt
python -m playwright install chromium
python tools/ci/check.py
```

## Contributing

Contributions are welcome: new lessons, fixes, better explanations. Read [CONTRIBUTING.md](CONTRIBUTING.md) first; it covers the branch workflow, the lesson format, the checks, and the contributor agreement.

## License

© 2026 Mohammed Aldawod. All rights reserved except as licensed below.

- **Code** (`js/`, `css/`, `tools/`, `launcher/`, `deploy/`, and other source files): [PolyForm Noncommercial 1.0.0](LICENSE). You may read, run, modify and share it for any noncommercial purpose.
- **Lesson content** (lesson text, narration scripts, quizzes, interview material, diagrams, screenshots and audio): [CC BY-NC-SA 4.0](LICENSE-CONTENT.txt). Share and adapt it with credit, not for commercial use, under the same license.
- **Commercial use** of either requires written permission from the author.
- The DataOrbit name and logo are not licensed for use by other projects.

Third-party libraries in `js/vendor/` keep their own licenses; see [NOTICE](NOTICE).
