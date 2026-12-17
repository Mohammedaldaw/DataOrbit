# Committee vote

All 12 reports are in `docs/research/`. The deduplicated list of every cited source is `docs/research/ballot.md` (IDs S1..S257).

## Before voting
Skim every other member's report (A1-A6, S1-S6), not only your own. Judge sources on the trust rubric in S6-content-sources.md: primary vs secondary, author expertise, peer review, version/recency, vendor bias, citations.

## Part 1: sources
- **endorse**: up to 25 source IDs you consider the most reliable and most useful for DE Academy (animation, storytelling, learning design, or the subject content). You may endorse sources outside your own topic if you read them in another report.
- **reject**: up to 8 IDs that should NOT be relied on (marketing, secondary summaries, unmaintained, wrong license, unverifiable), each with a short reason.

## Part 2: decisions (pick one option ID per question, or "abstain")
- D1 Animation backbone for the live site: (a) GSAP timelines + SVG/2.5D, upgraded with plugins; (b) GSAP + Three.js instanced 3D as the main view; (c) Motion Canvas/Revideo built to static output; (d) other (name it).
- D2 Scene authoring: (a) declarative per-lesson JSON scene/trace spec an LLM fills, validated; (b) hand-written JS per lesson; (c) LLM writes animation code directly.
- D3 Voice sync: (a) inline cue marks + forced alignment to word timings; (b) keep per-step sync only.
- D4 English TTS: (a) keep Chatterbox; (b) move to Kokoro; (c) blind A/B test of Chatterbox, Kokoro, Orpheus, IndexTTS2 before deciding.
- D5 Captions while voice plays: (a) off by default; (b) on by default.
- D6 Lesson story template: (a) S5 seven-beat (cold open, but, clue, mechanism, payoff, catch, habit) plus S1 rules (stake first, stage the wrong intuition); (b) keep current style unchanged.
- D7 Review system: (a) log every quiz answer + FSRS review queue from misses and favorites; (b) keep quizzes as they are.
- D8 Interactivity: (a) one manipulable "knob" per lesson on the live diagram; (b) narrated playback only.

## Output
Write `docs/research/votes/<YOUR-ID>.json` (e.g. `A1.json`):
```json
{"member":"A1","endorse":["S1","S3"],"reject":[{"id":"S4","why":"..."}],"decisions":{"D1":"a","D2":"a","D3":"a","D4":"c","D5":"a","D6":"a","D7":"a","D8":"a"},"note":"one or two sentences on your most important point"}
```
Valid JSON only. Do not edit any other file. Reply with one line when done.
