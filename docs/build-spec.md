# Build spec: narration v4, cue marks, knobs, sources

This turns the committee decisions (D2, D3, D6, D8 and the source vote) into files. Read `docs/narration-style.md` first. It still holds, and this spec tightens it.

## 0. Lesson flow v5 (supersedes the beat list in section 1 where they differ)

The lesson is also the storyboard the author records over, so the screen alone has to make sense. Research behind it:
- **Problem first.** Merrill's First Principles of Instruction start from a real task.
- **Name the parts before the process.** Mayer's pre-training principle.
- **Only what the claim needs, highlighted when it is said.** Mayer's coherence, signaling and temporal contiguity principles.
- **One idea per step.** Mayer's segmenting principle.
- **Concrete example first, general rule after.** Concreteness fading (Fyfe and Nathan).
- **Compare two options on the same job.** Contrasting cases (Schwartz and Bransford, *A time for telling*): learners take in an explanation better once they have seen the difference for themselves.

### The step order
1. **The job.** A real team, a real question, a number that hurts. Who is waiting, and on what?
2. **The parts.** Name what is on screen before anything moves.
3. **The contrast.** Run both options, or the naive way and the right way, on the same job, side by side.
4. **Mechanism, one idea per step.** Start from the concrete data on screen. End each step with the general rule in one clause.
5. **The flip side.** The job where the other option wins. Every comparison lesson shows both directions.
6. **When to use which.** Business use cases and named systems, plus how real teams combine both.
7. **The habit.** What we do on Monday morning. This is also the 30-second interview answer.

### Visual rules (a reviewer checks these per step)
- **No orphan numbers.** Every number or value the narration says is visible on screen during that step, as data in a table, a metric or a label. A number that appears only in a `note` doesn't count.
- **Show the structure, don't caption it.** If the narration says "blocks", "files", "pages" or "partitions", they are drawn as table rows, nodes or zones, not described in a note.
- **The data agrees with itself.** A statistic (a min, a max, a count) is computed from the data shown, or the table states that it summarises more rows than are drawn ("1 million orders").
- **The question on screen matches the question spoken.** If the query changes, change the query node's label in the same step.
- **Step titles state the takeaway** ("Column store opens two files"), so a viewer without sound can follow.

### Every lesson must answer these, in steps or in the Deep tab
- Why does this exist? What broke without it?
- When do we use it, and when do we use the alternative? Give a business use case for each.
- Which real systems do this?
- What does it cost?
- How would you say it in an interview, in three sentences?

## 1. Narration v4 (the English `en:` lines in `js/lessons/story-<module>.js`)

Steps and visuals are fixed: one line per step, in the same order and with the same count. Change only the `en:` strings. Never touch `ar:`.

### The seven beats, spread across a lesson's steps (D6)
1. **Cold open:** a person in a situation, with a number. The stake comes in the first two sentences: what breaks, costs or embarrasses someone.
2. **But:** the obvious approach, and why it fails. Stage the wrong intuition the listener actually holds, then break it.
3. **Clue:** the observation that points to the fix.
4. **Mechanism:** how it works, pointing at what lights up on screen.
5. **Payoff:** the same opening situation, now solved, with the number.
6. **Catch:** the cost, the trade-off, or when not to use it.
7. **Habit:** the last step. One or two sentences on what we actually do, said as a habit. Never a recap list, and never "X: a, b, c, d".

A lesson usually has 8 or 9 steps, so some beats take two steps. The opening and closing beats are required.

### Hard rules (the lint checks these)
- **No step starts with "So".** Across the whole module, at most two steps start with "Now", "Here" or "This".
- **At most 40 words per step**, with a target of 25 to 38. Split the idea or cut it. Never move it to the next step if that step is about something else.
- **The last step is not a summary.** It doesn't list the step titles back, doesn't use colons followed by lists, and has no slogan closer ("That's X." / "That's the whole trick." / "Simple as that.").
- **No sentence-ending slogans** like "That's isolation." or "That's the lakehouse."; state the consequence instead. Use one of these per module at most.
- **Every banned word and pattern in narration-style.md stays banned.** No em dashes, parentheses, digits or symbols, and numbers are spoken words.
- **Keep every fact true.** You may simplify, but don't change what is claimed. Check each line against the lesson's `deep`/`rules` and against the module file. If you find a fact you believe is wrong, don't silently change it. List it in your final report with the source.
- Read the research for craft: `docs/research/S1-explainer-channels.md`, `S3-humanizing-scripts.md` and `S5-story-structures.md`.

## 2. Cue marks (D3)

Inside an `en:` line, write `{n}` right before the word at which action `n` of that step's `do` array should fire. `n` is the 0-based index into the step's `do` array in the module file (`foundations.js`, `modeling.js`, and so on), not in the story file.

- Several actions on one word: `{2,3}`.
- Actions without a cue fire when the step starts, as they do today. Leave `show`, `focus` and `state` setup actions uncued unless the sentence clearly reveals them.
- Cue the moments the sentence points at: a `flow` ("sends"), a `metric` change ("drops to three hundred"), a `note`, or a `rows` update ("a new row appears").
- Aim for one to three cues per step. Don't cue every action.
- Put the mark immediately before a word, with a space before it and none after: `Sara {0}sends Omar two hundred riyals`.
- The app strips the marks before display and speech, so the audio never hears them.

## 2b. Board lessons: `view: 'board'` and `js/lessons/board-<module>.js`

Every lesson uses them. The whole lesson is one black board and one recording. Nothing appears out of nowhere: the same things move from place to place, and the camera shows where to look. Such a lesson has no `nodes`, `edges`, `tables`, `metrics` or `do`; a step is only `{ title, short }` and its narration.

