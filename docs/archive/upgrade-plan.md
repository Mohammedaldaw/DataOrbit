> **Archived.** The 2026-12 curriculum upgrade is finished (every item below is done). Kept for history; the screenshots it mentions were removed from `docs/screenshots/` and remain in git history.

# DE Academy upgrade plan: interview-ready depth (written 2026-12-16)

This file is the handoff. A fresh session reads it top to bottom and works from it. Progress lives in `docs/archive/upgrade-progress.md`: update it after every finished item so any session can pick up where the last one stopped.

## Why the academy exists (the owner's words, distilled)
1. **Grow real understanding**, in detail, without reading walls of text. Animations, step-by-step visuals and the concept map are what keep it engaging.
2. **Refresh and review before interviews**: quickly revisit a concept, the "X vs Y, when to use each" answer and the trick questions.

Every change must serve both goals. **Build things fully or not at all**: nothing weak, partial or unneeded. Plan first, then build.

## Inputs (read these first)
- `docs/research/curriculum/Interview ready DE and AI curriculum.md`: per-topic interview checklists (concept, difference / when to use, trick question), ranked sources, a first-pass gap map of all 36 lessons, 12 proposed new lessons, recently changed facts, unverified URLs.
- `docs/research/curriculum/notes/*.md`: the six research notes behind the report (more detail and citations).
- `docs/build-spec.md`: lesson flow v5, visual rules, narration rules. Every lesson follows it.
- `docs/narration-style.md`: narration rules.
- The lesson data files, mainly `js/lessons/*.js`, plus `js/graph-data.js` for the concept map.

