---
paths:
  - "js/lessons/**"
  - "js/graph-data.js"
  - "js/map.js"
  - "index.html"
  - "tools/lint-narration.html"
  - "tools/voice/export-narration.html"
---

# Lesson data rules

Full format: `docs/build-spec.md`. Narration style: `docs/narration-style.md`. File families and load order: `docs/architecture.md`.

- Lessons live in `js/lessons/*.js` and push onto `window.DE_LESSONS`. A new file goes into `index.html` in load order: lesson data, then `narrate.js`, `story-*`, `board-*`, `extras-*`, `interview-*`. Also add it to `tools/lint-narration.html` (all but `interview-*`) and to `tools/voice/export-narration.html` (lesson data, `story-*` and `board-*`), or its lessons get no lint or no recorded voice. `python tools/ci/rules.py` checks all three.
- **Step state is cumulative:** going to step N replays steps 1 to N-1. Anything a step changes (labels, states, tables, visibility) must be reset by a later step that needs the original.
- Show one docked table per step and hide the previous one; two tables overlap on narrow screens.
- **Step budget:** about 8 to 11 steps per lesson. More material goes to the deep dive, the Interview tab, or a new lesson.
- **Narration** (`DE_NARRATE` in a `story-*.js` file): exactly one line per step; at most 40 words; no digits, symbols, parentheses or dashes; `{n}` cue marks point at index n of that step's `do` array and must be in ascending order; no step starts with "So"; at most two steps per module start with "Now", "Here" or "This"; the last step is a habit, not a summary. Appending actions to the end of a `do` array keeps existing cue indexes valid; inserting does not.
- **Board lessons** (`view: 'board'`, the Foundations module): no `do` arrays and no `{n}` marks. One recording plays from start to end and a storyboard in `board-*.js` follows its words. The transcript must match the recording word for word. Format: `docs/build-spec.md`, section 2b.
- **Every lesson has Arabic captions** in `audio/captions-ar.js`, one for each English caption. Change both together; `python tools/ci/captions.py` checks it.
- **Every lesson needs an entry in `js/lessons/outline.js`:** its group, the question it answers in plain words, and the tools people use for it. The title says what you will understand, with the technical name next to it.
- **Trick questions** (`DE_INTERVIEW`) are spaced-repetition cards keyed by position: append new ones, never reorder or delete. To retire one, fix its text in place. CI's `tricks.py` fails a pull request that deletes or moves one.
- "Try it" controls (`DE_EXTRAS` knobs) use `from` and `to` to stay on the right steps; update them when steps are inserted.
- New ideas go into the concept map (`js/graph-data.js`): concepts point at a real lesson step, links have a type (`needs`, `vs`, `feeds`, `part`, `solves`) and a sentence that says how. Every link also needs its reason in `js/graph-why.js`, under `'from>to'`: what breaks without it, when to pick which, what it is for. Plain words, one or two sentences, a small example if it helps; never repeat that the link exists. New modules need a cluster entry, a `--m-<id>` colour in `css/map.css` (light and dark), and a place in `BANDS` in `js/map-layout.js`.
- After any lesson change: `python tools/ci/check.py`, and look at the steps with `python tools/ci/screenshots.py --lessons <id>`.
