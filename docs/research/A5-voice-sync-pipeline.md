# A5 - Voice/animation sync and script-to-animation pipeline

Scope: word-level sync of narration to diagram animation for DE Academy (static vanilla JS, one WAV per step, `audio/manifest.js` keyed by text hash, Chatterbox EN, recorded Arabic later). Research date 2026-11-24. Claims marked (unverified) came from a search snippet or my own knowledge, not from a page I opened.

Site facts used (README.md, js/app.js): steps carry `say` text per language; `audioFor()` returns `audio/<lang>/<lesson>/<i>.wav` only if the manifest hash equals `hashText(say)`; `P.audio` is a plain `Audio` object with `ontimeupdate`/`onended`; modes are idle/voice/captions; auto-advance happens on `onended`. There is no sub-step timing today.

## 1. Ranked findings

### 1.1 Word timing: how to get it (ranked for this site)

1. **Forced alignment of the already-known script against the finished WAV (WhisperX or ctc-forced-aligner).** Because we own the script text, we do not need ASR; we need alignment. WhisperX does wav2vec2 phoneme alignment, BSD-2-Clause, GPU under ~8 GB for large-v2 (alignment itself is lighter), but it lists a real gotcha: words with characters missing from the alignment dictionary (e.g. numbers) get no timing. So normalize digits/symbols to words before TTS and align the normalized text. ctc-forced-aligner is BSD-2 code (default model CC-BY-NC, swap it if the site ever goes commercial), outputs word JSON, and advertises English, Arabic and 1100+ more languages, which matters for the Arabic voice recordings. Recommendation: **ctc-forced-aligner as the single aligner for EN and AR** (one tool, one JSON shape), WhisperX as the fallback/cross-check for EN.
2. **TTS-native timestamps** are the most accurate but only exist in some engines. ElevenLabs returns per-character start/end arrays (`alignment` and `normalized_alignment`), but it is a paid cloud API and does not fit the local/MIT stack. Kokoro's README shows `(graphemes, phonemes, audio)` chunks and does not document word timestamps (I did not find them on the page). Chatterbox exposes none. So for local engines, align after synthesis.
3. **Whisper-based alignment for recorded voice** is exactly how manim-voiceover handles recordings ("This works thanks to OpenAI Whisper"), which validates the approach for the owner's Arabic recordings.
4. **aeneas (DTW on MFCC)**: AGPL-3.0, last release 1.7.3 in 2017, and its own README says it is not designed for word-level alignment. Skip. **Montreal Forced Aligner**: the page I opened gave no license/language/Arabic info, so I cannot rank it; it needs a pronunciation dictionary and is heavier to set up. Reserve as a later option if CTC drifts.

### 1.2 Cue / bookmark markup

- manim-voiceover is the best prior art: bookmarks inside the narration text, then `wait_until_bookmark(mark)` / `tracker.time_until_bookmark(mark, buff, limit)` to place an animation at a word. The docs I opened describe the API but not the markup syntax in detail; the idea (inline mark in text, resolved to a time after synthesis) is what to copy.
- SSML `<mark name="..."/>` is the standards version: a named marker inside the speech content, unique per document. Our engines (Chatterbox, Kokoro) do not accept SSML, so we must strip our own marks before synthesis and resolve them via alignment instead. The effect is the same, and it works for recorded Arabic too (SSML cannot).
- Recommendation: a tiny inline syntax, e.g. `{rows}` before the word it should fire on, plus optional range form for karaoke emphasis. Marks attach to the **next aligned word's start time** (with a small negative lead, 60-120 ms, so the visual lands as the word is heard).

### 1.3 Karaoke captions / highlighting

- The **CSS Custom Highlight API** highlights text ranges with `::highlight()` and no DOM changes; Baseline 2025, so it works in current browsers (feature-detect, fall back to wrapping words in `<span>`). It keeps the existing subtitle DOM and RTL Arabic text intact, and avoids re-rendering spans every 50 ms. MDN warns highlights carry no semantics, so keep the full transcript text as is for assistive tech (the site already has a transcript `<details>`).
- Drive highlight from `requestAnimationFrame` reading `audio.currentTime` against the word array (binary search / moving index). `timeupdate` fires only ~4 times a second, which is too coarse for words. Account for `playbackRate` (site has a speed setting): times are in media time, so no extra math is needed if you read `currentTime`.

