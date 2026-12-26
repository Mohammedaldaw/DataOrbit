# DataOrbit

**Learn data engineering and AI by watching systems run, then running them yourself.**

[![checks](https://github.com/Mohammedaldaw/DataOrbit/actions/workflows/checks.yml/badge.svg)](https://github.com/Mohammedaldaw/DataOrbit/actions/workflows/checks.yml)
![lessons](https://img.shields.io/badge/lessons-56-3463c9)
![steps](https://img.shields.io/badge/animated_steps-522-6c4cb6)
![no build](https://img.shields.io/badge/build_step-none-23744a)

**[Open DataOrbit](https://mohammedaldaw.github.io/DataOrbit/)**. It is free, and there is no account.

<p align="center">
  <img src="docs/screenshots/readme/index-search.webp" alt="A moving lesson: a database finds one order among millions by walking down an index" width="820">
</p>

## Watch it

Every lesson is a short story on one board. The same things move from place to place while a voice explains them, with captions in English or Arabic.

<p align="center">
  <img src="docs/screenshots/readme/spark.webp" alt="How Spark works: one driver plans, three executors do the work" width="49%">
  <img src="docs/screenshots/readme/search-by-meaning.webp" alt="Search by meaning: the word closest to what Omar wants" width="49%">
  <img src="docs/screenshots/readme/lakehouse.webp" alt="A lakehouse table switches to a new list of files in one step" width="49%">
  <img src="docs/screenshots/readme/lesson.webp" alt="The Kafka lesson in the player, with its controls and captions" width="49%">
</p>

## Do it

Write SQL and watch your own rows move through every clause. See a pipeline fail, say why, and fix it. Build a model, lay out files, and answer interview questions out loud.

<p align="center">
  <img src="docs/screenshots/readme/sql-lab.webp" alt="SQL lab: a correct query, and the rows after the join" width="49%">
  <img src="docs/screenshots/readme/pipeline-lab.webp" alt="Pipeline lab: orders move through a queue to the warehouse" width="49%">
</p>

## Keep it

Quizzes and exercises come back just before you forget them. The map shows how the ideas connect, and why.

<p align="center">
  <img src="docs/screenshots/readme/map.webp" alt="The concept map, with every part of the course" width="49%">
  <img src="docs/screenshots/readme/learn.webp" alt="The Learn page: every lesson as a square, the parts at the side and a preview of the lesson" width="49%">
</p>

**What it covers:** foundations and SQL, the story from files to the lakehouse, data modeling, pipelines, streaming, storage at scale, AI and LLMs, data quality, and interview practice.

**Why not just ask a chatbot?** Ask one too. But a chatbot waits for you to know the question, and hands you the answer. DataOrbit makes you try first, checks your work by running it, and remembers what you missed. [The research behind it](docs/research/interactive-learning/report.md#why-not-just-ask-a-chatbot).

## Run it on your computer

Plain HTML, CSS and JavaScript. Nothing to build or install.

```bash
python -m http.server 8080     # then open http://localhost:8080
```

Windows without Python: `powershell -ExecutionPolicy Bypass -File launcher/serve.ps1`

Docker: `docker build -f deploy/Dockerfile -t dataorbit . && docker run -p 8080:8080 dataorbit`

Your progress stays in your browser. The Progress page saves it to a file for another device. The voice recordings are too big for git; without them, lessons play with captions.

## Contribute

New lessons, fixes and clearer explanations are welcome. Start with the [contributing guide](.github/CONTRIBUTING.md). [How the site fits together](docs/architecture.md) and [how a lesson is built](docs/build-spec.md) explain the rest.

## License

© 2026 Mohammed Aldawod. All rights reserved except as licensed below.

- **Code:** [PolyForm Noncommercial 1.0.0](LICENSE). Read, run, change and share it for any noncommercial purpose.
- **Lesson content**, pictures and audio: [CC BY-NC-SA 4.0](LICENSE-CONTENT.txt). Share and adapt it with credit, not for commercial use, under the same license.
- **Commercial use** of either needs written permission from the author. The DataOrbit name and logo are not licensed to other projects.

Libraries in `js/vendor/` keep their own licenses; see [NOTICE](NOTICE).
