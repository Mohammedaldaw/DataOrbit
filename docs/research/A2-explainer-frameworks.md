# A2 - Programmatic explainer-video / code-driven animation frameworks

Researcher: A2. Date: 2026-11-24. Only pages actually opened are cited. Items marked (unverified) came from search snippets only or are inferred.

## 1. Ranked findings (actionable for DE Academy)

1. **Keep the browser as the runtime; do not move to Manim-to-MP4 as the primary format.** Manim CE and ManimGL are MIT but render to video files from a CLI (ManimGL opens a native window, not a web page). Only the `%%manim` Jupyter magic is browser-adjacent. Rendered MP4 loses the site's step-by-step captions, quizzes and pause/step control unless rebuilt around a video timeline.
2. **Best-fit "interactive + voice-synced" engines are Revideo and Motion Canvas (both MIT, TypeScript, generator-based scenes).**
   - Revideo (README says it borrows concepts from Remotion and Rive; its generator-style scenes resemble Motion Canvas, relation unverified) ships a React `<Player/>` for browser preview with dynamic inputs, `<Audio/>` components with frame-accurate sync, and headless `renderVideo()` for MP4. One project drives both live preview and final render.
   - Motion Canvas has a `player` package ("custom element for displaying animations in a browser") and an editor with an audio track (`audio` in project config, `audioOffset`). Its stated target is vector animation synced with voice-overs. Its docs did not describe embedding steps, so a spike is needed.
   - Caveat: both need a bundler (Vite/npm) - this conflicts with the site's "no build step". The fix is to build once and commit the output as static assets, not to change the site.
3. **manim-web (maloyan, MIT) is the only Manim-flavoured option that runs in the browser.** It is a TypeScript port on canvas/Three.js with KaTeX/Typst, a Python-to-TS converter, an audio-capable MP4/WebM export (WebCodecs), and a narration feature. The README itself says "manim-web is young", and Show HN commenters reported fuzzy text and a broken 3D lighting example (search snippet, unverified). Good for a prototype and for LLM prompts, since the API mirrors Manim's and models know that API. It is not safe as a sole dependency yet.
4. **Remotion is the strongest for LLM authoring and as a hybrid, but licensing matters for the company reuse.** `<Player>` embeds compositions in any React app and supports runtime props. Audio is a component with seek-on-drift sync (default 0.45 s threshold). The official docs give agent skills for Claude Code and others (`npx remotion skills add`) plus Studio-in-the-loop workflow. License: free only for individuals and companies of up to 3 people; otherwise $25/seat/month (Creators), $0.01/render with $100/month minimum (Automators), Enterprise from $500/month. DE Academy is the owner's site and the later company reuse likely triggers a paid license. It requires React, which also conflicts with vanilla JS.
5. **Voice sync pattern worth copying regardless of framework: per-word timing.** manim-voiceover (MIT) supports TTS (Azure, Coqui, gTTS, OpenAI, pyttsx3, ElevenLabs; the repo front page also lists Gemini), mic recording, and word-level triggers via Whisper alignment. DE Academy already has English TTS plus step captions; the transferable idea is to store a **word/bookmark timestamp map per caption** (from TTS word boundaries or Whisper) and drive animation steps from it, rather than fixed durations. That can be implemented in the existing vanilla/GSAP timeline without adopting Manim.
6. **LLM-generated Manim is feasible but needs a render-check-repair loop and visual critic.**
   - Code2Video (ICML 2026, MIT; Planner/Coder/Critic agents emitting Manim CE 0.19) reports about 40% improvement over direct generation and quality comparable to human tutorials (abstract). Its README says Claude Opus gave the best Manim code and a Gemini VLM is used as the critic; no cost, runtime or failure rates are published and TTS is not included.
   - TheoremExplainAgent: success rate varied hugely by model (o3-mini 93.8% vs Claude 3.5 Sonnet v1 2.1% without RAG; these are old models), retries lifted o3-mini from near 0-7% to about 90% at five attempts, and the commonest failure was hallucinated Manim APIs, then LaTeX errors. Layout scores (0.58-0.61) trailed human Manim (0.73): overlaps and misalignment.
   - ManiBench (2026, unrefereed arXiv) formalises "syntactic hallucination" and version-conflict errors (executability, version-conflict rate, alignment, coverage). The abstract has no results.
   - Takeaway: code that runs is not code that looks right. Any LLM-to-scene pipeline for this site should use a constrained DSL/JSON scene spec (nodes, edges, steps, caption text) interpreted by trusted renderer code, instead of letting the model write free-form animation code. This also sidesteps API drift. Old model numbers here are dated; current models are likely better but re-measure.
7. **Penrose, D2, Mermaid, rough.js, Lottie are component tools, not scene-explainer frameworks.**
   - Penrose (MIT): text notation to diagrams; page does not state browser or animation support. Suited to math diagrams, low priority for data-engineering flows.
   - D2: `steps`/`scenarios` boards inherit state and can export an animated SVG (docs example). Cheap way for an LLM to emit multi-step architecture diagrams, but it exports a baked animation with no per-step narration hooks (Mermaid was not opened; not assessed).
   - rough.js (MIT, <9 kB, Canvas/SVG): hand-drawn "sketchy" look. No animation of its own; could be layered under GSAP (stroke-dashoffset draw-on) for an Excalidraw-style skin option.
   - Lottie-web (MIT, svg/canvas/html renderers): authored in After Effects through Bodymovin; audio and video are not supported. Poor fit for LLM-generated, parameter-driven scenes; useful only for polished icon/micro-animations.