### 1.4 Audio ducking, music bed, sound design

- Ducking is simple with Web Audio: a `GainNode` on the bed, `gain.setTargetAtTime(0.2, now, 0.05)` to duck and a longer constant (~0.3 s) to restore; MDN advises `cancelScheduledValues` before rescheduling and a time constant of about one third of the transition. This avoids clicks that direct `.volume` writes cause.
- Suggested mix (my own judgement, not sourced): bed at roughly -28 to -24 dB under voice, ducked a further 6-10 dB while speaking; UI sounds (soft tick on node highlight, whoosh on packet launch, low thud on state change) at -18 to -24 dB, under 150 ms, never on every cue, and obey the OS reduce-motion/mute and a site "Sounds" toggle. Keep the bed optional and off by default for a teaching site; speech intelligibility beats atmosphere.
- Audio watermarking note: Chatterbox embeds an imperceptible PerTh watermark in every file (README). Fine for internal use, worth knowing.

### 1.5 Open TTS for natural English narration (late 2026), RTX 4070 SUPER 12 GB

Only facts from pages I opened are stated; blanks are honest gaps.

| Model | License (as read) | Fit on 12 GB | Notes |
|---|---|---|---|
| **Chatterbox** (Resemble) | MIT | Yes (350M Turbo, 500M multilingual V3; no official VRAM) | README now says **retired as of August 2026, no longer maintained**. Still MIT and already producing the site's voice; cloning, exaggeration control; Turbo/Nano support `[laugh]` style tags. Frozen, not dead: keep it, but plan an exit. |
| **Kokoro 82M** | Apache-2.0 | Trivial (<2 GB or CPU) | 54 preset voices, no cloning, no emotion control; consistent and fast; good for fast previews and drafts. Word timestamps not documented in the README. |
| **IndexTTS2 / 2.5** | Bilibili Model Use License (commercial use needs contact) | Probably (no VRAM figure on page) | Emotion vector/ref audio control, duration factor 0.5-2x in 2.5, 2.5 lists Arabic among languages. Most interesting for controllable pacing and for Arabic; license is the blocker for company-wide hosting. |
| **Orpheus 3B** | Apache-2.0 (per repo page) | Likely tight-but-OK in fp16 (no figure on page) | Emotive tags (`<laugh>`, `<sigh>`...), ~200 ms streaming; English-focused; the 3B is the proven release. |
| **Dia 1.6B** | Apache-2.0 | Yes, ~4.4 GB bf16 | English only, dialogue-oriented `[S1]/[S2]` tags, nonverbal tags can cause artifacts; random voice without a prompt, so poor for a single consistent narrator. |
| **Sesame CSM-1B** | Apache-2.0 | Likely | Speaker identity random without context audio; mainly English; conversational rather than lecture style. |
| **F5-TTS** | Code MIT, **weights CC-BY-NC** | Likely | Non-commercial weights; avoid for a site that may be hosted for a company. |
| **Higgs Audio v3 (4B)** | **Research/non-commercial** weights | A third-party guide guesses 12-16 GB: risky | Strong quality claims, 100+ languages, but license blocks company hosting. |
| **VibeVoice** (MS) | MIT | n/a | **TTS code removed from the repo**; weights still linked. Long-form (90 min) but not a reliable dependency. |

Ranking for DE Academy: (1) **keep Chatterbox** for current EN (MIT, already tuned, cloned "Explainer" voice); (2) **Kokoro** as cheap fallback/preview voice; (3) evaluate **Orpheus** and **IndexTTS2** in a blind A/B on 5 existing steps once license is checked for IndexTTS2. I could not open authoritative benchmarks (the Elo figures in the pinggy guide are a secondary source), so treat quality ordering as unproven until the owner listens. Quality is rarely the deciding factor; license and voice consistency are.

### 1.6 Script -> animation AI pipelines

