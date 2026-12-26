# How a lesson is built

One lesson is a story on one black board, told by one recording. This page is the format. How the words are written is in [narration-style.md](narration-style.md).

## 1. The order of a lesson

The picture has to make sense without the voice.

1. **The job.** A real team, a real question, a number that hurts. Who is waiting, and for what?
2. **The parts.** Name what is on the board before anything moves.
3. **The contrast.** Run both options, or the naive way and the right way, on the same job.
4. **How it works, one idea per step.** Start from the data on the board. End with the general rule in one clause.
5. **The other side.** The job where the other option wins.
6. **When to use which.** Business cases and named systems, and how real teams combine both.
7. **The habit.** What we do on Monday morning. This is also the 30-second interview answer.

Why this order: people learn better from a real problem, with the parts named first, one idea at a time, the example before the rule, and two options compared on the same job (Merrill; Mayer; Fyfe and Nathan; Schwartz and Bransford).

**Every lesson answers these**, in a step or in the deep dive: Why does it exist, and what broke without it? When do we use it, and when the alternative, with a business case for each? Which real systems do this? What does it cost? How would you say it in an interview, in three sentences?

**The picture:**
- Every number that is spoken is on the board at that moment.
- Draw the structure. If the voice says blocks, files or partitions, they are on the board, not described in a note.
- The data agrees with itself: a count or a total is worked out from the rows shown, or the table says it stands for more rows.
- The title of a step says what you take from it ("4 steps, not 50 million").

## 2. The files of a lesson

| File | What it holds |
|---|---|
| `js/lessons/<module>.js` | The lesson: id, module, steps (`{ title, short }`), deep dive, quiz, rules, the interview answer |
| `js/lessons/outline.js` | Its group on the Learn page, the question it answers, its tools |
| `js/lessons/story/<module>.js` | The words, one line per step: `DE_NARRATE({ '<id>': [{ en: '...' }, ...] })` |
| `js/lessons/board/<module>.js` | The picture: `DE_BOARDS({ '<id>': { marks, notes, draw } })` |
| `js/lessons/pictures/<id>.webp` | The still on the Learn page. Draw it with `python tools/ci/pictures.py --lessons <id>` |
| `js/lessons/extras/<module>.js` | The "Try it" control and the sources: `DE_EXTRAS` |
| `js/lessons/interview/<module>.js` | The 30-second answer, comparison tables, trick questions: `DE_INTERVIEW` |
| `audio/boards.js` | When every word is spoken. Written by `tools/voice/record.py`, not by hand |
| `audio/captions-ar.js` | One Arabic caption for every English one |
| `js/map/graph-data.js`, `js/map/graph-why.js` | Its ideas on the concept map, and the reason for every link |

## 3. The board

Nothing appears out of nowhere: the same things move from place to place, and the camera shows where to look.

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

- **New boards use `DEKit.lesson`** from `js/lessons/board/kit.js`: a list of scenes, one for each line, each with its items, its links and what happens then. An item is `[id, what, [x, y], [phoneX, phoneY], words, colour, when, options]`, where `what` is an icon name, `box`, `label`, `frame`, `table` or `bar`, and `when` is a word of the line (`'tape'`; the second one is `'tape#2'`). The head of the file explains it, and `js/lessons/board/history.js` is a good example.
- The words of a storyboard (`add`, `show`, `hide`, `move`, `hot`, `flip`, `copy`, `link`, `table`, `cases`, `fit`, `head`) are defined in `Story` in `js/app/board.js`. Shorter ones for the usual things are there too: `icon`, `box`, `label`, `frame` and `glow`.
- No words over the edge of a box or on a line. `check.py` paints every lesson, wide and tall, and reports it.
- At most 50 words in a step.
- Notes for engineers may start later than the first step; the panel stays hidden until then.

## 4. The "Try it" control and the sources

```js
DE_EXTRAS({
  'kafka': {
    knob: {
      label: { en: 'Try it' },
      from: 2,            // first step (0-based) where it shows; leave it out for every step
      options: [
        { label: { en: 'The same key' }, caption: { en: 'One order always goes to one part, so its events stay in order.' }, play: [[3, 0], [4, 0]] }
      ]
    },
    sources: [
      { title: 'Apache Kafka docs 4.4: Design', url: 'https://kafka.apache.org/44/design/design/', kind: 'docs' }
    ]
  }
});
```

- **Pick the one thing that teaches the lesson**, what an interviewer would change: partitions, isolation level, batch size. Three or four options.
- **`play`** is the moment of the lesson that shows this choice, `[line, mark]` to `[line, mark]`. Leave out the second one to play to the end.
- **A caption** is one plain sentence of 20 words or fewer: what changed, and why.
- **Two to four sources**, primary ones first: official docs pinned to a version, papers, recognised books. `kind` is `docs`, `book`, `paper` or `spec`. [research/S6-content-sources.md](research/S6-content-sources.md) lists good ones. Never invent a link.

## 5. From words to voice

The words, the picture and the recording belong together, so changing a line means recording the lesson again. Only the maintainer records.

1. Write the lesson, then `python tools/voice/record.py script <lesson>` and `plan <lesson>`. The lesson now plays with captions, on guessed times.
2. Write the Arabic captions (`python tools/ci/captions.py` says what is missing), and run `python tools/ci/check.py`.
3. When the maintainer says "generate": `say`, `build` and `install`. The real times replace the guessed ones.
4. Run `check.py` and `captions.py` again, and look at the lesson with the real voice.
