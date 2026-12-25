---
paths:
  - "js/lessons/**"
  - "js/map/graph-data.js"
  - "js/map/map.js"
  - "index.html"
  - "tools/lint-narration.html"
---

# Lesson data rules

Full format: `docs/build-spec.md`. Narration style: `docs/narration-style.md`. File families and load order: `docs/architecture.md`.

- Lessons live in `js/lessons/*.js` and push onto `window.DE_LESSONS`. A new file goes into `index.html` in load order: lesson data, then the folders `story/`, `board/`, `extras/`, `interview/`. Also add it to `tools/lint-narration.html` (all but `interview/`), or its lessons get no lint. `python tools/ci/rules.py` checks both.
- **Step budget:** about 8 to 11 steps per lesson. More material goes to the deep dive, the Interview tab, or a new lesson.
- **Narration** (`DE_NARRATE` in `story/`): exactly one line per step; at most 50 words; no digits, symbols, parentheses or dashes; the last step is a habit, not a summary.
- **The picture** is a storyboard in `board/` that follows the words of one recording, which plays from start to end. The words must match the recording exactly. Format: `docs/build-spec.md`.
- **Every lesson has Arabic captions** in `audio/captions-ar.js`, one for each English caption. Change both together; `python tools/ci/captions.py` checks it.
- **Every lesson needs an entry in `js/lessons/outline.js`:** its group, the question it answers in plain words, and the tools people use for it. The title says what you will understand, with the technical name next to it.
- **Trick questions** (`DE_INTERVIEW`) are spaced-repetition cards keyed by position: append new ones, never reorder or delete. To retire one, fix its text in place. CI's `tricks.py` fails a pull request that deletes or moves one.
- "Try it" controls (`DE_EXTRAS` knobs) use `from` and `to` to stay on the right steps; update them when steps are inserted.
- New ideas go into the concept map (`js/map/graph-data.js`): concepts point at a real lesson step, links have a type (`needs`, `vs`, `feeds`, `part`, `solves`) and a sentence that says how. Every link also needs its reason in `js/map/graph-why.js`, under `'from>to'`: what breaks without it, when to pick which, what it is for. Plain words, one or two sentences, a small example if it helps; never repeat that the link exists. New modules need a cluster entry, a `--m-<id>` colour in `css/map.css` (light and dark), and a place in `BANDS` in `js/map/map-layout.js`.
- After any lesson change: `python tools/ci/check.py`, and look at the steps with `python tools/ci/screenshots.py --lessons <id>`.