- **Manimator**: LLM writes a structured scene description, a second LLM writes Manim code (two stages, an intermediate representation). **TheoremExplainAgent**: planner agent plus coding agent, long-form videos; abstract reports most videos have layout issues; its repo uses Kokoro for TTS (search snippet, repo not opened). Lesson: LLMs emit layout bugs when they write rendering code directly.
- For this site, the renderer already exists (lesson JS data: nodes, packets, step actions). So the LLM should output **scene spec data**, not code, validated against a schema and by the existing `tools/audit.js` layout checks. That removes the main failure mode (free-form code) the papers describe. Keep a human review of the generated narration, per `docs/narration-style.md`.

## 2. Proposed pipeline

```
lesson script (say with {cue} marks)
  -> tools/cue-parse   : strip marks, record char offsets, normalize numbers/symbols
  -> TTS (Chatterbox EN; recorded WAV for AR)         [existing gen-voice.ps1]
  -> tools/align       : ctc-forced-aligner (words + start/end), cross-check WhisperX
  -> tools/build-timeline : map each cue to its word's start time, write timeline JSON
  -> audio/manifest.js gains "t" pointer; runtime reads <i>.timeline.json
  -> runtime: rAF loop on audio.currentTime fires cues -> scene.fire(cueId); karaoke highlight
```

Rules that keep the current system intact:
- **Hash** stays computed from the *clean* text (marks stripped), so adding or moving a cue does not force re-synthesis; only the timeline rebuilds. Alignment runs per changed hash.
- **No audio, no problem**: if the timeline file is missing (or silent mode / captions mode), cues fall back to a proportional estimate (cue char offset / total chars x step duration) so the animation still plays, and the existing per-step behaviour is the floor.
- **Cue semantics**: a cue ids an *existing* animation action in the step (`highlight node`, `launch packet`, `show note`); the step's own entry animation still runs at step start. Cues are idempotent so seek/rewind (clickable timeline, speed changes) can replay `all cues with t <= currentTime` instantly.

### Data format example

Script (source, in lesson file):

```js
{ title: 'Row vs column', say: 'A row store keeps {r}each record together, so {w}a write touches one place. A column store keeps {c}each field together, which makes {s}a scan of one column cheap.' }
```

Generated `audio/en/row-vs-column/2.timeline.json`:

```json
{
  "v": 1,
  "lesson": "row-vs-column", "step": 2, "lang": "en",
  "textHash": "9f3a1c",
  "duration": 11.84,
  "aligner": "ctc-forced-aligner",
  "words": [
    { "i": 0,  "w": "A",      "s": 0.12, "e": 0.20 },
    { "i": 1,  "w": "row",    "s": 0.20, "e": 0.46 },
    { "i": 4,  "w": "each",   "s": 1.02, "e": 1.31 },
    { "i": 5,  "w": "record", "s": 1.31, "e": 1.80 }
  ],
  "cues": [
    { "id": "r", "word": 4,  "t": 1.02, "lead": 0.08 },
    { "id": "w", "word": 11, "t": 3.40, "lead": 0.08 },
    { "id": "c", "word": 17, "t": 5.90, "lead": 0.08 },
    { "id": "s", "word": 25, "t": 8.71, "lead": 0.08 }
  ],
  "flags": []
}
```

`flags` records alignment doubts (word with no timing, score under threshold, cue pushed to nearest word) so a build step can fail loudly. Optional later fields: `duck` regions and `sfx` events.

Runtime sketch (in a new module, not touching existing step logic until adopted): load timeline with the audio; `rAF` loop advances a cue index while `audio.currentTime >= cue.t - cue.lead`; call `scene.fire(id)`; update karaoke highlight range via `CSS.highlights` for the word whose `s <= currentTime < e`; on seek, reset index with a binary search and re-apply cue states up to now.

### Rollout (smallest steps first)
1. Build the aligner script against 3 existing English steps; eyeball word times in a throwaway debug page.
2. Add cue syntax to one pilot lesson (`pilot-row-vs-column.js`) and wire two or three cues.
3. Karaoke highlight in the subtitle line behind a "Highlight words" toggle.
4. Optional music bed and UI sounds behind a Sounds toggle, with ducking.
5. Run the same aligner on the owner's Arabic recordings; verify Arabic alignment quality by ear before relying on it (Arabic diacritics/RTL tokenization is the likely weak spot; unverified).
6. Later: LLM drafts "script + cues + scene spec" JSON from an outline; schema-validate, run `tools/audit.js`, human-review.

