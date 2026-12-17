# S3: Making AI-written narration sound human

Committee member S3. Scope: AI tells, writing for the ear, TTS prosody, and an audit of the current English narration. No site files were changed.

**Bottom line.** The current narration is already better than typical AI output. It has no "delve", no em dashes, and it uses concrete numbers, contractions and a practitioner voice. What gives it away now is structure more than vocabulary:

- one template used for every lesson (a "So â€¦" summary step at the end, "But â€¦" catch steps, "Watch/Look" stage directions)
- catalogue sentences that pile three to eight items into a list
- aphorism closers
- steps that run long: 45 of 141 steps audited (32%) go over the 40-word cap, and the longest is 47 words.

A lint can catch most of this. A read-aloud pass catches the rest.

---

## 1. Checklist of AI tells, and why each one matters for the ear

Each item notes how strong the signal is. Wikipedia's guide warns that one tell alone is weak evidence and a cluster is strong. Humanizer acts on "weak alone" patterns only when other tells appear nearby.

### A. Structure tells (the strongest signals in our scripts)

| # | Tell | Example pattern | Why it hurts in audio |
|---|---|---|---|
| A1 | **Negative parallelism**: "it's not X, it's Y", "X, not Y", "not just X but Y", "Y rather than X" | "Tests decide, not how confident the answer sounds." | The listener has to hold a negated idea in mind and then throw it away. TTS also tends to put stress on the wrong half. Wikipedia lists the pattern under negative parallelisms, and humanizer puts it among its strongest tells. |
| A2 | **Rule of three, and its big brother the catalogue**: three to eight parallel items in one breath | "Pull incrementallyâ€¦ Follow cursors, back offâ€¦, retryâ€¦, overlapâ€¦, dedupeâ€¦, and land raw JSON." | Lists are for the eye. Someone listening can't scan back, so working memory holds about three items and drops the rest. TTS reads each comma with the same flat list intonation, which sounds robotic. |
| A3 | **Aphorism or moral closer**: a quotable line that restates the step | "You can't cut what you can't see." "Fast and wrong is worse than slow." "If you can replay it, you can fix it." | One of these is fine. One per lesson becomes a pattern the ear notices ("here comes the slogan"). Humanizer flags one-line closers, and our style guide already bans "ending a step by repeating what it just said". |
| A4 | **Template sameness across units**: every lesson ends "So weâ€¦ / So our habit:", catches start "Butâ€¦", and stage directions start "Watchâ€¦/Lookâ€¦" | 24 of 141 steps start with "So", and the last step of all 18 lessons checked is a "So + summary list" | Text read line by line looks fine. Heard as a course, the repetition becomes a drumbeat. GPTZero describes humans as varying their patterns and LLMs as showing "a very consistent level" of AI-likeness. |
| A5 | **Signposting about the content instead of giving it**: "The real question isâ€¦", "This is where X matters most", "That's why these concepts matter more now", "The biggest win isâ€¦" | ai-data-pipelines #7, ai-workflow #8 | These are empty calories on audio. They add seconds and carry no fact. |
| A6 | **Uniform rhythm** (low "burstiness"): every sentence 10 to 15 words, every step 3 sentences | Seen widely | When every sentence has the same length, TTS gives every sentence the same melody. Broadcast guides ask for short sentences, around 8 to 12 words each, with an occasional longer one. |
| A7 | **Trailing "-ing" analysis**: "â€¦, highlighting/underscoring/ensuringâ€¦" | Rare in our scripts | It tacks on unsupported significance at the end of the sentence, which is exactly where a listener's attention fades. |
| A8 | **Formulaic "despite challenges" turn** and a tidy positive ending | "But nothing is freeâ€¦" used in every lesson | It's predictable. Our style guide requires "one catch" per lesson. Keep the catch, but vary how it's announced. |

### B. Word tells