## Standing rules
- **English only.** No `ar:` keys, no RTL, no Arabic voices (Arabic was removed on 2026-12-16).
- **Voice is paused.** Do not run `tools/gen-voice.ps1` or `tools/align-words.ps1` until the owner says "generate". Steps whose English text changes will play silently with subtitles until then; that is expected.
- Never start a server on port 8765 (the owner's own app). Preview on port 8790 via `.claude/launch.json`, config `de-academy-preview`. Stop it when done.
- No emoji in the UI.
- Not a git repo. Before rewriting a lesson file, copy it to `../de-academy-archive/<date>/`.
- Every fact must be true. Where the report marks a fact or URL as unverified, check it (web search or the official doc) before using it, or leave it out.
- Use the current facts from the report's "What changed recently" section: *Designing Data-Intensive Applications* 2nd edition chapter numbers, Airflow 3, Kafka 4 KRaft-only, Iceberg v3, the MCP 2026-07-28 spec.

## What "the gap map" means
It is not a feature. It is a list, per lesson, of the interview concepts the lesson is missing. For example, the indexes lesson never covers clustered vs non-clustered, covering indexes, or when an index is ignored. The report's version was built from titles and a keyword scan; Phase 1 replaces it with a real audit.

## Owner decisions (2026-12-16)
The owner approved `docs/lesson-audit.md` as written and asked for the full handoff. Follow the audit; do not reopen these:
- **Indexes pilot runs about 11 steps.** The new steps are clustered vs heap, secondary-index pointers, covering and index-only scans, and partial and expression indexes. LSM vs B-tree goes in Deep and Interview only.
- **Data quality:** the six dimensions use accuracy instead of volume; volume stays as the anomaly monitor.
- **Data Vault:** the hub's business key becomes a customer number; the phone moves to a satellite.
- **New lessons:** the 12 in the audit, no more. AI foundations order: ML basics, embeddings and vector search, transformers, LLM training, inference and prompting, feature stores and MLOps, LLM evaluation.
- **Arabic cleanup:** remove it from `docs/narration-style.md` and the file header comments when each file is touched.
- **Step budget:** about 8 to 11 steps per lesson. Anything bigger becomes Deep, Interview or a new lesson.

## Session sizing (so each session finishes cleanly)
- Phase 2 is one session.
- Phase 3: the indexes pilot is one session. After it, do two or three lessons per session, in the order in `docs/archive/upgrade-progress.md`.
- Phase 4: one new lesson per session. The first AI foundations session also registers the module in `js/app.js` and `index.html`. The data system design session creates the "interviews" module.
- Every session: read this plan, the progress file and the lesson's audit section, do the work, verify, tick the per-lesson box, then write a clear next step at the bottom of the progress file.

## Phase 3 recipe, per lesson (repeat for every lesson)
1. Back up the lesson's module file, story file, extras file and interview file to `../de-academy-archive/<date>/` (once per file per day).
2. Read the lesson's section in `docs/lesson-audit.md`. Fix every "Wrong or outdated" item first; verify anything listed as unverified in the progress file before using it.
3. Add the `[Step]` items as animated steps in the module file (flow v5: on-screen data matches narration, step titles state the takeaway, no orphan numbers). Update any `do` arrays and the knob in the extras if step indexes shift.
4. Add one English narration line per step in `story-<module>.js` (same count as steps, narration-style rules, cue marks where useful). No audio regeneration.
5. Add the `[Deep]` items to `deep`, the `[Interview]` items and the trick questions to the lesson's interview data, and two or three quiz questions for the new ideas.
6. Add new concepts and links to `js/graph-data.js`.
7. Verify (section below), take one screenshot per new or changed step, then tick the lesson in the progress file.

## Phase 1: full audit (the real gap map)
Read every lesson in full: steps, `deep`, `rules`, `quiz`, story narration and extras. Compare each against its topic's checklist in the report. Write `docs/lesson-audit.md` with one section per lesson:
- **Covered well** (keep as is).
- **Missing, must have**: concepts an interviewer will ask about. For each, say where it goes: a new animated step, the Deep tab, or the Interview tab.
- **Missing, nice to have.**
- **Wrong or outdated facts**, with the source.
- **Trick questions** to add (question plus a short answer).

Keep it decisive: if a concept would make the lesson too long, plan it as a separate lesson rather than cramming it in.

## Phase 2: interview review (goal 2)
Turn the existing per-lesson "Rules of thumb" tab into an **Interview** tab, so nothing is duplicated. Each lesson gets:
1. **The 30-second answer**: the three-sentence interview answer.
2. **X vs Y comparison table(s)**: difference, when to use each, a real system.
3. **Trick questions**: tap to reveal the answer.
4. **Rules of thumb**: keep the existing ones that are still good.

Trick questions also become review cards in the existing FSRS Review queue (next to the quiz cards), so the Review page works as interview refresh. Also add a quick "Interview refresh" entry point, such as a mode on the Review page that drills one module's trick questions. Reuse the existing FSRS code in `js/fsrs.js` and the review UI in `js/app.js`. Keep the visual style consistent, with concentric radii.

## Phase 3: upgrade the 36 existing lessons
Order:
1. **Pilot: `indexes`.** Add clustered vs non-clustered (SQL Server, MySQL InnoDB, Postgres heap, Oracle), what a secondary index points to, covering/INCLUDE and index-only scans, the leftmost-prefix rule, selectivity, partial and expression indexes, hash/bitmap/GIN/BRIN, write cost, when the optimizer ignores an index, and LSM vs B-tree.
2. **Show the owner the pilot** (screenshots plus a short summary), then continue without waiting.
3. **The rest of foundations**, then modeling, pipelines, storage, streaming, quality/AI.

For each lesson:
- Apply its audit items, following lesson flow v5. New ideas get animated steps (one idea per step, on-screen data that matches the narration, step titles that state the takeaway).
- Add or update the English narration lines (one per step, same count as steps), the deep content, the Interview tab content and quiz questions.
- Add new concepts and links to `js/graph-data.js` so the map stays in sync.
- Run the checks in "Verification" below.

## Phase 4: new lessons (from the report; confirm the list against the audit)
- SQL interview patterns: gaps and islands, dedup, top-N per group, sessionization, retention.
- Join algorithms and EXPLAIN: nested loop, hash, sort-merge, reading a query plan.
- Isolation levels and MVCC: the anomalies, snapshot isolation, write skew, locking.
- NoSQL data models: key-value, document, wide-column, graph, and when to choose each.
- Data system design: batch at scale, then streaming, then customer-facing analytics.
- AI foundations module (6 lessons): ML basics and metrics; feature stores and MLOps; embeddings and vector search (HNSW, IVF); transformers, attention and tokenization; LLM training (pretraining, fine-tuning, LoRA, RLHF/DPO); inference and prompting (context window, KV cache, sampling; prompt vs RAG vs fine-tune).
- LLM evaluation ("dbt tests for AI").

Each new lesson is built to the same standard as an upgraded one: animated steps with flow v5, narration lines, deep content, Interview tab, quiz, and map nodes and links. Register new modules in `js/app.js` (the `MODULES` list and the `UI` strings) and add script tags to `index.html`.

## Verification (every lesson, before marking it done)
- Preview on port 8790, then open the lesson and step through every step: no console errors, visuals match the narration, numbers on screen.
- Run `tools/validate.js` and `tools/audit.js` (open them in the preview as the tools pages do) and `tools/lint-narration.html` for the narration rules.
- Run the map audit: `DEMap` shows no issues and the new nodes appear in their cards.
- Take one screenshot per new or changed animated step for the owner.

## Working across sessions
- After each finished item, tick it in `docs/archive/upgrade-progress.md` with one line on what changed.
- When this session's context is getting large, or a phase ends, write the next steps into `docs/archive/upgrade-progress.md`. Then, if the session tools allow, start a fresh continuation session with a brief that says "Continue the DE Academy upgrade: read `docs/archive/upgrade-plan.md` and `docs/archive/upgrade-progress.md`, then do the next unchecked item." If a usage limit hits, the tracker is enough for the next session to resume.
- Report to the owner at each phase boundary: what changed, screenshots, what's next.