8. **Authoring speed (qualitative, not measured):** declarative JSON/D2-style spec fastest and most LLM-reliable; Manim/Motion Canvas scene code is minutes per scene for a human but needs the repair loop for an LLM; After Effects/Lottie is slowest. No source I opened gave per-scene time numbers.

## 2. Recommendation

**Hybrid, with the interactive browser as the primary product and rendered video as a derived artifact.**

- Primary (keep): browser-native animation (SVG/GSAP/Three.js) driven by a **declarative scene spec** (JSON) that an LLM fills, with per-caption word-timing from TTS so steps, captions, quizzes and favorites keep working. Invest in the spec and a small library of vetted "primitives" (data flow, queue, table transform, join, DAG, etc.).
- Spike (1-2 days each, outside the site): (a) Revideo or Motion Canvas `<Player>`/player element built once to static JS to see whether it gives better motion quality and voice scrubbing than hand-rolled GSAP; (b) manim-web for math-heavy topics (ML/statistics) with LaTeX.
- Rendered video (company reuse): export MP4 from the same scene source with Revideo (MIT, headless, Cloud Run style) or manim-web's WebCodecs export for sharing in decks/Slack. Choose Remotion only if the company accepts the paid license and React; its agent-skill tooling is the best documented.
- Avoid: Manim CE as the main path (video-only, hallucination-prone when LLM-generated). Use it only offline for a few hero math clips, and run an agentic loop (Code2Video style: plan, code, render, VLM critic) if used.
- Always put a render check plus screenshot/VLM critic in any LLM pipeline, because "runs" does not mean "looks right".

Open questions not settled by sources: Motion Canvas/Revideo exact embed size and whether output can be loaded with no bundler; Revideo maintenance cadence (the README gave no release policy); Mermaid animation; Penrose browser/animation; real cost per LLM-generated video.

## 3. Sources (all opened)

| Title | URL | Type | Trust | Why |
|---|---|---|---|---|
| ManimCommunity/manim README | https://github.com/ManimCommunity/manim | official docs | 5 | MIT, renders video via CLI, Jupyter magic |
| Manim CE LICENSE | https://github.com/ManimCommunity/manim/blob/main/LICENSE | official docs | 5 | Confirms MIT, commercial use allowed |
| 3b1b/manim (ManimGL) README | https://github.com/3b1b/manim | official docs | 5 | MIT, CLI/window only, differences from CE |
| manim-voiceover repo | https://github.com/ManimCommunity/manim-voiceover | official docs | 4 | TTS services, MIT, Whisper word timing |
| manim-voiceover docs | https://voiceover.manim.community/en/latest/ | official docs | 4 | Speech services list, per-word timing, mic recorder |
| manim-web repo | https://github.com/maloyan/manim-web | official docs (community port) | 3 | Browser Manim port: MIT, export with audio, self-reported coverage, "young" |
| manim-web search results (Show HN, converter) | search result summary (HN item 47155375 etc.; not opened directly) | blog/practitioner | 2 | Community feedback, only from snippets |
| Motion Canvas repo | https://github.com/motion-canvas/motion-canvas | official docs | 5 | MIT, generator API, player package |
| Motion Canvas docs intro | https://motioncanvas.io/docs/ | official docs | 5 | Authoring model, voice-over target |
| Motion Canvas media/audio | https://motioncanvas.io/docs/media | official docs | 5 | Audio track via project config, audioOffset |
| Motion Canvas presentation mode | https://motioncanvas.io/docs/presentation | official docs | 4 | Slide-style presentation in editor; no embed info |
| Revideo repo | https://github.com/redotvideo/revideo | official docs | 4 | MIT, React Player, Audio, headless render |
| Remotion license page | https://www.remotion.dev/docs/license | official docs | 5 | Points to pricing |
| Remotion pricing page | https://www.remotion.dev/docs/license/pricing.md | official docs | 5 | Free up to 3 people; paid tiers |
| Remotion Player | https://www.remotion.dev/docs/player | official docs | 5 | Embed in any React app, runtime props |
| Remotion audio | https://www.remotion.dev/docs/audio | official docs | 5 | Seek/sync threshold, volume |
| Remotion coding agents | https://www.remotion.dev/docs/ai/coding-agents | official docs | 5 | Agent skills, workflow, no TTS guidance |
| Code2Video (arXiv abstract) | https://arxiv.org/abs/2510.01174 | peer-reviewed (ICML 2026 per search) | 4 | 40% gain, TeachQuiz; no variance data |
| showlab/Code2Video repo | https://github.com/showlab/Code2Video | official docs | 4 | Pipeline, models, no cost/failure rates |
| TheoremExplainAgent | https://arxiv.org/html/2502.19400v2 | peer-reviewed/preprint | 4 | Per-model success rates, error taxonomy, layout scores (older models) |
| ManiBench | https://arxiv.org/abs/2603.13251 | preprint | 3 | Hallucination/version-conflict benchmark; abstract only, no results |
| Penrose homepage | https://penrose.cs.cmu.edu/ | official docs | 4 | MIT, notation to diagrams; limited detail |
| rough.js repo | https://github.com/rough-stuff/rough | official docs | 5 | MIT, <9 kB, sketchy style, no animation |
| lottie-web repo | https://github.com/airbnb/lottie-web | official docs | 5 | MIT, renderers, AE/Bodymovin pipeline, no audio |
| D2 composition docs | https://d2lang.com/tour/composition/ | official docs | 4 | Steps/scenarios exported as animated SVG |
| Web search results: Code2Video / LLM Manim benchmarks / Remotion with Claude Code | search result summaries only | n/a | 2 | Used for leads; claims cited above were re-checked in the opened pages except the Show HN reception |
