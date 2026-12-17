# S1: How famous explainer channels write narration

Researcher: S1 (12-agent committee). Scope: 3Blue1Brown, Veritasium, Kurzgesagt, StatQuest, Fireship, ByteByteGo.

## Method and honest limits

- YouTube pages and most transcript sites blocked automated fetching (403/404). The fetch tool returns a model-written analysis of a page, not raw text, so the "transcript analysis" below is second-hand. Treat sentence-level claims as medium confidence.
- Transcripts actually analysed: Fireship (Docker in 100 Seconds, 100+ Docker Concepts), Veritasium (Google Maps, Newcomb paradox), Kurzgesagt (Trees, Polio), 3b1b (Laplace transform video, Grover follow-up video), plus 3b1b's own written lessons (neural networks, gradient descent).
- NOT obtained: a StatQuest video transcript and a ByteByteGo video transcript. StatQuest findings come from interviews only; ByteByteGo findings come from its written article and GitHub repo (same visual-first house style, but not the spoken script). Do not over-trust those two rows.
- No transcript is stored. Quotes are under 15 words and few.

---

## 1. Per-channel technique breakdown

### 3Blue1Brown (Grant Sanderson)
- **Hook:** Opens on a gap or tension, not a topic. Laplace video: you can use a tool without knowing what it does, so "pop the hood". Grover follow-up: admits his earlier explanation had a hole. Stake first, definition later.
- **New terms:** Plain-language idea first, name second, formal notation last. Restates in easier words right after ("what I mean is..."). Often notes where a name comes from. Concrete example before abstraction.
- **Rhythm:** Long clause-stacked sentences carry reasoning; a short fragment lands the point ("That's on me"). Spoken signposts: So, Now, First of all. Frequent calibrated hedges (I think, loosely speaking).
- **Questions:** Voices the viewer's objection, then answers it ("Why do we care though?"). Pause invitations ("take a moment to think").
- **Pointing at visuals:** Guided tour of the screen: notice, look at that point, up here vs down here, "let me plot".
- **Analogies:** Everyday and used after the idea: driving a car vs knowing the engine, pool of water settling level, hiker turning ninety degrees.
- **Misconceptions:** Names the wrong reading and splits it into causes. In the Grover follow-up he says the "tries everything in parallel" reading is wrong and stresses the speedup is quadratic, not exponential (proportionate claims).
- **Ending:** Restates the one fact to keep, previews the next chapter. Written lessons add a "Recap from last time" and a quiz where the reader predicts first.
- **Humor:** Dry asides, self-deprecation.
- **Own process words:** Scripts for problem-solving videos "write themselves"; expository ones are harder because he must decide what viewers know and what angle he adds. He looks for a hook plus motivation, works out the non-intuitive version first, then looks for what can be made visual. He says a video exists to answer a question once someone has one, and empathy for the viewer matters most.

### Veritasium (Derek Muller)
- **Hook:** Impossible-sounding number or live conflict. Google Maps video: about ten to the two hundred and twentieth possible routes, yet the app answers in seconds. Newcomb video: opens on a clash of panel reactions.
- **New terms:** Plain version first (breadth-first search = check neighbours, then the next ring out), then add weights, then name it. Each analogy comes after the abstract idea.
- **Structure:** Repeating loop of simple method, its flaw, a fix, a test on a bigger case. "Done. Except, there's a problem." style turns.
- **Questions:** "So how is that possible?" before a complication. Asks the viewer to commit ("Pause the video now if you want to think about it") before the answer.
- **Misconceptions (his specialty):** Stages the tempting wrong intuition and lets it feel airtight before breaking it. Anticipates objections (why the shortest path is not the fastest).
- **Numbers:** Scale pairs (sixty-four million nodes, seven seconds vs two hundred microseconds).
- **Ending:** Returns to the opening question with changed reasoning, or ends on a reflective line and a callback joke. No bullet recap.
- **Humor:** Wry, brief; self-deprecating.
- **Process (secondary sources):** His PhD on physics-education video found that clean expert explanations often leave viewers more confident in wrong ideas; videos that surface misconceptions teach better. Veritasium asks strangers what they think first.

### Kurzgesagt
- **Hook:** Scale or stake in the first sentence. Trees: weight compared to ten blue whales, then the puzzle of how it grows from the ground. Polio: a stark warning line.
- **New terms:** Short definition or image, or explicitly deferred ("we're not going to explain the details here", then a nutshell version). Stomata as tiny mouths, root hairs as fuzzy drinking straws.
- **Rhythm:** Deliberate variation: long list-like sentences for description, then a bare short one ("This is a lot.") to slow the viewer on the key point. Serious topics use short declaratives and "But we fought back" pivots.
- **Questions:** Mostly at transitions as signposts; also "You'd think X..." to set up a correction.
- **Analogies:** Heavy and industrial or civic (leaves are factories, crown is an industrial park). Vivid, sometimes stacked too thick.
- **Numbers:** Dense, almost always paired with a comparison.
- **Ending:** Circles back to a character or idea, ends on a wonder line. Little formal recap.
- **Humor:** Wry on light topics, absent on grim ones (tone follows subject).
- **Process (official):** Each video starts with a deep dive into books and primary papers, expert consultation, and a published sources sheet; scripts go through about a dozen drafts to balance accuracy with storytelling; one narrator sets timing for animators.

