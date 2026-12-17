# S4 - Learning science behind animated explainers, quizzes and review

Scope: what the evidence says, and what DE Academy should do about it. Site not modified.

## 0. Current state of the site (js/app.js)

- Favorites: lesson-level star (`favs`, localStorage `dea.*`), a `#/favorites` page that just lists favorited lesson tiles. No review scheduling.
- Quiz: per-lesson tab (`renderQuiz`/`wireQuiz`), multiple choice only (`q.q`, `q.a[]`, `q.c`, `q.why`). Shows the explanation after each answer. Score is shown at the end; lesson is marked done only on a perfect score. **Misses and answer history are not stored**, there is no retry or re-ask, and no cross-lesson quiz.
- Player: modes `idle` (default; animates, captions show only the step title), `voice`, and `captions` (reading pace, no sound). `settings.captions` defaults to `true`, so captions sit on-screen during narration. Step-through with Back/Next. Narration is pre-recorded per language, with silent subtitles when no recording exists.
- Not present: pre-questions/predictions, spaced scheduling, mixed-topic quizzes, confidence rating, "explain why" prompts, learner-level adaptation.

## 1. Ranked principles (strength of evidence x relevance to this site)

Effect sizes below are only those I read on a page I opened (see Sources). Mayer's per-principle medians were NOT verifiable from an opened page (the PDFs I fetched were unreadable), so they are given only as "unverified" from search snippets.

| Rank | Principle | Evidence and effect size | Confidence |
|---|---|---|---|
| 1 | **Retrieval practice / testing effect** | Dunlosky et al. 2013 rated practice testing "high utility". Yan, Sana and Carvalho (2023/24) report g = 0.50 for classroom quizzing and g = 0.50 for lab studies (Rowland 2014), heterogeneity high (I2 about 85%), and note retrieval can fail when learners cannot recall the material at all. Wikipedia summary: short-answer beats multiple choice, feedback helps, harder retrieval helps later transfer. (Adesope et al. 2017 reportedly g about 0.70 - seen only in a search snippet, unverified.) | High |
| 2 | **Spaced / distributed practice** | Dunlosky 2013: "high utility". Latimier et al. 2021 (via Yan et al.): g = 0.74 vs massed practice, moderate heterogeneity; more spacing is not always better. Expanding intervals are not clearly better than uniform ones (Wikipedia, weak source). | High |
| 3 | **Animation vs static (conditional)** | Hoffler and Leutner 2007 (26 studies, 76 comparisons): overall d = 0.37; representational animations d = 0.40; realistic/video-like d = 0.76; procedural-motor knowledge d = 1.06. Decorative animation gives little. A later update found a smaller g = 0.226 (Berney and Betrancourt 2016, seen only in a snippet). Takeaway: animation helps when the *change over time* is the thing to learn (data flowing, shuffles, state transitions), not as decoration. | Medium-high |
| 4 | **Redundancy: do not show full captions while narration plays** | Mayer's redundancy principle: narration + graphics beats narration + graphics + on-screen text (OSU summary page, opened, no ES). Snippet-only medians (unverified): redundancy d about 0.1 (small, 8 of 12 tests), modality d = 1.02 (17 of 17 tests), g about 0.74 (Mayer 2024 as cited in a 2025 Frontiers paper I opened). Boundary conditions: captions help non-native listeners, deaf/HoH users, noisy settings, and when narration is fast or text is very short. The 2025 Frontiers paper (N = 65) found no learning difference between rich and sparse multimedia on a 10-min video but better engagement for rich. So the harm is real but modest; accessibility trumps it. | Medium |
| 5 | **Interleaving** | Brunmair and Richter 2019 g = 0.42 (via Yan et al., I2 = 77%; blocking wins for some concepts); Dunlosky rated it moderate. Strongest when categories are *similar and confusable* - exactly the case for DE (e.g. star vs snowflake, OLTP vs OLAP, batch vs stream, Kafka vs Kinesis). Word-based material in that meta-analysis showed a negative effect (g = -0.39, from a snippet). | Medium |
| 6 | **Worked examples + expertise reversal** | Worked-example effect is solid for novices (meta-analysis on math performance: "medium" effect, Barbieri and Miller-Cotto, snippet only). Expertise reversal (Kalyuga): methods that help novices lose value or hurt as knowledge grows, so instruction should shift from worked examples to problem solving. The owner is a returning refresher user, i.e. higher-expertise: step-through annotations should be skippable, and recall-first should dominate. | Medium |
| 7 | **Elaborative interrogation / self-explanation** | Dunlosky 2013: moderate utility; "why is this true" prompts. Barbieri: self-explanation prompts moderated worked-example effect (snippet). Cheap to implement as a 'why' question. | Medium |
| 8 | **Signaling, coherence, segmenting, contiguity, pre-training** | Mayer principles (OSU page): remove extraneous material; cue what to attend to; learner-paced segments; keep words/visuals together in space and time; know basics first. Snippet-only medians (unverified): coherence d = 0.86, signaling d = 0.70. The site already has step-through (segmenting) and learner pacing. | Medium (direction) / Low (numbers) |
| 9 | **Personalization, voice (human vs machine)** | OSU page: conversational style helps; human voice beats computer voice. Snippet-only: conversational d about 1.0 (unverified; 13 of 15 tests). Site already uses recorded human narration rather than browser TTS - keep it. | Medium |
| 10 | **Misconception-based teaching / refutation (Muller)** | Muller 2008 (J. Computer Assisted Learning, "Saying the wrong thing") - I could not open a page stating results; the Sydney video-design page and the IISME paper I opened did not discuss misconceptions in detail. Treat as plausible, low-verified; low cost to try. | Low-medium |
| 11 | **Predict-observe-explain / pre-testing** | Wikipedia: pre-testing evidence "mixed"; some studies find it less effective than post-testing, some equal. No opened primary source on POE. Use sparingly (one prediction per lesson), as a hook plus retrieval, not as a main learning mechanism. | Low |

