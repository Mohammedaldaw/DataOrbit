# S5: Story structures for concepts and for company projects

Scope: how to structure (a) concept lessons and (b) project explainers in the DE Academy animated, narrated format. Sample narration follows `docs/narration-style.md` (25-40 words per step, no digits, no em dashes, but/so links, last step is the habit).

Evidence note: only pages I actually opened are in the Sources table. Several planned sources failed to load (randalolson.com ABT page 404, Duarte site 404, Amazon page 404, Netflix tech blog 403, Debezium docs redirect only). Frameworks marked "(background)" below come from my own prior knowledge, not from a page I opened this session; treat them as unverified until someone reads a primary source.

## 1. What each framework gives us

| Framework | Core move | Use in our format |
|---|---|---|
| ABT (And-But-Therefore; South Park "but/therefore" rule) (background) | Replace "and then" with "but" and "therefore". Setup (and), conflict (but), consequence (therefore). | Already our step-linking rule. Make it checkable: every step after 1 must start from the previous step's problem. |
| Pixar story spine (background) | "Once upon a time... Every day... Until one day... Because of that... Because of that... Until finally." | Maps to a 7-step lesson: situation, routine, trigger, escalation x2, resolution. Use as a drafting scaffold, not as visible text. |
| Made to Stick, SUCCESs | Simple, Unexpected, Concrete, Credible, Emotional, Stories (Wikipedia list). | Checklist per lesson: one core idea (S), surprising number in the middle (U), named instance with a figure (C), a check the viewer can see run (C/redible), a person affected (E). |
| Curse of knowledge | Experts overestimate how easily listeners "hear the tune" (Newton's tapping study). | Biggest risk when owner explains own projects. Mitigation: define each term at first use, start from a viewer's pain not the architecture, test the script on someone outside the team. |
| Duarte, Resonate | Strong storytellers alternate "what is" and "what could be" (Wikipedia summary). | Project explainers: alternate today's pain with the future state, ending on the future plus a call to action. Each step is a swing. |
| Minto Pyramid / SCQA | Answer first, grouped supporting points, MECE (Wikipedia). SCQA itself was not on the page I opened (background): Situation, Complication, Question, Answer. | Project explainers for executives: state the conclusion in step 1 or 2, then support. For concepts, do the reverse (question first, answer late). |
| Cold open (background) | Start in the middle of a scene, title later. | Step 1 of every concept lesson: a person, a number, a broken report. Never "In this lesson". |
| Mystery framing (Cialdini, Pre-Suasion) (background) | Open a gap ("why did X happen?"), resolve it as you teach. | Concept lessons: step 1 poses an odd observation, steps 2-5 gather clues, step 6 explains. The viewer keeps listening to close the gap. |
| Amazon 6-pager (background) | Narrative prose memo read silently, instead of slides. | Our script is the 6-pager spoken: full sentences, causal links, no bullet fragments. Write the script first, animate second. |
| ADR (Cognitect) | Title, Context, Decision, Status, Consequences; "We will..."; list negative consequences too. | Spine of the "why we built it" steps in project explainers, including the cost we accepted. |
| C4 model | Four zoom levels: software system, container, component, code. | Camera-move map in section 3. The page does not state audiences per level; the audience mapping below is my design choice. |
| Engineering blogs | See section 4. | Patterns to borrow. |

## 2. Template (a): concept lesson (7 steps)

One lesson = one story. Spine = cold open + ABT + mystery gap + catch + habit.

| # | Beat | Job | Link word | Animation |
|---|---|---|---|---|
| 1 | Cold open | A named person or object with a number, mid-situation. Opens the mystery gap. No topic name. | (starts) | Scene already running; one highlighted wrong value |
| 2 | Obvious fix fails | The thing a beginner would try, and the number showing it breaks | But | Naive approach plays, then a counter turns red |
| 3 | Clue | The observation that reframes the problem (what the system already has) | So / Look | Pan to the overlooked component |
| 4 | Mechanism | How the concept works on the same instance | So | Step-through of the one instance |
| 5 | Payoff | Same instance, now fixed, with the improved number | So | Same scene, replayed, green |
| 6 | Catch | Cost or failure mode ("nothing is free") | But | Failure injected on screen |
| 7 | Habit | "What we always do", one memorable rule | So | Rule card, short |

Rules: reuse one instance (same person, same order) from step 1 to 7; each step ends on a hook the next one resolves; define a term only when first needed; one number per step; the catch comes after the payoff so the viewer trusts the method before doubting it.

Pre-flight checks (curse of knowledge): could a person who has never heard the topic name say what problem step 1 describes? Does any step use a term not yet introduced? Would "and then" fit between any two steps? If yes, rewrite.

## 3. Template (b): project explainer (8 steps, with C4 zoom mapped to camera)

Audience is colleagues and stakeholders, so lead with their pain (Duarte "what is"), give the answer early (Minto), record the decision with its cost (ADR), then zoom in only as far as the audience needs (C4).

| # | Beat | Source idea | C4 level | Camera move | Notes |
|---|---|---|---|---|---|
| 1 | The pain today, with one real incident | Cold open, "what is" | none (a person/report) | Static close-up on the artefact that was wrong | Name the affected team and the cost |
| 2 | Options we weighed and why they lost | ADR Context | Level 1 System context | Pull back to wide shot: our system and its neighbours | Two options, one number each |
| 3 | The decision and its cost | ADR Decision + Consequences, Minto answer | Level 1 | Hold wide; highlight the chosen path | "We will..." plus who owns it |
| 4 | The shape: boxes and arrows | "What could be" | Level 2 Containers | Dolly in to the container diagram, boxes appear one at a time | 4-6 boxes max |
| 5 | Follow one record end to end | Concrete, story | Level 2 to 3 | Camera rides a dot along the arrows; push in on one box if it matters | Same record as step 1 if possible |
| 6 | What went wrong in testing/prod, and the fix | ABT "but", credibility | Level 3 Component (only the part that broke) | Rack focus to one box, expand it into components | Honest failure beats polish |
| 7 | Proof it works now | Credible | back to Level 2 | Pull back out; show the metric/check running | Before/after number |
| 8 | Ask and next step | Duarte call to action | Level 1 | Final wide shot with "what could be" state | What we need from the viewer |

Zoom rules: go down one level at a time and always return before the ask; Level 4 (code) never appears in narrated lessons, link to the repo instead; keep the same positions and colours for each box at every zoom so the viewer keeps orientation; one camera move per step.

Optional appendix pages (not narrated): a one-page ADR per decision (Title, Context, Decision, Status, Consequences), linked from step 3.

## 4. What good engineering blogs do (observed)

- Cloudflare outage post: front-loads impact and apology, then a UTC timeline, then root cause, then fix; explains the design reasoning before showing how it failed; admits fault; defines jargon inline. Borrow: impact first, timestamps as animation beats.
- Stripe online migrations: opens with the constraint (cannot go down), escalates with scale, uptime and accuracy pressures, uses a thought experiment with a number, tells backstory of the data model, restates the four phases as a roadmap, closes with lessons. Borrow: constraint-first opening, roadmap recap before the walk-through.
- Netflix, Uber: pages not opened; no claims made.

## 5. Sample (a): concept lesson, "CDC with Debezium into a lakehouse"

Word counts in brackets.

1. Sara changes her delivery address at nine in the morning. By noon the warehouse report still shows the old one, because the report reads a copy of the database that is refreshed once every night. [35]
2. So the obvious fix is to copy the whole orders table more often. But the table has two hundred million rows, a full copy takes three hours, and every copy hammers the production database while customers are ordering. [35]
3. Look at what the database already keeps: a log. Every insert, update and delete is written there first, in order, so the database can recover after a crash. Sara's address change is one line in that log. [35]
4. So Debezium reads that log instead of the table. For each change it emits an event with the row before, the row after, and the operation. It never queries the orders table, so production barely notices. [34]
5. The events go into Kafka, one topic per table, ordered by key. A writer job reads the topic and applies each event to an Iceberg table in the lakehouse, so Sara's new address lands there within seconds. [36]
6. But nothing is free. Events can arrive twice, and a delete is just another event. If the writer only appends, the report shows two Saras. It has to merge on the primary key, and keep the newest version. [39]
7. What we always do: start with one snapshot of the table, then stream the log from that point. Merge by primary key, and check row counts against the source daily. If they differ, we find out before the report does. [40]

Spine check: cold open (1), but (2), clue (3), mechanism (4), payoff (5), catch (6), habit (7). Technical claims (log-based capture, before/after row, events to Kafka topics) are general CDC knowledge; I could not open the Debezium docs page to confirm wording, so verify against it before publishing.

## 6. Sample (b): project explainer, "Orders CDC platform" (illustrative company; all numbers are placeholders to replace)

1. [wide shot of a report] Every morning at eight the finance team opens a report that is eleven hours old. Last month it showed an order as open after the customer had cancelled it, and a manager chased that customer for nothing. [37]
2. [pull back to system context] So we looked at two options. Copy the orders table every hour, or read the database log. The hourly copy loads production for twenty minutes each time, and the sales team already complained about slow checkout at peak. [38]
3. [hold wide, highlight log path] We decided to read the log with Debezium. Production sees one extra reader and no new queries. The cost is that we now run Kafka and a writer job, and someone has to own them. That owner is us. [39]
4. [dolly into containers] Four boxes. Postgres holds orders. Debezium reads its log. Kafka carries the events. A writer job lands them in Iceberg tables on S3, where the finance report and the data science notebooks both read. [34]
5. [camera rides a dot] Follow one record. A customer cancels order four one seven at nine ten. Postgres writes it to the log, Debezium turns it into an event, and by nine eleven the Iceberg row says cancelled. [34]
6. [rack focus into the writer] But the first week showed a problem. When the writer restarted, it replayed forty minutes of events and the report counted some orders twice. So the writer now merges on the order id instead of appending. [36]
7. [pull back, metric ticking] Now the report is under one minute old. We check it daily: row counts in the table match Postgres, and the check pages us when they drift by more than one in ten thousand. [33]
8. [final wide shot] What we need from you: finance, tell us which reports should move to this table first. If you see a number that looks wrong, send us the order id and we can trace it to the exact log line. [40]

## 7. Recommendations for the owner

1. Keep one engine, two templates: reuse the same step schema (text, camera, highlight) and add a `zoom: system|container|component` field to project steps.
2. Write the project script as a 6-pager first (prose), then cut to 8 steps; the cuts reveal the curse of knowledge.
3. Always include the cost of the decision (ADR consequences) and one real failure; both raise credibility with stakeholders.
4. Pair each narrated explainer with a one-page ADR for people who want detail.
5. Test every project script on one person outside the team before recording.

## 8. Sources (pages I opened)

| Title | URL | Type | Trust 1-5 | Why |
|---|---|---|---|---|
| DE Academy narration style guide (local) | docs/narration-style.md | internal | 5 | Defines the house rules the templates must obey |
| Made to Stick (Wikipedia) | https://en.wikipedia.org/wiki/Made_to_Stick | encyclopedia | 3 | SUCCESs list; no tapping detail |
| Curse of knowledge (Wikipedia) | https://en.wikipedia.org/wiki/Curse_of_knowledge | encyclopedia | 3 | Definition and Newton tapping experiment |
| Nancy Duarte (Wikipedia) | https://en.wikipedia.org/wiki/Nancy_Duarte | encyclopedia | 2 | Only confirms the "what is / what could be" idea, secondhand |
| Barbara Minto (Wikipedia) | https://en.wikipedia.org/wiki/Barbara_Minto | encyclopedia | 3 | Pyramid Principle and MECE; SCQA not covered |
| Three-act structure (Wikipedia) | https://en.wikipedia.org/wiki/Three-act_structure | encyclopedia | 3 | Setup/confrontation/resolution; cold open not covered |
| Documenting Architecture Decisions (Cognitect, M. Nygard) | https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions | primary blog | 5 | Original ADR format |
| C4 model, Abstractions | https://c4model.com/abstractions | primary docs | 5 | The four levels as defined by the author's site |
| Cloudflare outage post | https://blog.cloudflare.com/cloudflare-outage/ | engineering blog | 4 | Incident-story structure example |
| Stripe, Online migrations at scale | https://stripe.com/blog/online-migrations | engineering blog | 4 | Constraint-first project story and four-phase pattern |

Not opened (fetch failed, so not cited): randalolson.com ABT page, nancyduarte.com Resonate page, Wikipedia Pyramid principle, aboutamazon.com culture page, Netflix DBLog post, Debezium tutorial (redirect only).
