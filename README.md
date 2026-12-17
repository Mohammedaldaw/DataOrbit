# DataOrbit

**Learn data engineering and AI by watching systems run.** DataOrbit is an interactive course of animated, narrated lessons: every concept is a small system you can see working, step by step, with the numbers changing as it runs. Each lesson ends with a deep dive, a quiz and an interview tab, and a spaced-repetition queue keeps it all fresh.

[![checks](https://github.com/Mohammedaldaw/DataOrbit/actions/workflows/checks.yml/badge.svg)](https://github.com/Mohammedaldaw/DataOrbit/actions/workflows/checks.yml)
![lessons](https://img.shields.io/badge/lessons-48-3463c9)
![steps](https://img.shields.io/badge/animated_steps-437-6c4cb6)
![no build](https://img.shields.io/badge/build_step-none-23744a)

<p align="center">
  <img src="docs/screenshots/phase4/system-design-step04-architecture.jpg" alt="System design lesson: one log, two paths" width="48%">
  <img src="docs/screenshots/phase4/nosql-step08-lsm-writes.jpg" alt="NoSQL lesson: the LSM-tree write path" width="48%">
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

- **An animated diagram** (3D, with a 2.5D fallback) that changes step by step, with captions and recorded narration.
- **A "try it" control** that changes one variable and shows the effect on the diagram.
- **A deep dive** with tables, SQL and code, **a quiz**, and an **Interview tab**: a 30-second answer, X-vs-Y tables and trick questions.
- A place on the **concept map**, which links ideas across lessons by how they relate.

The **Review** page schedules quiz and trick questions with FSRS spaced repetition, and **Interview refresh** drills one module's trick questions in a single sitting.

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

Progress, favorites and review schedules are saved in the browser, per site address.

### Narration audio

The recorded narration (several hundred MB of generated audio) is not stored in git. Without it, every lesson still works: the player shows the narration as captions. The small index files the player reads are in `audio/`.

## Project layout

```
index.html            app shell; loads everything below in order
css/                  styles (light and dark themes)
js/app.js             router, lesson player, quiz, review, interview tab
js/engine.js, iso.js, scene3d.js   diagram engines (SVG isometric and Three.js)
js/map.js, graph-data.js           concept map and its data
js/fsrs.js            spaced repetition scheduler
js/lessons/           lesson data, narration, extras ("try it" controls) and interview content
tools/                validator, narration lint, accessibility and layout audit, voice tools
docs/                 build spec, narration style, audits, research, screenshots
deploy/, Dockerfile   container and Kubernetes deployment
```

## Quality checks

Every pull request runs these checks in a headless browser (see `.github/workflows/checks.yml`):

- **Lesson validator** (`tools/validate.js`): ids, references, quiz answers, trick questions, and every step of every lesson executed without errors.
- **Concept map audit**: every link and concept points at something real.
- **Narration lint** (`tools/lint-narration.html`): words per step, cue marks, style rules for spoken English.

Run them locally with Python 3.10 or later:

```bash
python -m pip install -r tools/ci/requirements.txt
python -m playwright install chromium
python tools/ci/check.py
```

For accessibility and layout, open the site and run `tools/audit.js` in the console (`await DEAudit.sweep()`).

## Contributing

Contributions are welcome: new lessons, fixes, better explanations. Read [CONTRIBUTING.md](CONTRIBUTING.md) first; it covers the branch workflow, the lesson format, the checks, and the contributor agreement.

## License

© 2026 Mohammed Aldawod. All rights reserved except as licensed below.

- **Code** (`js/`, `css/`, `tools/`, `launcher/`, `deploy/`, and other source files): [PolyForm Noncommercial 1.0.0](LICENSE). You may read, run, modify and share it for any noncommercial purpose.
- **Lesson content** (lesson text, narration scripts, quizzes, interview material, diagrams, screenshots and audio): [CC BY-NC-SA 4.0](LICENSE-CONTENT.txt). Share and adapt it with credit, not for commercial use, under the same license.
- **Commercial use** of either requires written permission from the author.
- The DataOrbit name and logo are not licensed for use by other projects.

Third-party libraries in `js/vendor/` keep their own licenses; see [NOTICE](NOTICE).