## 2. Feature / rule list for the site

Priority order: P1 = do first, high value and cheap.

**Review loop (from principles 1, 2, 5, 7)**
1. **P1 - Persist quiz results per question** (`dea.qlog`: lessonId, qIndex, correct, timestamp). Today misses are thrown away.
2. **P1 - Review queue page ("Review")** built from: missed quiz items, favorited lessons' quiz questions and rules, and "Say it in an interview" lines. Schedule with **FSRS** (per-item difficulty, stability, retrievability; user sets desired retention, default 0.9; Anki says FSRS needs fewer reviews than SM-2 for the same retention). For a single-user static site, a ~100-line JS FSRS implementation with default parameters in localStorage is enough; no optimiser needed. Rating buttons: Again / Hard / Good / Easy (or auto-map right/wrong + confidence).
3. **P1 - Retrieval before reveal**: in quiz and review, ask first, show the answer and `why` after (already the case); add a **free-recall option** ("say it in your own words", then reveal the model answer and self-grade). Short-answer/free recall beats recognition.
4. **P2 - Make a favorite mean something**: favoriting a lesson adds its items to the FSRS pool with higher priority; favorites page shows "due today" count and a Start review button. Also allow favoriting individual questions or rules.
5. **P2 - Interleaved quiz mode**: "Mixed quiz" drawing questions across lessons and modules, weighted to *confusable pairs* (tag questions with `confuses: [lessonId]`). Blocked per-lesson quiz stays for first exposure; interleaved for revision.
6. **P2 - Spaced re-exposure**: do not mark a lesson "done" only on a first perfect score; show a "last reviewed / strength" indicator per tile, and a nudge when retrievability decays.
7. **P2 - Elaborative "why" prompts**: add 1 question per lesson of the form "Why does X work / when would it break?" with a model answer for self-check.
8. **P3 - Confidence rating** (sure / guess) on quiz answers; confident-wrong answers get shortest interval (hypercorrection, no verified source opened - treat as hypothesis).

**Animated explainer rules (principles 3, 4, 6, 8, 9)**
9. **P1 - Captions: off by default when voice plays**; on by default only in `captions` mode (no sound), when no recording exists, or if the user has turned them on (persisted). Keep a clear CC toggle for accessibility/noisy settings/non-native listening. Rationale: redundancy principle, tempered by boundary conditions and the small effect.
10. **P1 - Keep the step title as a short label** (signaling) rather than full sentences on screen during narration; highlight the element being talked about (cue) - ties to coherence: no decorative motion.
11. **P1 - Keep human recorded narration**; do not fall back to browser TTS for lessons without recordings (current behaviour is silent subtitles, which is consistent).
12. **P2 - Predict-before-reveal on 1-2 key steps per lesson**: "What do you expect happens to partition 3 when the key hashes to...?" Learner picks, then the animation plays; log result into the review pool. Use only where the dynamic outcome is the learning target (animation shines for change over time, d about 1.06 for procedural material), keep it optional.
13. **P2 - Misconception step**: for lessons with known traps (e.g. "exactly-once means no duplicates", "partitioning = indexing"), open or close with the wrong belief stated explicitly, then refute it (Muller-style). Add an optional `misconception` field per lesson.
14. **P2 - Expertise toggle**: "Refresher mode" (default for this owner) = skip step-through detail, show the Rules tab and quiz first; "Learn mode" = full animation. Reflects expertise reversal; remember the choice per lesson.
15. **P3 - Segmenting**: keep each lesson to a handful of steps with learner-paced Next; sources I opened suggest 6-9 min videos for engagement (Sydney page, weak); the step-through design already honours this.
16. **P3 - Pre-training**: show a 3-bullet "terms you need" strip before the animation for advanced lessons (links to prerequisite lessons).