| # | Tell | Examples | Why it matters |
|---|---|---|---|
| B1 | **AI vocabulary** | delve(s), underscore(s), showcasing, intricate, notably, pivotal, crucial, tapestry, landscape, robust, seamless, leverage | Kobak et al. measured "delves" at 28 times its expected frequency in 2024 PubMed abstracts. Juzek and Ward link the overuse to RLHF. Listeners know these words now. Our current scripts are clean, so keep them that way with a lint. |
| B2 | **Copula avoidance**: serves as, stands as, boasts, features, plays a role | (already banned) | Wikipedia says LLMs often replace simple "is/are" constructions. Spoken English uses "is". |
| B3 | **Corporate and plain-English offenders** | deliver, deploy (outside software), facilitate, empower, streamline, tackle, impact, going forward, "heavy lifting", "game-changer" | GOV.UK bans these because they "slow comprehension". The ear has even less time than the eye. |
| B4 | **Hollow intensifiers and hedges**: really, truly, incredibly, simply, just, exactly, quietly | "quietly makes them worse", "one of them simply retries", "exactly as it is" | Each one is harmless alone. Together they make every sentence sound equally emphatic. "Quietly" shows up in at least 5 steps. |
| B5 | **Vague authority**: "experts say", "many teams", "studies show" | "Plenty of teams start withâ€¦" | It sounds like filler. Name the situation or drop the claim. |
| B6 | **Hidden verbs (nominalisations)**: "perform an analysis", "make a decision" | Rare | Digital.gov: "A hidden verb â€¦ is a verb converted into a noun." On audio, verbs carry the stress and nouns go flat. |

### C. Ear and TTS tells (these are what make narration *sound* machine-made, even when a human wrote it)

| # | Pattern | Why |
|---|---|---|
| C1 | **Mid-sentence asides and appositives**: "In BigQuery, which charges by data scanned, one innocent queryâ€¦" and "â€¦jumped forty percent this month, to two hundred fifty two thousand riyals, and financeâ€¦" | A reader sees the commas. A listener hears a detour and loses the subject. NPR's training guide treats avoiding dependent clauses as a core print-to-radio change (from the search summary; the page itself timed out). Split the aside into its own sentence. |
| C2 | **Colons, and lists after a colon** (43 colons in 141 steps) | Chatterbox reads a colon as a short comma. The "announcement then list" shape is an eye habit. |
| C3 | **Quoted speech and code read aloud without quotes**: "Type write a pipeline for orders, pasteâ€¦", "CLAUDE dot md", "order status to status" | Without quote marks the ear can't tell where the quoted text ends. Add a frame word ("type in, *write me an orders pipeline*") or paraphrase. |
| C4 | **Several numbers in one breath**: "one hundred twenty eight megabytes to a gigabyte", "four oh one", "four twenty nine" | Broadcast guides say to keep only the most memorable number. Westminster's radio-news guide says to rewrite figures the way they're spoken. One number per sentence is the target. |
| C5 | **Negative contractions at key moments**: can't / can, don't / do | GOV.UK warns that negative contractions can be misread as the opposite. On audio, the final *t* of "can't" often disappears. For a rule the listener must remember, say "never" or "cannot", or put the negative where it gets stress. Keep contractions everywhere else, because they're what make speech sound spoken. |
| C6 | **Symbols, digits, parentheses, em dashes** (already banned) | ElevenLabs: numbers, currencies and units can be "mispronounced" even after normalisation, so expand them in the text. |
| C7 | **Punctuation as the only prosody control** | Chatterbox has no SSML. Pauses come from full stops and commas. A full stop resets the pitch, so one long sentence sounds like a monotone. ElevenLabs advises pausing where a human speaker naturally would. |
| C8 | **Fragment telegraphese**: "Context in, plan first, small steps, tests decide." | Fine on a slide. Read aloud, it's four flat stresses with no verbs. Humans do talk in fragments, but one at a time ("Server errors? Same."), never four in a row. |

---

## 2. Recommended writing and editing workflow

### 2.1 Draft (generation prompt)

Five things make the prompt work.