### StatQuest (Josh Starmer) (interview evidence only)
- Writes every word in advance because his speech is better that way. Keeps scope to about three main ideas per talk.
- Starts with a tiny dataset that shows why the method is needed (a line that fails to fit), then plugs in a few numbers and works it step by step by hand; repeats the process so it sticks.
- Asks of each concept "can I make it simpler without dumbing it down?" Tests rough drafts on specific colleagues and watches for boredom or confusion.
- Thinks in pictures and annotated drawings; builds slides in Keynote, records voiceover. Self-deprecating humor, silly jingle intro.
- Gap: no transcript was obtained, so the "Bam" rhythm, repetition and visual-pointing habits are not verified here.

### Fireship
- **Hook:** Pain point, never a definition: code that works only on one laptop. Docker 100-seconds opens with a one-line definition then the "what is a container and why do you need one" question.
- **New terms:** Name, one plain sentence, one analogy; chained so each term relates to the previous (Dockerfile, image, container as one sequence). Layered from hardware to OS to VM to Docker to Compose to Kubernetes, each layer fixing the last one's limit.
- **Rhythm:** Fast, "and/so/now" chains for momentum, then a short flat sentence for the key fact. Signposts: now, okay so, that brings us to.
- **Pointing at screen:** Constant deictics and narrates cursor actions as they happen ("when I control click it").
- **Humor:** Deadpan, developer in-jokes, undercutting itself ("you probably don't need kubernetes"), mock-ceremony ending. Respects the viewer ("I'm guessing you know what a computer is, right").
- **Pacing:** About seven to eight concepts per minute in the long video, uneven: slow build, dense middle, demo, sprint.
- **Ending:** Brief and clean, no new material; callbacks to the opening claim.

### ByteByteGo (Alex Xu) (written-form evidence only)
- Title is the question; first line answers it and names the two key ideas (Kafka: sequential I/O and zero copy).
- Names terms first, defines them after the diagram, in one sentence.
- Short, declarative, parallel fragments; walkthrough grouped into labeled scenarios with numbered steps so text and picture cross-reference.
- Leads into the visual with a one-line "the diagram below shows..." and mirrors its structure.
- Closes on one summarizing claim with a rough figure, then a promo. Repo headlines are four to ten words and promise a bounded takeaway ("Explained to a 10 Year Old", "in One Diagram").

### Cross-channel patterns (what all six share)
1. Open on a stake, number or pain, not a definition.
2. Plain word first, formal name later, one idea per sentence.
3. Questions only where a real viewer would stop and ask; answered at once.
4. Short sentence after every long one; the short one carries the point.
5. Words follow the picture ("here", "this", "notice").
6. Analogies appear after the idea and stay few.
7. The wrong intuition is named and corrected out loud.
8. Numbers always come with a comparison or a unit of scale.
9. Endings: callback or one fact to keep, not a repeat of everything.
10. Scripts are rewritten many times and tested on a real listener.

---

## 2. Twelve rules for 25-40-word steps (before / after)

Our constraints still apply: no digits, no em dashes, no parentheses, spoken-word numbers. Word counts of the "after" lines are in brackets.

**1. Open on a stake with a number, then the question.** (Veritasium Maps, Kurzgesagt trees)
- Before: "Partitioning divides a large table into smaller segments to improve query performance."
- After: "Sara's orders table has four billion rows, and her dashboard has to answer in two seconds. Scanning all of it takes minutes. So what do we do?" [26]

**2. Pain first, term second.** (Fireship: pain point before definition)
- Before: "Idempotency means an operation can be repeated safely."
- After: "The job crashed halfway and we reran it. Now Sara has two hundred orders counted twice. We design every load so a rerun gives the same table, and that habit is called idempotency." [33]

**3. Plain version, then the name, then a restatement.** (3b1b "what I mean is")
- Before: "A surrogate key is a system-generated unique identifier."
- After: "Each customer gets a number we make up, one, two, three. Nothing in it means anything. We call that a surrogate key, and what it buys us is an id that never changes, even when the email does." [39]

**4. Ask the question the learner would ask, at the moment of the complication, and answer it in the next sentence.** (3b1b, Veritasium)
- Before: "Kafka stores messages on disk, which is surprisingly fast."
- After: "Disk is slow, right? Yet Kafka writes millions of messages a second to it. The trick is that it only ever writes at the end of the file, never jumping around." [31]

