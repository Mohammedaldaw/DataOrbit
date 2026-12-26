# Changelog

All notable changes to DataOrbit. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- The Learn page shows every lesson as a square, all parts on one page, and the list at the side follows. Point at a square to preview the lesson, press it to open it in place, and pick a tool to light up its lessons. Pointing at a logo names the tool.
- One set of controls inside the video, the same in the window and in full screen: back, play, next, volume, captions, speed, and a bar with a mark for every step.
- Recorded voices for the ten newest lessons.
- The story so far, a new part with four lessons: one delivery company from files on tape, through the first warehouses and the Hadoop years, to the lakehouse. What broke each time, and what people built next. It is also a path on the map.
- Two AI lessons: what a large language model really is, and how to run one on your own computer.
- Two interview lessons: how to answer so they understand you, and solving a SQL question out loud.
- Interview practice one question at a time: answer out loud, tick what you really said, read a good answer, then get the follow-up. 36 questions, also about finding a problem and about yourself. They come back on the review schedule.
- Tools: every lesson shows the tools you meet for it, and "Find by tool" shows every tool with its logo, sorted by the job it does, and the lessons of the one you pick. Search finds them too.
- Arabic captions for every lesson. Pick them next to the speed; the voice stays in English.
- A switch on the Progress page for less movement.
- A volume slider in every lesson. The voice now starts 30% quieter, and your choice is remembered.
- Foundations lessons on a board: all 13 are drawn again as one black board where the same things move from place to place while the voice explains them. New scripts and recordings, a seek bar, full screen, a tall layout for phones, and notes for engineers under each part. "Try it" plays the moment that shows your choice.
- The other 35 lessons on the board too, from data modeling to system design, with new shorter scripts and recordings in the same voice. Amounts in lessons are in dollars.
- Today: the home page opens with a short list made from your own answers. What is due, the idea underneath your last mistakes, the next lesson and one exercise.
- A Progress page: how much you still know after a night or more, your weak spots, and a file with all your progress that you can load on another device.
- Connections, a new lab: two ideas from the map, and you explain why they belong together. Missed ones come back in Review.
- Nine more map challenges, thirteen in all. What you draw or miss also counts in Connections.
- Prompts to take to a chatbot, with your missed questions, the checked answers, and rules that make it ask before it tells.
- The `/ux-sweep` skill for reviewing the experience, with the design plugins that help.
- The concept map says why. Press a connection, or a line on the map, and it explains the reason: what breaks without it, when to pick one over the other, what it is for. All 334 links have one.
- A Back button on every lesson, lab, exercise and drill that names where it goes, and takes you to the spot you left. Exercises also have Previous, Next and their lesson.
- Search finds lessons, ideas, exercises and interview questions from any page. Press `/` or Ctrl+K.
- Lessons list the exercises that use their idea, and a finished quiz offers one of them instead of ending.
- Mixed practice keeps an unfinished session, so you can leave and go on later.
- A Practice page with a SQL lab: 28 challenges where you watch your own rows move through every clause. Answers are checked on a second set of data, and solved challenges come back on the review schedule.
- A pipeline lab: seven incidents, from duplicates after a crash to a Friday night with everything at once. Watch the pipeline fail, say why, change the settings and run it again on the same orders.
- A modeling lab: take one wide table apart into a star, two grains, an SCD type 2 dimension, third normal form, or bronze, silver and gold. A wrong column shows what it would break, and the finished model answers the same question as the wide table.
- A storage lab: one table drawn as its files, and six exercises on partitions, file size, sorting and format. See which files each query opens, and what it reads.
- Mixed practice: ten shuffled questions from every lesson and lab, without naming the topic. What you miss comes back first.
- A mock interview: four timed questions with no feedback until the end, then a checklist and a good answer for each. Five interviews.
- Solved lab challenges show up on the Review page on the day they are due, next to the quiz cards.
- Open-source repository setup: licenses (PolyForm Noncommercial 1.0.0 for code, CC BY-NC-SA 4.0 for content), contributor guide and agreement, code of conduct, security policy, issue and pull request templates.
- Continuous integration: the lesson validator, concept map audit and narration lint run in a headless browser on every pull request.
- More checks on every pull request: repository rules, an accessibility and layout audit, a Docker smoke test, a trick-question append check, a plain-title check, and screenshots of changed lessons for review.
- Deploys to GitHub Pages after checks pass on `main`; version tags create a GitHub Release and publish the Docker image to GHCR.
- Narration recordings are published as a release asset, with `tools/voice/get_audio.py` and `get-audio.ps1` to download them.
- Planet D icon in the brand colours for the app, the site header and the browser tab, and the brand palette documented for contributors.
- Claude Code setup: shared settings, path-scoped rules, and the `/repo-architect` skill for keeping the folder layout clean.

### Changed
- Two fingers zoom the map on a phone.
- The first page shows sooner on a slow connection; lesson drawings and the map follow in the background.
- Bigger buttons on phones and tablets, no words under 12 px, and one row at the top when the phone is on its side.
- Simpler folders: the app, the map, the labs and the lessons each have their own, and the main folder holds only what must be there. The old lesson player, its 3D scenes and old voice files are gone.
- Lesson names say what you will understand, with the technical name next to them.
- Learn keeps every part in a list at the side and shows the chosen one next to it, so nothing hides below a long page. Each lesson stands with the question it answers. Lessons follow each other in an order that builds up.
- The bar for going back and forward is inside the picture, and arrow keys move it five seconds. Full screen shows the picture, the captions and that bar, and nothing else.
- Practice puts one exercise in front of you, and the labs go one step at a time.
- "How LLMs are trained" and "Design a whole data system" are told again from the start, slower and as one story.
- Favorites moved from the menu to the list next to the lessons, and the phone menu shows a name under every icon.
- Browser tabs show the name of the page.
- The concept map has a new layout: concepts orbit their lesson, lessons fill the whole card, and every line finds its own way around the nodes. No line runs through a node any more, and lines cross half as often.
- Renamed the course from DE Academy to **DataOrbit**: new name and orbit mark in the app, favicon, Windows launcher, container and Kubernetes resources. Saved progress is kept.
- Voice and audio scripts moved to `tools/voice/`; research notes consolidated under `docs/research/curriculum/`; finished upgrade logs moved to `docs/archive/`.
- The Windows launcher opens the running site instead of failing when port 8765 is already served.

### Fixed
- The pipeline lab and the other moving pictures ended at once on computers where Windows animation effects are off. They now play, with a switch for less movement.
- Words no longer lie on the edges of boxes or on lines, in any lesson, and the board check looks for it.
- Lessons on a phone held sideways: the diagram had no room and was blank. It now fills the screen, with its tables beside it.
- Links inside callouts are dark enough to read in the light theme.
- CI downloads a new browser when Playwright updates, instead of reusing one that no longer fits.
- Phone pages no longer scroll sideways: the header keeps every section as an icon, wide tables scroll on their own, and long code wraps.
- The voice export page skipped the 12 lessons added in the upgrade, so regenerating audio would have left them silent. `rules.py` now checks it.

### Removed
- Six old `narration-*.js` files that the `story-*.js` narration fully replaced (no lesson changes), the narrator blind-test page, and 52 screenshots from the finished upgrade.

## [1.0.0] - 2026-12-17

The curriculum upgrade, run in four phases (details in `docs/archive/upgrade-progress.md`).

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