1. **Explain why, not only what.** Anthropic's prompting docs use exactly this case. Instead of "NEVER use ellipses", say that the text will be read by a TTS engine that can't pronounce them. Put the TTS reason next to every rule in the prompt.
2. **Give a voice sample, not adjectives.** Paste 3 to 5 approved steps, varied ones, inside `<example>` tags. Anthropic's docs call examples "one of the most reliable ways" to steer tone. Humanizer also accepts a writing sample for voice matching. Rotate the samples, or the model copies their skeleton, which is tell A4.
3. **Phrase rules as positives.** Anthropic's docs say "Tell Claude what to do instead of what not to do". For example: "end each step on a fact or a number on screen" works better than "don't end with a summary".
4. **Write the prompt in the register you want back.** The docs say the prompt's style "might influence" the response's style. Write the narration prompt as plain spoken prose, without headings and bullet lists.
5. **One beat per call, with the on-screen state as input.** Feed it the animation description for the step and the previous step's text. Ask for one step of 25 to 40 words.

### 2.2 Edit passes (in this order)

1. **Lint pass** (automatic, see 2.3). Fix every error and look at every warning.
2. **Tell pass with an LLM**, run as an audit-then-rewrite in the humanizer style. List the tells first, strongest first. Rewrite. Then check the rewrite against the tell list *and* against the original facts. Humanizer's three-stage output (first rewrite, the tells that survived, final) is the model to copy.
3. **Ear pass.** Read it aloud, or listen to the TTS render with the screen off. Broadcast guidance agrees here: Westminster asks "does it sound right?", and OpenLearn's radio writers listen to read-throughs with eyes closed. Mark every place you stumble or have to re-listen.
4. **Machine ear check.** Render with Chatterbox, transcribe with Whisper (already used for Arabic QA), and diff the transcript against the script. Words Whisper gets wrong are words a learner will mishear. Also measure seconds per step and flag anything under 9 seconds or over 16.
5. **Course pass.** Read all the openings and closings of one module back to back. This is the only place tell A4 is visible.

### 2.3 Automated lint (`tools/narration-lint.js`, proposed, not built)

It runs over `DE_NARRATE({...})` English strings and reports per step and per lesson.

| Rule | Detection | Level |
|---|---|---|
| Length | words < 25 or > 40, sentences < 2 or > 4 | error |
| Long sentence | any sentence > 22 words | warn |
| Flat rhythm | standard deviation of sentence length in a step < 3 words, or all steps in a lesson within Â±3 words of each other | warn |
| Banned words | `\b(delv\w*|tapestry|underscor\w*|showcas\w*|intricate|notably|pivotal|crucial|robust|seamless\w*|leverag\w*|unlock\w*|landscape|game.changer|utili[sz]e|facilitat\w*|empower\w*|streamlin\w*|heavy lifting|serves as|plays a (key )?role|aims to)\b` | error |
| Hollow intensifiers | `\b(simply|quietly|exactly|truly|really|incredibly|just)\b` more than once per step, or "quietly" more than once per module | warn |
| Negative parallelism | `\b(it'?s|is|isn't|aren't) not\b[^.]{0,40}[,;] (it'?s|but)\b`, `, not (how|the|a|an|just)\b`, `\bnot (just|only)\b[^.]*\bbut\b`, `\brather than\b`, `\b\w+, not \w+[.]` | warn (error if 2+ in a lesson) |
| Catalogue | 3 or more comma-separated items ending in "and/or" inside one sentence; error at 5 or more | warn/error |
| Aphorism | `\bYou can'?t \w+ what you can'?t\b`, `\bIf you can \w+ it, you can\b`, `\bis worse than\b`, `\bis only as good as\b` | warn |
| Signposting | `\b(The real (question|fix|win)|This is where|That'?s why|The biggest win|Here'?s the thing|It'?s important to note|Let'?s dive)\b` | warn |
| Opener monotony | over 25% of a module's steps start with the same word, or the last step of 3 or more lessons in a row starts "So" | warn |
| Stage directions | `\b(Watch|Look)\b` more than 3 per lesson | warn |
| Asides | a sentence holding `, which ` or `, who `, or a comma-wrapped aside of 2 to 6 words before the main verb | warn |
| Colons | `:` more than once per step | warn |
| Numbers | digits, `%`, `$`, `(`, `)`, `â€”`, `â€“`, `/`, `&`, or more than 2 spelled-out numbers in one sentence | error/warn |
| Quoted text | `\b(Type|asks?|says?|called)\b` followed by a lowercase clause with no frame | info |
| Repeat closer | the final sentence shares 60% or more of its content words with the step's earlier sentences | warn |

