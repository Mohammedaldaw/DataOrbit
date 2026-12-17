# Changelog

All notable changes to DataOrbit. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Open-source repository setup: licenses (PolyForm Noncommercial 1.0.0 for code, CC BY-NC-SA 4.0 for content), contributor guide and agreement, code of conduct, security policy, issue and pull request templates.
- Continuous integration: the lesson validator, concept map audit and narration lint run in a headless browser on every pull request.

### Changed
- Renamed the course from DE Academy to **DataOrbit**: new name and orbit mark in the app, favicon, Windows launcher, container and Kubernetes resources. Saved progress is kept.

## [1.0.0] - 2026-12-17

The curriculum upgrade, run in four phases (details in `docs/upgrade-progress.md`).

### Added
- **12 new lessons:** SQL interview patterns, join algorithms and EXPLAIN, isolation levels and MVCC, NoSQL data models and LSM-trees, data system design, and seven AI foundations lessons (ML basics, vector search, transformers, LLM training, inference and prompting, feature stores and MLOps, LLM evaluation).
- **Two new modules:** AI foundations and Interview practice.
- **Interview tab** on every lesson: a 30-second answer, X-vs-Y tables and trick questions (179 in total), drilled through FSRS spaced repetition and an Interview refresh mode.
- "Try it" controls can be limited to a range of steps.

### Changed
- All 36 original lessons upgraded: 27 new animated steps, about 70 new quiz questions, new deep-dive sections, and outdated facts corrected (Airflow 3, the stateless MCP spec, Delta deletion vectors, Kafka 4, and more).
- The concept map grew to cover every lesson, with typed links from the AI lessons to RAG and MCP.

### Removed
- Arabic interface and narration: the course is English only.

## [0.x] - 2026

- First versions: 36 animated lessons across six modules, 3D and 2.5D diagram engines, recorded narration, concept map, favorites, quizzes and review.
