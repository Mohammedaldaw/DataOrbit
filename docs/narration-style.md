# Narration style guide (v3, storytelling)

Built from the storytelling and anti-AI-writing skills we researched (all MIT):
[vox-explainer-skill](https://github.com/CK42BB/vox-explainer-skill), [content-skills](https://github.com/artemnovitckii/content-skills) (storytelling, anti-ai-writing, dumbify), [storytelling-skill](https://github.com/lazyfoxjumps/storytelling-skill), [storytelling-expert](https://github.com/ericgandrade/claude-superskills), and [humanizer](https://github.com/blader/humanizer).

## Who is talking

A senior data engineer standing next to you at the screen. Brief, warm, a bit dry. They point at things ("look at this card", "see the dots going from here to here") and they talk from habit: "what we always do when this happens is…". Talk to one friend, never to an audience.

## The lesson is one story

- **Step 1 opens inside a real situation** with a person, a number or a scene. Never announce the topic ("In this lesson…", "X is a…").
- **Every step either raises a problem or answers the last one.** Link steps with *but* / *so*, never *and then*.
- **The middle escalates:** each step leaves the listener slightly smarter, with a concrete number.
- **One step is the catch** ("But nothing is free…").
- **The last step is what we actually do**, said as a habit, short enough to remember.

## Every step (one beat)

- **25–40 words, 2–4 sentences.** One idea. If a second idea sneaks in, it belongs in the next step.
- **Point at what's on screen right now**: the card, the dots, the block that lights up. The words and the animation tell the same thing.
- **One real instance with its number** beats a category: "Sara's order, 74 riyals" beats "a transaction".
- **Practitioner voice:** "we", "in practice", "what we always do", "you'll see this every week". Real habits and real failure modes, never invented war stories with fake numbers.
- **Vary rhythm:** a longer sentence, then a short one. Read it aloud; if you stumble, the voice will too.
- **Plain words:** use not utilize, about not approximately. Keep the technical terms our audience shares (partition, index, join).

## Never

- "It's not X, it's Y" and its variants. Say the real thing with a number.
- Forced lists of three, "Furthermore / Additionally / Moreover", "It's important to note", "Let's dive in", "Here's the thing".
- Inflated words: crucial, pivotal, robust, seamless, powerful, leverage, unlock, delve, game-changer, landscape.
- "serves as / plays a role in / aims to": say is / does / uses.
- Metaphor by default. Use an analogy only if it is shorter and more exact than the plain version.
- Em dashes, parentheses, symbols, digits in narration (TTS reads them badly). Numbers as spoken words.
- Ending a step by repeating what it just said.


## Voices

The voice is English only (Arabic voices were removed on 2026-12-16). Captions can also be shown in Arabic, see the end of this page. Chatterbox, cloned from *The Explainer*.

## Arabic captions

`audio/captions-ar.js` has one Arabic line for every English caption, so the words, the picture and the voice stay together. The rules follow the [Arabic Timed Text Style Guide](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215517947-Arabic-Timed-Text-Style-Guide) from Netflix, with two additions for a technical course.

- **Simple Modern Standard Arabic.** No dialect. Say what the sentence means, not word for word.
- **Short.** At most two lines of 42 characters, and at most 20 characters a second. Cut a longer one with `|` where the sentence takes a breath.
- **The term stays in English.** Give the Arabic word first and the English one in brackets when a lesson introduces it, because the picture and the interview use the English one. Tool names and SQL keywords are never translated.
- **Numbers match the picture.** Words up to ten, then digits (1, 2, 3), and always digits when the same number is on the screen.
- **Lines break between ideas.** The board keeps brackets, tool names, and small words with the word after them on one line.
- After a change in English: fix the Arabic line, then run `python tools/ci/captions.py`.