## 3. Sources (only pages I opened)

| Title | URL | Type | Trust | Why |
|---|---|---|---|---|
| WhisperX (m-bain) | https://github.com/m-bain/whisperX | Repo README | 4 | Forced alignment approach, BSD-2, VRAM, number/dictionary caveat |
| ctc-forced-aligner | https://github.com/MahmoudAshraf97/ctc-forced-aligner | Repo README | 4 | Word JSON, Arabic/1100+ languages, model license CC-BY-NC caveat |
| aeneas | https://github.com/readbeyond/aeneas | Repo README | 4 | AGPL, 2017 release, not word-level designed |
| Montreal Forced Aligner docs | https://montreal-forced-aligner.readthedocs.io/en/latest/ | Docs | 3 | Opened; gave no license/language details, so only a cautious mention |
| ElevenLabs TTS with timestamps | https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps | Vendor API docs | 4 | Character-level alignment fields |
| manim-voiceover repo | https://github.com/ManimCommunity/manim-voiceover | Repo README | 4 | Per-word triggers via Whisper, MIT |
| manim-voiceover quickstart | https://voiceover.manim.community/en/latest/quickstart.html | Docs | 3 | Confirms bookmark concept only; thin |
| manim-voiceover API | https://voiceover.manim.community/en/latest/api.html | Docs | 4 | `wait_until_bookmark`, `time_until_bookmark` signatures |
| W3C SSML 1.1 | https://www.w3.org/TR/speech-synthesis11/#edef_mark | Standard | 5 | `<mark name>` element (read first 100k chars only) |
| MDN setTargetAtTime | https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime | Docs | 5 | Smooth gain ducking |
| MDN CSS Custom Highlight API | https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API | Docs | 5 | Karaoke highlight without DOM changes, support caveat |
| Chatterbox repo | https://github.com/resemble-ai/chatterbox | Repo README | 5 | MIT, retired Aug 2026, variants, watermark |
| Kokoro-82M model card | https://huggingface.co/hexgrad/Kokoro-82M | Model card | 4 | Apache weights, 82M, languages |
| Kokoro repo | https://github.com/hexgrad/kokoro | Repo README | 4 | API shape; no documented word timestamps |
| IndexTTS repo | https://github.com/index-tts/index-tts | Repo README | 4 | Bilibili license, emotion/duration control, Arabic in 2.5 |
| Orpheus-TTS | https://github.com/canopyai/Orpheus-TTS | Repo README | 4 | Apache-2.0, tags, latency |
| VibeVoice | https://github.com/microsoft/VibeVoice | Repo README | 5 | TTS code removed, MIT |
| F5-TTS | https://github.com/SWivid/F5-TTS | Repo README | 4 | Code MIT, weights CC-BY-NC |
| Higgs Audio | https://github.com/boson-ai/higgs-audio | Repo README | 4 | v3 research/non-commercial license |
| Dia | https://github.com/nari-labs/dia | Repo README | 4 | Apache-2.0, 4.4 GB VRAM, English only |
| Sesame CSM | https://github.com/SesameAILabs/csm | Repo README | 4 | Apache-2.0, random speaker without context |
| Best open-source self-hosted TTS 2026 (Pinggy) | https://pinggy.io/blog/best_open_source_self_hosted_text_to_speech_models/ | Blog guide | 2 | Secondary comparison; Elo numbers and VRAM guess unverified elsewhere |
| Manimator (arXiv) | https://arxiv.org/abs/2507.14306 | Paper abstract | 4 | Two-stage LLM scene description to code |
| TheoremExplainAgent (arXiv) | https://arxiv.org/abs/2502.19400 | Paper abstract | 4 | Planner+coder agents; layout issues reported |

Searched but not opened (not cited as evidence): the search listings for open-source TTS roundups and Code2Video/TheoremExplainAgent repos.