```js
DE_BOARDS({
  'indexes': {
    marks: [[0, 0], [1, 0], [2, 0], [2, 3]],              // where each step starts: line and mark in the recording
    notes: [[0, 'Why a scan is slow', ['One paragraph', 'Another one']]],   // for engineers, from that step on
    draw({ P, q, w, TEAL }) {
      return {
        poster: q(3, 4) + 1,                              // the moment shown before Play
        build(s) {
          s.add('ix', { x: P(0, 40), y: 0, w: 200, s: 'index', col: TEAL });   // P(computer, phone held upright)
          s.show('ix', q(2, 1));                          // when mark 1 of line 2 is spoken
          s.move('ix', w(2, 'book'), 1, { x: 400 });      // when the word "book" is spoken
        }
      };
    }
  }
});
```

- The words of a storyboard (`add`, `show`, `hide`, `move`, `hot`, `flip`, `copy`, `link`, `table`, `cases`, `fit`, `head`) are defined in `Story` in `js/board.js`. Shorter words for the usual things are there too: `icon`, `box`, `label`, `frame` and `glow`.
- A lesson can be laid out as scenes, one for each step: `spot(scene, x, y, phoneX, phoneY)` and `to(...)` give a place inside a scene, and `titles(s, [...])` writes one heading for each line.
- New boards use `DEKit.lesson` from `js/lessons/board-kit.js`: a list of scenes, one for each line, each with its items, its links and what happens then. An item is `[id, what, [x, y], [phoneX, phoneY], words, colour, when, options]`, where `what` is an icon name, `box`, `label`, `frame`, `table` or `bar`, and `when` is a word of the line (`'tape'`, the second one is `'tape#2'`). The head of the file explains it, and `board-history.js` is a good example.
- No words over the edge of a box or on a line. `check.py` paints every lesson, wide and tall, and reports it.
- A lesson that is not recorded yet has `"est": 1` in `audio/boards.js`: its times are estimated from the length of the words, it plays with captions, and no recording is fetched. The real recording replaces the entry.
- Every caption has an Arabic one in `audio/captions-ar.js` (rules in `docs/narration-style.md`).
- Word times live in `audio/boards.js` and belong to the recording. The transcript has to say exactly what the recording says, so changing a line means recording the lesson again.
- Steps are cut at the scenes of the recording: at most 50 words, and a scene may start with "So".
- "Try it" options have `play: [[line, mark], [line, mark]]`, the moment of the lesson that shows this choice. Leave out the second mark to play to the end.
- Notes for engineers may start later than the first step; the panel stays hidden until then.
- `tools/validate.js` runs `DEBoard.audit`: both shapes are built, every mark and word exists, and no text is too long for its box.

## 3. Knob, one per lesson (D8), and sources: `js/lessons/extras-<module>.js`

```js
/* Module NN knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'kafka': {
    knob: {
      label: { en: 'Consumers in the group' },
      from: 2,            // first step (0-based) where the knob shows; omit for every step
      start: 1,           // index of the option selected when the knob appears
      options: [
        { label: { en: '2' }, caption: { en: 'Two consumers share six partitions, three each.' }, do: [ /* actions */ ] },
        { label: { en: '6' }, caption: { en: 'One partition each: full parallelism.' }, do: [ ... ] },
        { label: { en: '8' }, caption: { en: 'Two consumers sit idle: a group never uses more consumers than partitions.' }, do: [ ... ] }
      ]
    },
    sources: [
      { title: 'Apache Kafka docs 4.4: Design', url: 'https://kafka.apache.org/44/design/design/', kind: 'docs' },
      { title: 'Kreps, Narkhede, Rao: Kafka, a distributed messaging system for log processing (NetDB 2011)', kind: 'paper' }
    ]
  }
});
```

### Knob rules
- **Pick the one variable that teaches the lesson**, the thing an interviewer would change: partitions, isolation level, SCD type, batch size, cluster size, watermark delay, retry count, and so on. Give it three or four options.
- **Option actions** use the same vocabulary as `do`: `metric`, `state`, `rows`, `note`, `flow`, `show`, `hide`, `label`, `edgeLabel` and `focus`. Every id must exist in that lesson: its nodes, edges, tables and metrics. The app replays the current step without animation, then applies the option's actions live, so a `flow` animates.
- **Each option sets every metric and row it touches**, so moving between options never leaves stale values.
- **Captions are one plain sentence of 20 words or fewer**, stating what changed and why, with digits allowed.
- **Numbers must be honest.** Derive them from the lesson's own story, or label them as illustrative ("about").

### Sources rules
- Use only sources listed in `docs/research/S6-content-sources.md`, or in `docs/research/ballot.md` and endorsed in `docs/research/votes/`. Primary sources come first: official docs pinned to a version, canonical books and papers.
- Give two to four sources per lesson. Include a `url` only if it appears in those files. Never invent a URL.
- Use `kind`: `docs`, `book`, `paper` or `spec`.

## 4. Pipeline after editing narration

1. Open `http://localhost:8765/tools/lint-narration.html` and confirm it says PASS.
2. Run `powershell -ExecutionPolicy Bypass -File tools\voice\gen-voice.ps1` to regenerate only the clips whose text changed.
3. Run `powershell -ExecutionPolicy Bypass -File tools\voice\align-words.ps1 -CuedOnly` to get word timings for cued steps. It writes `audio/words.js` and runs faster-whisper on the CPU, offline.
4. If a step has no alignment yet, its cues fall back to the word's share of the clip length. In captions mode they follow the reading pace.

## 5. Your report
When done, reply with:
- the lessons covered;
- word-count stats before and after;
- any fact you think is wrong but left unchanged, with its source;
- any cue or knob you were unsure about.