**5. Point at the screen and narrate the motion.** (Fireship cursor narration, 3b1b "notice")
- Before: "Data flows from the source system to the warehouse through the pipeline."
- After: "Watch the dots leaving the orders database. They hit this blue box, the queue, and wait there. Only when the warehouse side lights up do they move on." [28]

**6. Stage the wrong intuition, then break it.** (Veritasium, Kurzgesagt "You'd think...")
- Before: "A bigger cluster does not always make a join faster because of data skew."
- After: "You'd think doubling the machines halves the time. We tried it. Same forty minutes. One key, the null customer, sent nine million rows to a single machine, and the other thirty sat idle." [32] (replace the figures with ones the lesson's data really supports)

**7. Long sentence for the reasoning, short one for the point.** (Kurzgesagt, 3b1b)
- Before: "Because each partition is read independently, the engine can skip partitions that don't match the filter, reducing I/O significantly."
- After: "We filter on March first, and the engine looks at the folder names, sees that only one of the three hundred sixty-five folders matches, and never opens the rest. That's the whole speedup." [33]

**8. Pair every number with something human-sized.** (Kurzgesagt, Veritasium)
- Before: "The query scans two terabytes."
- After: "The query reads two terabytes. That's about four hundred thousand phone photos, just to answer one question about last Tuesday." [20, add one beat to reach 25: "Every single morning."]

**9. Analogy only after the plain idea, only if shorter than the plain version, one per step.** (Veritasium: analogies come after the abstract idea)
- Before: "A message queue is like a post office, a conveyor belt and a digital mailbox that decouples producers from consumers."
- After: "The order service writes a message and walks away. The queue holds it until the billing service is ready, like a ticket on a kitchen rail. Neither side waits for the other." [31]

**10. Use the smallest example that still shows the problem.** (Starmer: tiny dataset, plug in a few numbers)
- Before: "A fan-out join multiplies rows when the key is not unique."
- After: "Take two orders and three payments for the same customer. Join on customer id and we get six rows, not five. Add that up over a million customers and the revenue number is wrong." [33]

**11. Escalate: simple way, its flaw, the fix.** (Veritasium "Done. Except, there's a problem.")
- Before: "Full reloads are inefficient, so incremental loads are used instead."
- After: "We reload the whole table every night. It works. Except the table grows by ten percent a month, and now the job runs past the morning meeting. So we load only what changed." [33]

**12. State the catch with its size and hedge honestly.** (Sanderson: proportionate claims, hedges)
- Before: "Caching dramatically improves performance with no downsides."
- After: "A cache made the page nine times faster. The catch is that it can lie. For up to ten minutes, a refund won't show, so we only cache numbers nobody acts on instantly." [32]

### Ending and recap guidance (not a separate rule)
- Last step: the habit we actually follow, said once, ideally calling back to step one's person or number ("Sara's dashboard now answers in two seconds, and we check the partition filter first, every time"). Veritasium and Fireship both end on a callback; none of the six end by listing what was just said.
- Do not add a sign-off line; Fireship's and Kurzgesagt's are brand rituals, not teaching.

### Anti-AI tells these channels avoid (use as a lint list)
Announcing the topic; defining by category ("X is a Y that..."); symmetric three-item lists; hedge-free certainty about trade-offs; analogies stacked in one beat; recap sentences that repeat the previous step. Real narrators instead use: fragments, a spoken "so/now", a small admission ("That's on me", "I think"), and a concrete oddity (nine million null rows).

---

## 3. Sources (only pages I opened)

| Title | URL | Type | Trust | Why |
|---|---|---|---|---|
| 3b1b lesson: Gradient descent | https://www.3blue1brown.com/lessons/gradient-descent | creator's written lesson | 4 | Official text form of his narration; shows recap, quiz, caveats. Analysed via summary tool. |
| 3b1b lesson: Neural networks | https://www.3blue1brown.com/lessons/neural-networks | creator's written lesson | 4 | Hook, term-building, visual pointing, teaser ending. |
| Rosetta: 3b1b, Where my explanation of Grover's failed | https://rosetta.to/u/3blue1brown/where-my-explanation-of-grover-s-algorithm-failed | auto transcript (third party) | 3 | Misconception handling and explainer craft in his own words; auto captions, summarised by tool. |
| Rosetta: 3b1b, But what is a Laplace Transform? | https://rosetta.to/u/3blue1brown/but-what-is-a-laplace-transform | auto transcript | 3 | Hook, rhetorical questions, visual pointing, recap. |
| Perell podcast: Grant Sanderson, Math for the Masses | https://www.perell.com/podcast/grant-sanderson-math-for-the-masses | interview page | 3 | Sanderson on scripts, notes, hook plus motivation (page summary). |
| Dwarkesh podcast: Grant Sanderson | https://www.dwarkesh.com/p/grant-sanderson | interview transcript | 4 | Production flow, empathy, video answers a question; only first 100k chars read. |
| Univ. of Sydney: The element of truth | https://sydney.edu.au/news-opinion/news/2024/11/05/the-element-of-truth.html | university news feature | 4 | Muller's PhD and misconception approach. Does not give thesis findings in depth. |
| Rosetta: Veritasium, Google Maps is unreasonably fast | https://rosetta.to/u/veritasium/google-maps-is-unreasonably-fast-let-me-explain | auto transcript | 3 | Hook with number, simple-flaw-fix loop, callback ending. |
| Rosetta: Veritasium, This paradox splits smart people 50/50 | https://rosetta.to/u/veritasium/this-paradox-splits-smart-people-50-50 | auto transcript | 3 | Surfacing intuitions, pause-and-answer. |
| Rosetta: Kurzgesagt, Why are there no holes around trees | https://rosetta.to/u/kurzgesagt/why-are-there-no-holes-around-trees | auto transcript | 3 | Scale hook, rhythm variation, analogies, numbers. Captions contain errors. |
| Rosetta: Kurzgesagt, The virus we almost beat | https://rosetta.to/u/kurzgesagt/the-virus-we-almost-beat | auto transcript | 2 | Serious-tone contrast; transcript truncated. |
| Kurzgesagt: Our video process | https://kurzgesagt.org/youtube/ | official page | 5 | Research, sources sheet, drafts, narrator. |
| Rosetta: Fireship, Docker in 100 Seconds | https://rosetta.to/u/fireship/docker-in-100-seconds | auto transcript | 3 | Short-form hook, term order, pacing. |
| Rosetta: Fireship, Learn Docker in 7 easy steps | https://rosetta.to/u/fireship/learn-docker-in-7-easy-steps-full-beginner-s-tutorial | auto transcript | 3 | Deictics, cursor narration, humor. |
| Rosetta: Fireship, 100+ Docker concepts | https://rosetta.to/u/fireship/100-docker-concepts-you-need-to-know | auto transcript | 3 | Concept pacing, name-define-analogy pattern. |
| ByteByteGo: Why is Kafka fast? | https://blog.bytebytego.com/p/why-is-kafka-fast | official article | 3 | Written companion to video; shows diagram-pointing and structure, not spoken script. |
| ByteByteGo system-design-101 repo | https://github.com/ByteByteGoHq/system-design-101 | official repo | 3 | Only titles read; supports headline/visual-first style claim. |
| Data Science Dojo: Josh Starmer | https://datasciencedojo.com/podcast/josh-starmer-statquest/ | podcast summary | 3 | Draft testing on real people, "simpler without dumbing down". |
| IOB seminar transcript: Starmer, The Quest of StatQuest | https://chenhsieh.github.io/IOB_seminar_transcript/spring2023/2023/04/26/Sp23-Dr.-Josh-Starmer-The-Quest-of-StatQuest!.html | talk transcript | 4 | Best primary source on his method: write every word, few ideas, tiny numbers. |
| Posit Data Science Hangout: Starmer | https://opensource.posit.co/resources/videos/2026-01-19_teaching-out-loud-and-becoming-statquest-josh-starmer-data-science-hangout/ | talk transcript | 3 | Tools, thinks in pictures, simplicity. Auto-generated text. |
| Analytics Vidhya: Joshua Starmer | https://www.analyticsvidhya.com/blog/2024/05/joshua-starmer/ | interview article | 2 | Thin; only general clarity statements. |
| Docs/narration-style.md (project) | C:\Users\Administrator\Documents\projects\de-academy\docs\narration-style.md | internal | 5 | Baseline we compare against. |

Pages that failed (not cited): Lex Fridman transcript via happyscribe (403), AMS Notices PDF (403), glasp Kurzgesagt (403), coconote/recapio StatQuest transcript (login wall/empty), rosetta StatQuest and ByteByteGo channel pages (404), TDS Starmer interview (403).

## 4. Fit with the current style guide
Our guide already matches the cross-channel patterns (stake opening, we-voice, short beats, no recap). Gaps these channels would fill: (a) explicit "viewer's objection" questions, which our guide leaves unspecified; (b) staging the wrong intuition (rule 6); (c) pairing numbers with human-size comparisons (rule 8); (d) deliberate long-then-short rhythm and a small honest hedge (rules 7, 12); (e) ending by callback to step one. Possible tension: the guide says metaphor only if shorter; Kurzgesagt and Fireship use analogy heavily, but 3b1b and Veritasium use it sparingly after the plain idea, which agrees with our guide.