## 3. Caveats

- Effect sizes are from lab and classroom studies on general learners, not DE interview prep; heterogeneity is high (I2 up to 88%), so treat numbers as direction, not promises.
- Redundancy harm is small and context-dependent; do not remove captions for accessibility reasons.
- FSRS was designed for flashcards; applying it to quiz questions works if each question is a stable atomic item.
- Not verified from opened pages: Mayer medians per principle, Adesope g, Brunmair material moderators, Muller's effect, POE evidence.

## 4. Sources (all pages opened this session)

| Title | URL | Type | Trust (1-5) | Why |
|---|---|---|---|---|
| Instructional animation versus static pictures: A meta-analysis (Hoffler and Leutner 2007), institute record page | https://www.leibniz-ipn.de/en/research/publications/instructional-animation-versus-static-pictures-a-meta-analysis | Meta-analysis record (institutional abstract) | 5 | Gives d = 0.37 overall, 0.40 representational, 0.76 realistic, 1.06 procedural-motor |
| Improving Students' Learning With Effective Learning Techniques (Dunlosky et al. 2013), Duke scholars page | https://scholars.duke.edu/publication/954654 | Review abstract | 5 | Utility ratings for practice testing, spacing, interleaving, elaborative interrogation, self-explanation |
| No Simple Solutions to Complex Problems (Yan, Sana, Carvalho), PMC | https://pmc.ncbi.nlm.nih.gov/articles/PMC10950551 | Peer-reviewed policy paper summarising meta-analyses | 4 | Collected effect sizes: retrieval g = 0.50, spacing g = 0.74, interleaving g = 0.42, heterogeneity and caveats |
| Anki manual: what spaced repetition algorithm | https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm | Official software docs | 4 | Defines FSRS retrievability/stability/difficulty, desired retention, fewer reviews than SM-2 |
| Spaced repetition (Wikipedia) | https://en.wikipedia.org/wiki/Spaced_repetition | Encyclopedia | 2 | FSRS context, expanding vs uniform intervals; flagged as needing citations |
| Testing effect (Wikipedia) | https://en.wikipedia.org/wiki/Testing_effect | Encyclopedia | 2 | Feedback, format (short answer > MC), difficulty, pre-testing mixed; no effect sizes |
| Multimedia Learning Principles (OSU) | https://u.osu.edu/multimedialearning/?p=11 | University summary page | 3 | Concise list of Mayer's principles incl. redundancy, voice, personalization (no effect sizes) |
| No clear effect of multimedia design with equivalent instruction (Schmidt et al. 2025), Frontiers in Psychology | https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2025.1718397/full | Peer-reviewed brief research report | 3 | Counter-evidence: small N = 65, no learning difference, engagement gain; cites modality g about 0.74 |
| Designing Effective Educational Videos (Univ. of Sydney) | https://educational-innovation.sydney.edu.au/teaching@sydney/designing-effective-educational-videos/ | University guidance | 3 | Modality principle, remove extraneous load, 6-9 min length; no Muller misconceptions content |
| Embedding research principles into multimedia teaching and learning tools (IISME) | https://openjournals.library.sydney.edu.au/IISME/article/view/6220 | Journal abstract page | 3 | Video-in-physics-teaching review with Muller as author; abstract does not detail misconceptions |

Pages fetched but unreadable/empty and therefore not relied on: Mayer UNH handout PDF, Kalyuga 2007 PDF, Dunlosky UNB PDF, Hoffler PDF (ULB), Adesope WSU PDF (403), PubMed Brunmair page (cookie wall), Springer pages (redirect). Effect sizes marked "snippet" or "unverified" above came from web-search result summaries, not opened pages; verify before citing in anything public.