The lint prints a score per lesson so we can track drift between regenerations. It should never auto-fix. It points, and a human or an LLM pass rewrites.

### 2.4 What not to do

- Don't use AI detectors as the test. Wikipedia notes they have "non-trivial error rates". The CTÂ² paper calls detection methods fragile, and finds bigger models are harder to detect. GPTZero itself dropped perplexity and burstiness as its signals. Our target is a listener's ear, not a classifier.
- Don't over-correct into a new template. Swapping every "So" for "That's why" just moves the tell somewhere else.

---

## 3. Audit and rewrites

**Lessons audited in detail:** `cost-optimization` (story-storage.js), `api-ingestion` (story-pipelines.js), `ai-workflow` (story-quality-ai.js). For context I ran stats over all 18 lessons in those three files.

### 3.1 Word counts (style guide: 25 to 40)

| Lesson | Steps | Over 40 | Longest |
|---|---|---|---|
| cost-optimization | 7 | 5 (#1, #4, #5, #6 and others) | 47 |
| api-ingestion | 8 | 6 | 45 |
| ai-workflow | 9 | 3 (and 3 at exactly 40) | 47 |
| All 18 lessons | 141 | 45 (32%) | 47 |

### 3.2 Findings

**cost-optimization**
- #1: a number sits in a mid-sentence appositive ("â€¦this month, to two hundred fifty two thousand riyals, and financeâ€¦") (C1). The closing line is an abstract thesis built on a negation ("the first cost problem is usually not seeingâ€¦") (A1-ish, C5).
- #4: has three numbers or frequencies in one step (five minutes, hourly, hourly). The last sentence is a three-verb list (A2). "Same dashboard, a fraction of the cost." is a slogan closer (A3).
- #5: "two thousand twenty three" next to "thirty days" and "a year" puts three numbers in one sentence (C4).
- #6: "this isn't a one time cleanup" is negative framing (A1). It's followed by a triple of parallel "X getsâ€¦" clauses (A2). 47 words.
- #7: opens with an aphorism ("You can't cut what you can't see.") (A3), then a six-item catalogue (A2) that restates the whole lesson.

**api-ingestion**
- #4: "Cursors beat page numbers, which skip or repeat rowsâ€¦" has a which-clause aside (C1).
- #5: "four twenty nine, too many requests" is an appositive status code. "four oh one" is a second code in the same step (C4). 45 words.
- #6: "Real APIs are messy." is a generic topic sentence (A5). "Nothing missed, nothing double counted." is a paired slogan closer (A3).
- #8: an eight-item catalogue in two sentences (A2, C8).

**ai-workflow**
- #1: two rule-of-three runs ("typeâ€¦, pasteâ€¦, ship it" and "made upâ€¦, joinedâ€¦, revenue doubled") (A2). The quoted prompt is read with no frame ("Type write a pipelineâ€¦") (C3). The aphorism closer is "Fast and wrong is worse than slow." (A3). 47 words.
- #2: "CLAUDE dot md" is a filename read aloud (C3). "Most invented columns disappear." is fine.
- #3: "Fixing a plan is cheap." is a good short sentence. This is the kind of rhythm to keep.
- #4: opens "Tests decide, not how confident the answer sounds" (A1), then a colon list of four tests (A2, C2).
- #5: "We own the result, not the AI." (A1). The five-item review list has no verbs (A2).
- #6: four verbless fragments in a row, then "Hours become minutes." (C8, A3).
- #8: "your value moves up" plus a four-item list. "That's why these concepts matter more now." is signposting (A5).
- #9: "Context in, plan first, small steps, tests decide" is telegraphese (C8). "heavy lifting" is a clichÃ© (B3). The step restates the whole lesson (A4).

**Patterns across all 18 lessons:** 24 steps start "So" and 10 start "But". There are 14 Watch/Look directions. All 18 final steps are summary catalogues. "Quietly" appears in at least 5 steps, and the "if nobody uses X, it shouldn't exist" style of rule closer recurs.

**What's already good, keep it:** concrete named numbers ("forty thousand calls become five"), a practitioner habit voice ("We check the bytes scanned on every new dashboard"), real failure modes, contractions, and short punch sentences used once ("Fixing a plan is cheap.").

**Structural recommendation:** let the final step carry the *one or two* habits that matter most. Don't re-list the lesson; the screen recap can hold the full list. The summary step is where the cap is broken most, and it's the most AI-sounding step in every lesson.

### 3.3 Five rewrites (same facts, 25 to 40 words)

**1. ai-workflow #1** (47 words, now 39)
> Before: AI writes a pipeline in two minutes. Type write a pipeline for orders, paste the answer, ship it, and it runs. But it made up a column called order total, joined payments without checking the grain, and revenue is doubled. Fast and wrong is worse than slow.

> After: Ask an AI for an orders pipeline and you'll have one in two minutes. You ship it, and it runs. But it invented a column called order total and joined payments without checking the grain. Revenue comes out doubled.

Fixed: the quoted prompt without a frame, both triads, and the slogan closer. The doubled revenue is the ending now, which hits harder than the moral did.

**2. api-ingestion #5** (45 words, now 40)
> Before: Page three comes back four twenty nine, too many requests. A good job doesn't crash. It waits as long as the API asks, then retries. Server errors get retried too, but a four oh one means our token is wrong, and retrying won't fix that.

> After: Page three comes back four twenty nine. Too many requests. We don't crash. We wait as long as the API says, then retry. Server errors, same. But a four oh one means a bad token, and retrying never fixes that.

Fixed: the appositive became its own two-word sentence, and "Server errors, same." is a single spoken fragment. "Never" replaces the swallowable "won't" on the rule that matters. Sentence lengths now run 7, 3, 3, 9, 3, 13.

**3. ai-workflow #4** (40 words, still 40, but no negative parallelism)
> Before: Tests decide, not how confident the answer sounds. We ask the AI for the dbt tests too: unique order ID, keys never null, only known statuses, and today's revenue matching the source. If its SQL fails them, it doesn't ship.

> After: A confident answer can still be wrong, so the tests decide. We ask the AI to write the dbt tests too. Unique order IDs, no null keys, known statuses, revenue that matches the source. Fail one, and it doesn't ship.

Fixed: "X, not Y" became a cause and effect, and the colon list became its own sentence. The list of four stays because those are the facts. It's the step's only list, and each item is 2 to 5 words.

**4. cost-optimization #6** (47 words, now 39)
> Before: But this isn't a one time cleanup. Every week we review the ten most expensive queries. Each team gets a budget with alerts, warehouses get sized to real need, and steady usage gets committed capacity at a discount. The bill is back under one hundred forty thousand.

> After: Then, every week, we look at the ten most expensive queries. Each team gets a budget with alerts. Warehouses shrink to what they use, and steady work moves to cheaper committed capacity. The bill's under one hundred forty thousand.

Fixed: the negative opener is gone, since the step now *shows* the ongoing habit. The three-clause triad is split across two sentences with different shapes. "Real need" became something concrete.

**5. cost-optimization #1** (41 words, now 40)
> Before: The data platform's cloud bill jumped forty percent this month, to two hundred fifty two thousand riyals, and finance wants to know why. Nobody can say. In the cloud, the first cost problem is usually not seeing where the money goes.

> After: Our data platform's cloud bill jumped forty percent this month. It's two hundred fifty two thousand riyals, and finance wants to know why. Nobody can tell them. That's the usual first cloud problem: you can't see where the money goes.

Fixed: the number moved out of the appositive into its own sentence. The thesis now follows from the scene ("Nobody can tell them"), with the negation said plainly as "you can't see". It keeps one colon, used for a payoff rather than a list.

---

## 4. Sources

Only pages I actually opened are listed. Three NPR Training pages ("The journey from print to radio storytelling", "Would you say it that way?", "Campfire tales") and the CBC Doc Project tips timed out or returned 403. They aren't cited as sources, though the NPR dependent-clause point appears in a web search summary (noted in C1).

| Title | URL | Type | Trust 1-5 | Why |
|---|---|---|---|---|
| Wikipedia: Signs of AI writing (WikiProject AI Cleanup) | https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing | Community field guide | 4 | The main taxonomy: negative parallelism, rule of three, copula avoidance, "-ing" analysis, AI vocabulary, em dashes. It also has strong caveats that the signs are descriptive and that detectors are unreliable. |
| blader/humanizer | https://github.com/blader/humanizer | Open-source skill (prompt) | 3 | Gives 26 patterns in 6 groups, with "weak alone" weighting, an audit, rewrite and re-check workflow, and voice-sample matching. Our style guide already cites it. |
| artemnovitckii/content-skills (anti-ai-writing) | https://github.com/artemnovitckii/content-skills | Open-source skill (prompt) | 3 | Contributes the "hollow vs earned" contrast test and a pipeline order: draft, storytelling, dumbify, then anti-AI as the last filter. |
| Kobak et al., Delving into LLM-assisted writingâ€¦ (abstract) | https://arxiv.org/abs/2406.07016v5 | Peer-reviewed paper (Science Advances) | 5 | Excess-word method over 15M abstracts, with a lower bound of 13.5% of 2024 abstracts processed by LLMs. |
| Kobak et al. (full HTML) | https://arxiv.org/html/2406.07016v5 | Paper | 5 | Gives the ratios: "delves" r = 28.0, "underscores" 13.8, "showcasing" 10.7. Also names pivotal, intricate and notably. |
| Juzek and Ward, Why Does ChatGPT "Delve" So Much? | https://arxiv.org/abs/2412.11385 | Paper | 4 | Identifies 21 focal words, links the overuse to RLHF, and finds that people react to "delve" in their own way. |
| Mitchell et al., DetectGPT | https://arxiv.org/abs/2301.11305 | Paper (ICML) | 4 | Explains detection by probability curvature. It's the background for why *predictable* word choice is the deep tell. |
| Counter Turing Test (CTÂ²) | https://arxiv.org/abs/2310.05030 | Paper (EMNLP) | 4 | Finds detectors fragile and larger models less detectable, so we should test by ear, not by detector. |
| GPTZero, Perplexity and burstiness | https://gptzero.me/news/perplexity-and-burstiness-what-is-it/ | Vendor blog | 2 | Defines burstiness (humans vary their patterns, LLMs stay uniform). It's a vendor source, and the vendor later dropped these metrics. |
| GOV.UK A to Z style guide | https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/ | Government style guide | 5 | Lists words to avoid (deliver, leverage, facilitate, robust, streamline). Says metaphors slow comprehension, and warns about negative contractions. |
| Digital.gov, Plain language guide | https://digital.gov/guides/plain-language | Government guide | 5 | Covers the Plain Writing Act framing and audience-first writing. |
| Digital.gov, Writing for understanding | https://digital.gov/guides/plain-language/writing | Government guide | 5 | Covers active voice, present tense, and hidden verbs (nominalisations). |
| Human Kinetics, Tips for writing for broadcast | https://us.humankinetics.com/blogs/excerpt/tips-for-writing-for-broadcast | Textbook excerpt | 4 | Says to write for the ear and imagine one listener. Gives 8 to 12 words and one idea per sentence, few numbers, and words matched to visuals. |
| University of Westminster, Radio news: the art of the written spoken word | https://www.westminster.ac.uk/about-us/our-university/outreach-for-schools-and-colleges/extended-project-qualification-epq-support/radio-news-the-art-of-the-written-spoken-word | University teaching page | 4 | Covers the one chance to be understood, "stored speech", places to breathe, spoken figures, and reading aloud. |
| OpenLearn, Interviews: writing radio | https://www.open.edu/openlearn/history-the-arts/creative-writing/interviews-writing-radio | University course (BBC radio writers) | 4 | Says every line must count, and to listen with eyes closed in read-throughs. |
| ElevenLabs, TTS best practices | https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices | Vendor docs | 3 | Covers punctuation as the pause control, numbers and units expanded in the text, and narrative text guiding pacing. |
| resemble-ai/chatterbox | https://github.com/resemble-ai/chatterbox | Our TTS engine's repo | 4 | Describes the exaggeration and cfg_weight pacing controls and reference-clip advice. It's relevant to how our voice renders rhythm. |
| Anthropic, Prompting best practices | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-4-best-practices | Vendor docs | 4 | Recommends explaining the reason (with a TTS example), giving examples to steer tone, phrasing rules as positives, and matching the prompt's style to the output. |
