---
name: ux-sweep
description: Walks every DataOrbit screen as a learner and fixes what gets in the way. Use before a release, after adding a page, lab or menu item, and when asked to review the experience, the interface, navigation, wording or phone layout.
---

# UX sweep

Look at the real screens, not only at the code. One finding is one sentence: what a learner tries, what happens, what should happen.

## 1. Walk it

Open every page at desktop (1366 wide) and phone (360 wide), dark and light, with no saved progress and with some. Pages: home, a lesson and its four tabs, the map with a concept open, every lab's start page, one exercise before and after solving, a session halfway, Review, Progress, Cheatsheet, Favorites.

On each one ask:

- **In:** can I get here from where I would think of it, and from search?
- **Out:** is there a Back button that names where it goes? Does it return to the spot I left? What happens to half-finished work?
- **Now what:** does the page end with one clear next step, also when it is empty, finished or wrong?
- **Why:** does it give the reason, or only state a fact?
- **Plain:** would someone new to the field understand each button and sentence?
- **Phone:** does anything scroll sideways, get cut off or need a small target?

## 2. Use the design skills that are installed

None of these is required. Check which ones are available and use them on the screenshots; their advice never overrides `.claude/rules/brand.md`.

| Plugin (Anthropic directory) | Use it for |
|---|---|
| **Design**: `design-critique`, `ux-copy`, `accessibility-review` | A second opinion on hierarchy, wording and access |
| **frontend-design** | Building a new view |
| Built in: `dataviz` | Any chart or progress bar |
| Built in: `code-review` | The diff, before the pull request |

## 3. Fix it

- Reuse what exists: `back()` for the way out, `.pr-track` for lists, `.btn.primary` once per view, `.empty` plus a next step for empty states.
- No badges, points or streaks, and no AI tutor inside the site: see "Left out on purpose" in `docs/research/interactive-learning/report.md`.
- Put the behaviour in a test (`tools/ci/pages.py` or `tools/ci/coach.py`), so the next change cannot break it.

## 4. Prove it

```bash
python tools/ci/pages.py      # ways in and out, search, scroll, phone menu
python tools/ci/coach.py      # today's list, progress, backup, Connections
python tools/ci/audit.py      # contrast, names, targets, overflow on every page
```

Then look at the screenshots again, and say honestly what was not checked.
