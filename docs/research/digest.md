# Digest of all 12 reports (read before voting)

---
# REPORT A1-web-animation-runtimes
# A1 - Web animation runtimes for an animated concept-explainer site

Researcher: A1 (12-agent committee). Date: 2026-11-24. Scope: GSAP (+ free plugins), Motion, Anime.js v4, Rive, Lottie/dotLottie, Theatre.js, WAAPI, View Transitions, CSS scroll-driven animations.
Evidence tags: **[V]** = verified on a page I opened (see Sources); **[K]** = my background knowledge or a search-result snippet, not verified on an opened page. Treat [K] items as "check before relying".

## 1. Ranked top findings

1. **GSAP is now the strongest fit and free for commercial use. [V]** Pricing page says it is "100% free for all users"; the Standard License says commercial usage is covered, including formerly paid plugins (SplitText, MorphSVG). The only notable restriction is not building a no-code visual-animation tool that competes with Webflow, plus no reverse engineering. That does not affect a teaching site or an internal company explainer. Core is ~69 kB min / 26.8 kB gzip (v3.15.1), tree-shakeable [V, bundlephobia]. The Timeline gives labels, `seek()`, `progress()`, `timeScale()`, `addPause()` and callbacks [V], which is exactly the control surface needed to map one narration step to one timeline segment. The site already uses GSAP, so there is no new runtime to learn.
2. **Timeline-per-step, driven by a label, is the right architecture for narration sync. [V on API / K on pattern]** Build one paused GSAP timeline per concept with a label for each caption step. Narration "step N" calls `tl.tweenTo("stepN")`; "Prev" tweens back; scrub bar uses `progress()`. Because audio is TTS per caption, drive animation from caption start events and let the tween duration be (audio duration - small margin). This makes pause, replay, speed (`timeScale`) and reverse free. Free plugins that matter for diagrams: **DrawSVG** (edges/arrows drawing in as data flows), **MorphSVG** (shape A to shape B, e.g. row store to column store), **Flip** (reflow of boxes/layout changes, e.g. shuffle/partition), **SplitText** (caption highlight word-by-word with TTS). Plugins were moved into the public npm package in 3.13 [V via search snippet + Webflow blog; the 3.13 release page was only seen in search results].
3. **No-build is fully supported by GSAP, Motion, Anime.js, Rive, and Lottie via CDN script tags. [V for GSAP-license/Motion/Rive; K for Anime/Lottie CDN]** Motion documents a jsDelivr ES-module import and says to pin a version [V]. Rive documents an unpkg script tag exposing a global `rive` [V]. For the site, vendor pinned copies into a `vendor/` folder (no CDN dependency, works offline, matches the "local static" constraint).
4. **Motion (motion.dev) is MIT, tiny, and good, but it is a UI-motion library more than a storyboard engine. [V]** `animate()` mini is 3.2 kB, hybrid 22 kB; hybrid supports sequences with `at` offsets, `time` seeking, `speed`, SVG path drawing [V]. Strong for springs, layout/UI, scroll. For a 30-60 step diagram timeline with labels and morphing, GSAP's Timeline plus MorphSVG/Flip is richer. Pick Motion only if you move to React/Vue components later at the company (it has framework packages) [V].
5. **Anime.js v4 is the best fully-MIT GSAP alternative. [V license/features; K size]** MIT, ~75k stars [V]. v4 docs list Timeline, SVG morph/draw/motion-path, onScroll, splitText/scrambleText, Draggable, WAAPI [V]. Third-party guides quote ~24.5 kB gz full bundle and ~3-10 kB for WAAPI-only [K, unofficial]. Choose it if you want zero license nuance (MIT vs GSAP's custom license) and accept a smaller plugin ecosystem and fewer battle-tested edge cases.
6. **Rive is the best for polished, interactive, character-like or state-driven animation, but needs an editor and is poor for text-heavy, data-driven diagrams. [V runtime facts]** Runtime is MIT (rive-wasm repo, ~1k stars) [V]; has state machines (must pass `stateMachine` name), data binding, WebGL2 renderer, canvas-lite smaller build [V]. Authoring is in the Rive editor (proprietary tool; pricing not verified). Use for 1-2 "hero" mascot/explainer widgets, not for all diagrams: every change needs the editor, files are binary, and text/SVG accessibility is weaker than DOM/SVG. WASM size not stated on the pages I opened.
7. **Lottie/dotLottie: good for shipping designer-made After Effects loops, wrong for step-synced explanation. [V partial]** LottieFiles says its open SDKs are MIT [V]; I could not verify dotLottie state machine details or sizes. Great for small icons/micro-animations (success checkmark, loaders). Not recommended as the primary diagram runtime: it is pre-baked playback, and parametric content (your quiz data, labels) cannot be re-rendered.
8. **Theatre.js is the only candidate with first-class audio-synced timeline authoring, but its status is a risk. [V]** `sequence.attachAudio({source})` then `play()` keeps audio and keyframes in sync [V]. Core is Apache, but `@theatre/studio` (the visual editor) is AGPL 3.0, and the README says development "temporarily moved" to a private repo for 1.0 [V]. Worth a prototype for a single flagship "cinematic" lesson (author visually, export JSON, ship only core), not as the site's base. Note it syncs to one audio file; your per-caption TTS is better served by label-based GSAP.
9. **WAAPI is the zero-dependency fallback and the foundation. [V API surface; K details]** `Element.animate()`, `currentTime`, `playbackRate`, `finished` promise; ScrollTimeline/ViewTimeline [V on MDN list; currentTime detail came from the fetch tool's own general knowledge]. Compositor-friendly for transform/opacity. No sequencing/stagger/morph helpers, so you would rebuild half of GSAP. Fine for small UI bits (caption fade, quiz feedback).
10. **CSS scroll-driven animations are now Baseline "Newly available": Chrome, Safari, Firefox 159. [V web.dev Oct 2026]** Good for "scrollytelling" lesson pages (progress bar, reveal on scroll, `animation-timeline: view()`), declaratively with no JS [V MDN]. Not a fit for narration-timed playback (time-driven, not scroll-driven). Use progressive enhancement with `@supports`.
11. **View Transitions API is a UI-state transition tool, not a diagram animator. [V]** Same-document `document.startViewTransition()` and cross-document `@view-transition { navigation: auto }` give animated page/state changes with `view-transition-name` for individual elements [V]. Useful for: lesson list to lesson page, favorites reorder, quiz to result. Feature-detect and fall back [V recommended on MDN]. Support specifics were from the fetch tool's general knowledge, so verify.
12. **Real explainer-style examples are mostly bespoke; the transferable patterns are known.** Bartosz Ciechanowski's articles are the quality bar for interactive animated explanation (drag, sliders, simulation) [V that they are interactive explainers; tech stack not confirmed]. For GSAP-style diagram explainers I found tutorials rather than polished products: a step-based interactive SVG + GSAP animation tutorial and an SVG bubble-sort player with play/pause/speed/step controls [K, search snippets only; pages not opened]. Codrops' free-plugin demos could not be opened (HTTP 403), so Codrops claims are search-snippet only. Honest conclusion: no off-the-shelf "data-engineering explainer built with X" template exists; the stepper + paused timeline pattern is the common denominator.

### Comparison table

| Runtime | Best at | Fit for narrated diagrams | License / commercial | Maturity | Size | No build step |
|---|---|---|---|---|---|---|
| GSAP 3.15 + plugins | Timelines, SVG morph/draw, layout flip, text split | Excellent (labels, seek, tweenTo) | Free incl. commercial; custom Standard License (Webflow-competing-tool clause) [V] | Very high, Webflow-backed [V] | ~27 kB gz core [V]; plugins extra | Yes (script tag/ESM) |
| Motion | Springs, UI, scroll, small footprint | Good, less rich timeline | MIT [V] | High (35.5k stars) [V] | 3.2 kB mini / 22 kB hybrid [V] | Yes (jsDelivr ESM) [V] |
| Anime.js v4 | Timeline, SVG, stagger, text, WAAPI | Good | MIT [V] | High (75k stars) [V] | ~24.5 kB gz full (unofficial) [K] | Yes [K] |
| Rive | Interactive state-machine vector art | Great for hero widgets, weak for dynamic text diagrams | Runtime MIT [V]; editor terms unverified | Solid, active (webgl2 pkg) [V] | WASM size unverified | Yes (script tag) [V] |
| Lottie / dotLottie | Playing designer-made AE animations | Low (pre-baked) | SDKs MIT [V] | High | Unverified | Yes [K] |
| Theatre.js | Visual keyframe authoring, audio sync | Great for one-off cinematic lessons | Core Apache, studio AGPL [V] | Medium, dev moved private [V] | Unverified | Needs bundling for studio [K] |
| WAAPI | Native playback, compositor | OK for small pieces | Web standard | High | 0 kB | Yes |
| View Transitions | State/page transitions | Not for diagrams | Web standard | Newer, still evolving [V] | 0 kB | Yes |
| CSS scroll-driven | Scrollytelling, progress | Only for scroll-paced pages | Web standard | Baseline Newly available Oct 2026 [V] | 0 kB | Yes |

## 2. Recommendation

**Primary stack: GSAP (core + Timeline + DrawSVG + MorphSVG + Flip + SplitText), vendored locally, with one paused timeline per lesson and one label per narration caption.** Why: it is already in the site, it is now free for commercial use (so the "reuse at my company" goal is legally clear, subject to reading the Standard License once), and its Timeline API maps directly to "step N of narrated captions". Add the following around it:

- **Native CSS + WAAPI** for micro-interactions (caption fade, quiz feedback, favorite toggle). No library cost.
- **View Transitions (same-document, feature-detected)** for navigating between lesson list, lesson, and quiz states.
- **CSS scroll-driven animations** (with `@supports`) only for long-read "scrollytelling" pages and progress indicators.
- **Rive (optional, later)** for one or two polished interactive hero/mascot pieces if the owner is willing to learn the editor.
- **Theatre.js (optional prototype)** for a single flagship cinematic lesson with continuous audio; keep studio out of the shipped site.
- **Skip Lottie** except for small designer-made icons. **Hedge:** if licensing certainty matters more than plugins, Anime.js v4 (MIT) is the substitute; Motion if the company stack is React.

### Concrete next steps for this site (no site changes made by this research)
1. Define a lesson spec: `steps[] = {caption, ttsText, labelName}`; build timeline with `tl.addLabel(step.labelName)` and tween sections between labels.
2. Player logic: on caption start, `tl.tweenTo(label, {duration: audioDuration})`; Prev/Next, pause (`tl.pause()`), speed (`timeScale`) all route through the same timeline. Use TTS word boundary events (if the engine provides them) to drive SplitText word highlights [K - depends on TTS engine].
3. Use DrawSVG for data-flow arrows, MorphSVG for state/format transformations, Flip for shuffle/partition/join visuals; keep Three.js lessons sharing the same timeline via `onUpdate` rendering.
4. Respect `prefers-reduced-motion` (MDN recommends providing a way to pause/disable animation [V]) and keep SVG DOM text for accessibility.
5. Read the GSAP Standard License once before commercial reuse at the company, especially if you ever build an internal animation-authoring tool.

### Open items / caveats
- Not verified on opened pages: dotLottie state machines and size, Rive WASM size and editor pricing, Anime.js official bundle size, caniuse numbers for View Transitions, polished third-party explainer products built on these libs.
- Search snippets reported Firefox as unsupported for scroll-driven animations on older caniuse snapshots; the web.dev October 2026 post (opened) is newer and says Baseline Newly available.


---
# REPORT A2-explainer-frameworks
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


---
# REPORT A3-beyond-2d-3d
# A3 - Beyond 2D/3D: the frontier of visual explanation on the web

Researcher: A3. Date: 2026-11-24. Constraint set: no build step, vanilla JS, static files, narrated step captions (English TTS), later reuse at a company.

Evidence labels: [V] = verified on a page I opened; [K] = my background knowledge, NOT verified this session (treat as hypothesis). Several pages (bbycroft.net/llm, cnn-explainer live site) are JS-rendered and returned no content to my fetcher, so claims about them rest on the repos/papers I did open.

## 1) Ranked top findings (actionable)

1. **"Beyond 3D" is mostly about *interaction + continuity*, not a fancier renderer.** The best technical explainers (Ciechanowski, LLM Viz, Transformer Explainer, CNN Explainer) let the reader poke the mechanism with sliders/hover/typed input and show the real data going through it. Transformer Explainer runs a live GPT-2 in the browser and lets users type text, change temperature and hover tokens [V]. Ciechanowski's pages have draggable demos and sliders on nearly every concept [V]. Action: give every DE Academy lesson at least one "knob" (e.g. partition count, batch size, late-arrival rate) that changes a running diagram, not just a play button.

2. **Drive animation from a data trace, not hand-authored tweens.** ANIMATEDLLM is a static React app that replays pre-computed model traces stored as JSON, with play/pause/step and 5 languages [V]. This maps exactly onto DE Academy: a lesson = JSON "trace" (events, records, state per step) + a generic renderer + caption per step. Same trace can feed SVG, isometric and Three.js views and the TTS script. Action: define a step/trace schema (step id, caption text, camera preset, entity states) before building new renderers. Also makes company reuse cheap (swap the JSON).

3. **Scrollytelling is the cheapest, highest-return upgrade and works with zero build.** GSAP ScrollTrigger gives scrub, pin, snap, timeline linking [V]; GSAP (incl. ScrollTrigger) is now stated as 100% free [V] - and GSAP is already vendored. Scrollama is a tiny IntersectionObserver step-trigger lib, MIT, no deps [V]. Action: add a "scroll mode" alongside the existing narrated "play" mode: each step section pins the canvas; ScrollTrigger scrubs a GSAP timeline; step enter fires the TTS caption. Prefer ScrollTrigger (already in repo) over adding Scrollama; Scrollama only if you want a 0-dependency step trigger.

4. **Camera choreography = named camera presets per step (GSAP tween of camera position/target).** LLM Viz is described as a 3D model walked through step by step [V repo description only]; the mechanism (guided camera between "stations") is how it keeps a huge model comprehensible [K]. Action: in the trace schema add `camera: {pos, target, fov}` per step; tween with GSAP; always allow free orbit afterwards; always offer a "reset view" button.

5. **For "millions of records flowing": instanced/GPU particles, not DOM/SVG nodes.** Three.js TSL has compute shaders with `instancedArray()` storage buffers and `compute()` [V]. WebGPURenderer falls back to a WebGL2 backend automatically; `forceWebGL` option exists [V]. Three.js ships WebGPU compute-particle examples (names unverified [K]). Action: build one reusable "RecordStream" component: N instanced quads/points along a path (conveyor/Kafka partition/shuffle), N representing 1e5-1e6 records with density = throughput, color = key/partition, and a handful of "hero" records rendered large with labels. Show *aggregate* flow (density, color mixing) and *individual* records at the same time; that is the pedagogical value. Start with WebGL2 `InstancedMesh` + vertex-shader animation (works with current vendored Three, no WebGPU needed) and treat WebGPU compute as an optional enhancement.

6. **Three.js WebGPU + TSL is usable without a build, but needs ES modules/import map.** TSL is JS-authored node shaders compiling to WGSL (WebGPU) or GLSL (WebGL2) [V]; imports come from `three/webgpu` [V-ish: docs page did not state it, model inferred]. Latest release seen: r187 (r188 migration notes exist) [V]. The repo's vendored `three.min.js` is a non-module UMD build (old); WebGPU/TSL requires module builds. Action: add a second, *module* vendor path (`js/vendor/three-module/` + import map) used only by new "next-gen" lessons; leave the legacy UMD lessons untouched. Bruno Simon's folio proves production viability: Three.js + TSL + Rapier + a user toggle between WebGPU and WebGL renderers [V].

7. **React Three Fiber / Drei / Threlte: do NOT adopt.** R3F requires React and pairs with specific React majors; docs/README examples assume npm + JSX [V]. Drei is npm-only in its docs [V]. Threlte requires Svelte [V]. None document a no-build path (I did not find one on pages opened; esm.sh + htm hacks exist [K] but are fragile). They conflict with "vanilla JS, no build". Borrow *ideas* (declarative scene graph, Drei's CameraControls/ScrollControls) and implement the few needed in vanilla Three.

8. **Physics (Rapier) is genuinely no-build friendly.** The `-compat` packages inline WASM as base64 and can be imported from a CDN; call `RAPIER.init()` first [V]. Bruno Simon's site uses Rapier [V]. Use case for DE: queues/backpressure (records piling up, spilling), load balancing, "hash partition marbles". Use sparingly: physics is fun but the lesson's *point* must be the semantic (e.g. backpressure), and physics is non-deterministic vs. narration timing. Action: only for 1-2 showcase lessons; vendor the compat file locally.

9. **Gaussian splats: wrong tool for abstract DE concepts, right for "real-world" tours.** Spark (World Labs, MIT) renders splats inside Three.js, supports PLY/SPZ/SPLAT/KSPLAT/SOG and can run from a single index.html with an import map via CDN [V]. mkkellogg's viewer is now inactive; author recommends Spark [V]. gsplat is a CUDA/Python training/rasterization lib [V]. Splats capture *photographed real places/objects* (a data center, a factory floor, a physical sensor). Company reuse could use a splat of a real office/plant as a backdrop for "where the data originates". Otherwise skip. Beware file sizes (tens-hundreds MB) for a static site [K].

10. **Other engines: Babylon.js 9 and PlayCanvas are capable but would add a second engine.** Babylon 9: node particle editor, particle flow maps, Gaussian splat support, many editors [V]; PlayCanvas: WebGPU w/ compute, splat tooling, MIT, Editor + engine [V]. Spline: free browser 3D design tool; web export/embed via `@splinetool/runtime`, WebGPU/WebGL [V]. Verdict: stay on Three.js (already vendored, biggest ecosystem). Spline is useful only for non-developer authors at the company who want a visual editor, but it creates an opaque runtime/hosted-asset dependency and breaks "everything local/static" unless exported - low priority.

11. **Generative 3D assets (open models) are usable as a *production aid*, not a runtime dependency.** TRELLIS (MIT, text/image-to-3D, >=16 GB GPU, Linux-tested, exports GLB/gaussians) [V]; Hunyuan3D 2.0 (image-to-3D mesh + texture, ~6 GB shape / 16 GB total, GLB/OBJ out; license text not checked, verify territory/commercial terms before company use) [V]. For DE concepts, hand-made low-poly primitives (cubes, cylinders, simple icons) are clearer and lighter than AI meshes, which are heavy, noisy topology and style-inconsistent [K]. Action: generate only decorative props (server rack, drone, factory) offline, decimate in Blender, ship small GLB; never for core concept glyphs.

12. **AI video (Veo/Sora/Wan/HunyuanVideo/LTX): not suitable for accurate technical explainers; OK for hero/B-roll mood footage.** Evidence: T2VTextBench evaluated ten commercial/open T2V systems and found most "struggle to generate legible, consistent text" [V]; informal tests/forum reports show garbled lettering even with Veo 3.1 [V via search snippets, low trust]. Diagrams are text+exact topology+exact counts, which is precisely the failure mode; and video is not interactive, not steppable, not queryable, not editable per fact, not localizable, and cannot be synchronized to caption steps. Open models are runnable locally: Wan2.1 (Apache-2.0; 1.3B needs ~8 GB VRAM, ~5 s 480p clip in ~4 min on RTX 4090) [V]; LTX-Video legacy repo says LTX-2.5 now recommended, 13B distilled makes HD clips in ~10 s on H100 [V]. Clip length is seconds, not minutes, and every revision costs generation time. Action: if used at all, generate *abstract ambient loops* (a 5 s backdrop of flowing light) to put behind a lesson title, with all labels as real HTML/SVG overlays. Never let a model draw an architecture, a schema, code or numbers.

13. **WebXR: cheap to add to Three.js scenes, but a poor fit for the curriculum now.** Three.js ships VRButton/ARButton/XR controller/hand classes [V]. mkkellogg splats viewer also had WebXR [V]. Audience (desk learners and company colleagues on laptops) rarely has headsets [K]. Action: do not build XR. Optionally keep scene code XR-ready (use `renderer.setAnimationLoop`) so a "view in AR on phone" button could be added for a showcase later.

## What makes the best-in-class examples work (distilled)

| Pattern | Seen in | Applies to DE Academy as |
|---|---|---|
| Real mechanism, real data (not metaphor) | Transformer Explainer (live GPT-2 [V]), LLM Viz ("every add & multiply" per search snippet [V]) | Run the actual algorithm (hash partitioner, join, window) on small sample data and animate its true intermediate state |
| Progressive disclosure / levels of detail | CNN Explainer is built "to help non-experts" [V repo]; LLM Viz zooms from whole model to single op [V partial] | Overview -> zoom to one component -> show records. Same trace, different LOD |
| Reader-controlled variables | Ciechanowski sliders/drag demos [V]; Transformer Explainer temperature/top-k [V] | Sliders for volume, skew, parallelism |
| Linear authored narrative + free exploration | LLM Viz walkthrough; Ciechanowski long-form "we" voice [V] | Narrated step mode + "explore" mode after the last step |
| Play, pause, step, keyboard, mobile | ANIMATEDLLM [V] | Already roughly present; add step-back and keyboard |
| Playfulness that carries a payload | Bruno Simon: driving world, achievements, quality setting, WebGPU/WebGL toggle [V] | Gamified quiz/"challenge" rooms; always include quality setting and fallbacks |
| Open source, static hosting | Bruno Simon (MIT) [V], LLM Viz (MIT) [V], ANIMATEDLLM (MIT, static) [V], CNN Explainer (MIT, paper TVCG 2020) [V] | Study their source; license-compatible to learn from |

Caveat: I could not confirm the exact rendering stack of LLM Viz (repo is Next.js + TypeScript with font-atlas scripts suggesting custom text rendering [V]; WebGL is an inference). I also did not verify Stripe/Linear/Google marketing explainers (not opened); treat them as unevaluated. Note ANIMATEDLLM states no controlled study showing interactivity beats static material - the pedagogical benefit is plausible but not proven by what I read [V].

## 2) Recommendation

**Adopt (in order):**
1. Trace-driven architecture: one JSON per lesson (steps, captions, camera, entity states, optional knobs) feeding multiple renderers + TTS. Highest leverage, enables company reuse.
2. Scroll-driven + narrated dual mode using already-vendored GSAP ScrollTrigger (verify ScrollTrigger is in the vendored gsap.min.js; the file is 72 KB, which looks like core only [K] - may need to vendor `ScrollTrigger.min.js` separately).
3. Named camera presets per step with GSAP tweens and a reset button.
4. `RecordStream` instanced-particle component (WebGL2 first). Define LOD: aggregate density + a few labeled hero records.
5. A parallel ES-module vendor track (import map) for Three.js WebGPURenderer + TSL, with `forceWebGL`/automatic fallback and a visible quality toggle (copying Bruno Simon's pattern). Try on one pilot lesson (e.g. shuffle/partitioning with 1M particles) and benchmark on the owner's actual machines before expanding.
6. Rapier-compat for one or two physics-flavored lessons (backpressure, load balancing).
7. Offline AI asset pipeline (TRELLIS/Hunyuan3D -> Blender decimate -> GLB) for decorative props only.

**Do NOT:**
- Adopt React/R3F/Drei/Threlte/Svelte or any build step; it breaks the project's defining constraint and the company handoff simplicity.
- Use AI video (Veo/Sora/Wan/LTX/Hunyuan) for anything that carries facts: labels, architectures, numbers, code. At most ambient backgrounds with HTML overlays, and disclose.
- Make WebGPU a hard requirement; support is not universal, always keep WebGL2 fallback (renderer has one built in [V]) and a non-3D static fallback for low-end devices.
- Use Gaussian splats or XR for abstract concepts; heavy assets, low payoff.
- Depend on hosted runtimes (Spline cloud, CDN-loaded libs) for anything that must work offline; vendor files locally (Rapier compat, Spark, Three modules).
- Let spectacle replace explanation: every animated beat must map to a caption and to a concept; no camera moves or particles that do not teach.
- Add a second engine (Babylon/PlayCanvas) unless Three.js hits a concrete blocker.
- Bake narration timings into animation durations by hand: derive step length from TTS audio end or from `speechSynthesis` boundary events so captions/animation stay in sync [K - verify].

**Open questions for the committee:** TTS (A-other) timing sync mechanism; whether vendored GSAP includes ScrollTrigger; target device/GPU baseline for the owner's company; license check for Hunyuan3D weights and LTX-2.x community license before any company use.

---
# REPORT A4-explorables
# A4 - Explorable explanations and interactive visual essays

Scope: what the best interactive explainers do, and what DE Academy should copy. Research only; the site was not modified. Every source below was opened with a fetch. Items marked "not opened" were not read and are excluded from the sources table.

## 1) Patterns to copy (10)

1. **Editable parameters inline, with immediate feedback.** Put a slider, drag handle or editable cell in the flow of the explanation, and let the reader change it and see the result update. Victor's "reactive document" idea; Setosa's Markov chain lets you edit the transition matrix directly. DE use: a partition count or batch size that re-draws throughput.
2. **Ladder of abstraction: step up, then step down.** Show the aggregate over all parameter values first (the pattern), then let the reader pick one concrete instance to see why (the mechanism). Victor's three moves: control, step up, step down. DE use: "throughput across 1-20 consumers" as the overview, then one consumer's timeline as the drill-down.
3. **Step-through playback with speed and reset.** Play/pause, a speed slider, a reset button, and single-step. The samwho load-balancing article combines all of these; Red Blob's A* guide adds single-step advancing of the search frontier. DE use: stepping one record through a pipeline stage by stage, or one Spark shuffle or Kafka rebalance event at a time.
4. **Linked views of the same model.** Two or more representations update together: a diagram and a matrix (Setosa), a live line graph and a slider (samwho), a bar and a table. Victor calls this showing multiple representations. DE use: a DAG diagram linked to a row-count table at each node.
5. **Draggable scenario objects with visible constraints.** Start and goal points, velocity arrows, and curve handles, as in Red Blob's draggable markers and Ciechanow's Moon page (drag an arrow's endpoint to set velocity). DE use: drag a source offset or a window boundary and watch which events fall in or out.
6. **Side-by-side algorithm comparison.** Run variants on the same input and show them together: BFS vs Dijkstra vs A* (Red Blob), round robin vs least connections vs PEWMA with linked percentile charts (samwho). DE use: comparing hash partitioning, range partitioning and skewed keys on the same dataset.
7. **Hover-to-trace.** Hovering a token or point highlights its path or attention weights. Transformer Explainer (Polo Club) does this for attention; R2D3 uses hover to trace a point through a decision tree. DE use: hover a row to see which partition, shard or tree branch it lands in.
8. **Honest simulation with input validation.** Compute results from the real system rather than a curve drawn by hand, and flag bad input. Victor argues the model should be the actual system; Setosa turns the matrix red when rows do not sum to 1. DE use: a simulator that actually routes events, with a warning when a config is invalid.
9. **Layered depth: skim, play, build.** The same page works at several levels: a readable narrative, expandable detail, and a playground at the end. Victor's "multiple readable levels"; Case's Nutshell tool for expandable explanations; Transformer Explainer's expandable embedding view. DE use: a one-paragraph summary, then an expandable "how it works" with the code path.
10. **Build from the simplest example upward, paced by scroll.** Start with one concrete case and add complexity one step at a time, with each scroll state revealing one new visual. samwho says it works "starting from the simplest example"; R2D3 is paced by scrolling. Alammar moves from a single black box to stacked encoders and decoders. DE use: one record through a pipeline before any partitioning or retries.

## 2) Catalog

Format: name - URL - what it explains - techniques - takeaway for DE/AI.

**Bret Victor, "Explorable Explanations"** - https://worrydream.com/ExplorableExplanations/
- Explains: the argument that text should be an environment to think in, with models readers can test.
- Techniques: reactive documents with embedded parameters, low-barrier click-and-drag, transparent models, multiple linked representations, honest simulation.
- Takeaway: make the parameters the reader's, not the author's. Expose the model, not only the conclusion.

**Bret Victor, "Up and Down the Ladder of Abstraction"** - https://worrydream.com/LadderOfAbstraction/
- Explains: how to move between the pattern across many inputs and a single concrete case.
- Techniques: control (make parameters adjustable), step up (aggregate over values), step down (select one instance). Uses car-on-a-road and pendulum examples.
- Takeaway: for each system, provide an overview view and a drill-down view, and link them.

**explorabl.es (Explorable Explanations hub)** - https://explorabl.es/
- Explains: a hub of explorables; the homepage listing did not load, so no individual topics were read.
- Techniques: the site describes itself as learning through play. Little detail was readable.
- Takeaway: useful as a directory of examples; not a source of technique on its own.

**Nicky Case, ncase.me** - https://ncase.me/
- Explains: a catalog of playable explorables (e.g., The Evolution of Trust, Adventures with Anxiety) and writing.
- Techniques: game-like play, expandable explanations (Nutshell tool), simulation as argument.
- Takeaway: frame the explanation as something the learner does, not reads. Nutshell shows a reusable expandable-detail component. The "How I make explorable explanations" essay (blog.ncase.me) returned 404 and was not read; its content is not cited here.

**Distill.pub, "Research Debt"** - https://distill.pub/2017/research-debt/
- Explains: research debt, the cost of poor exposition that makes the field hard to enter. It frames explanation as "interpretive labor" and distillation as real research.
- Techniques: essay on why interactive and visual explanations matter; cites explorable explanations and visual proofs as examples.
- Takeaway: a good explainer is a research contribution. Budget effort for distillation, not only content.

**Bartosz Ciechanowski, ciechanow.ski** - https://ciechanow.ski/
- Explains: physical and technical systems; the opened article is "Moon" (Earth-Moon motion, gravity, tides, phases).
- Techniques: drag to pan the 3D view; sliders for date, time, mass, distance and time speed; draggable bodies with velocity arrows; camera locking that follows a moving body; overlay plots of force and angular velocity; toggles for real vs enlarged size; a draggable observer on a globe.
- Takeaway: give the viewer a camera and time controls. Let them drag the objects that carry the physics.

**Amit Patel, Red Blob Games** - https://www.redblobgames.com/
- Explains: interactive guides to algorithms and grids (A*, hex grids, map generation, Bezier curves, line drawing).
- Techniques: interactive diagrams, drag-and-drop, drag handles with constraints (curves).
- Takeaway: for algorithms, combine a diagram, a step-through and draggable inputs.
- Deep page: https://www.redblobgames.com/pathfinding/a-star/introduction.html - explains BFS, Dijkstra, Greedy and A*. Techniques: animated frontier, single-step control, draggable start and goal, side-by-side comparisons, editable walls. Takeaway: the single-step plus side-by-side pattern is the one to copy for DE algorithms (partitioning, scheduling).

**Seeing Theory (Brown)** - https://seeing-theory.brown.edu/
- Explains: probability, distributions, inference, Bayes, regression (six chapters).
- Techniques: D3-built visualizations; chapter tile navigation. The homepage does not describe controls.
- Deep page: https://seeing-theory.brown.edu/frequentist-inference/index.html - point estimation by dropping random samples, confidence intervals with a distribution dropdown and sample-size and confidence sliders, and a bootstrap with Sample, Resample and Resample 100 times buttons.
- Takeaway: "Sample N times" buttons make a stochastic idea visible. Good model for DE statistics (sampling, skew, confidence in metrics).

**R2D3, "A visual introduction to machine learning" (Part 1)** - https://r2d3.us/visual-intro-to-machine-learning-part-1/
- Explains: decision trees, classification, features, splits, overfitting preview, using San Francisco vs New York home data.
- Techniques: scroll-driven steps; animation of points routed through the tree; hover to trace a point's path; paired charts (scatterplot, histogram, pie) that show the same data from different angles.
- Takeaway: scroll pacing plus animated data flow is a strong template for "how does a model decide?"

**Jay Alammar, "The Illustrated Transformer"** - https://jalammar.github.io/illustrated-transformer/
- Explains: the Transformer architecture, self-attention, multi-head attention, positional encoding, decoder, decoding.

---
# REPORT A5-voice-sync-pipeline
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

---
# REPORT A6-hands-on-tests
# A6: Hands-on tests of four animation approaches

**Committee member:** A6 (hands-on tester)
**Date:** 2026-11-24
**Machine:** Windows 11, PowerShell 5.1, RTX 4070 SUPER. No system Node; Python 3.11 through `tts-lab\bin\uv.exe`.
**Prototypes:** `C:\Users\Administrator\Documents\projects\anim-lab\` (the de-academy site was not touched, except for adding this file).

## The test scene

All four prototypes build the same scene: six rows (`id 101` to `id 106`) leave a Postgres source and pass one at a time through an ETL box. Five turn green and stack in a `fact_orders` warehouse table. Row `id 104` turns red, the ETL box shakes, and the row bounces down into a dead-letter queue. Each run took one attempt plus one or two layout-fix passes.

## Comparison table

| | (a) GSAP + SVG (current stack) | (b) Motion Canvas 3.17 | (c) Manim Community 0.22 | (d) Three.js r158 InstancedMesh + GSAP |
|---|---|---|---|---|
| Output | Live DOM/SVG in the page | Canvas in an editor, rendered to a PNG sequence or video | MP4 (1080p60) | Live WebGL in the page |
| Setup time | ~0 (copy the vendored `gsap.min.js`) | ~10 min of real friction: Node from PyPI (9 s), then 3 npm attempts and a config fix. The successful install took 14 s. | 14 s (`uv pip install manim`, 33 packages, worked first time) | ~0 (copy the vendored `three.min.js` + `gsap.min.js`) |
| Disk | 72 KB | 262 MB `node_modules` | 288 MB venv | 720 KB |
| Lines of code | 90 (HTML+CSS+JS, one file) | 51 scene + 4 project + 12 config | 46 (Python) | 85 (HTML+JS, one file) |
| Render / iterate | Instant (refresh) | Instant hot reload in the editor. Render: 642 frames at 1080p60 in about 10 s, started by clicking **Render** | 14 s per full 1080p60 render (12.9 s clip). `-ql` is faster. | Instant (refresh) |
| Look (my judgement) | Crisp vector, gradients, glow filters, drop shadows. Very close to the site's current look. | Cleanest typography and motion of the four. Polished "explainer video" look with no tuning. | Clean but recognisably "Manim" (serif font, flat fills, muted palette). Matching the site's style would take work. | Most "wow": real lighting, soft shadows, depth, orbit camera. Text has to be HTML overlays. |
| Browser interactivity | Full: hover/click any element, scrubber, pause, seek, responsive, accessible DOM text | Exported video: none. The `@motion-canvas/player` web component can embed a scene with play/scrub only (not tested). | None (it's a video) | Full: hover raycast on instances (`instanceId` shows a tooltip), drag to orbit, seek |
| Voice sync | `TL.seek(audio.currentTime)` or labels per step. Fits the site's existing per-step audio + subtitle system. | Best authoring UX: `waitUntil('event')` markers you drag in the editor against the audio waveform. Timing is baked at render time. | Hard-code `run_time`s, or use the `manim-voiceover` plugin (not tested). Audio is muxed into the MP4. | Same as GSAP: the timeline is driven by audio time |
| Bilingual EN/AR | Easy (DOM text, RTL handled by the browser) | Re-render per language | Re-render per language. Arabic shaping depends on Pango (not tested). | Easy (HTML label overlays) |
| Friction / failures | Headless screenshots work (`?t=` seek param). Overlapping rows on the first pass (timing bug in my code). | npm ERESOLVE loop, peer conflict between ffmpeg plugin and vite, ESM/CJS `default` interop error. No CLI render: needs a browser and a button click. | My own PowerShell 5.1 `Get-Content`/`Set-Content` round-trip broke a UTF-8 `·` character. Labels covered by rows on the first pass. | A headless Edge screenshot hangs with a live `setAnimationLoop` (needed a still-frame mode). Shadow acne on the cylinder top. Headless canvas was smaller than the window. |

## Screenshots / frames

All are in `C:\Users\Administrator\Documents\projects\anim-lab\shots\`:

| File | What |
|---|---|
| `a-gsap-t3.2.png` | GSAP+SVG mid-run (row 103 inside ETL, 2 rows loaded) |
| `a-gsap-t9.png` | GSAP+SVG end state (5 loaded, id 104 in DLQ) |
| `b-motioncanvas-mid.png` | Motion Canvas frame 250 (1080p) |
| `b-motioncanvas-end.png` | Motion Canvas frame 640 (end state) |
| `c-manim-mid.png` | Manim frame at 6.3 s |
| `c-manim-end.png` | Manim last frame |
| `d-three-t3.3.png` | Three.js mid-run |
| `d-three-t8.5.png` | Three.js end state (5 green slabs on warehouse, red slab in DLQ) |

Videos: `anim-lab\c-manim\media\videos\scene\1080p60\EtlBatch.mp4` (974 KB) and `anim-lab\b-motion-canvas\etl.mp4` (162 KB, encoded from the PNG sequence with `tts-lab\bin\ffmpeg.exe`).

## Per-tool notes

### (a) GSAP + SVG: `anim-lab\a-gsap-svg\index.html`
- I copied the site's vendored GSAP 3.12.5. It needs no install, no build and no server; it opens from `file://`.
- The timeline is declarative and easy to reason about: `addLabel('extract' | 'transform' | 'load')`, per-row tweens, `keyframes` for the shake, `bounce.out` for the DLQ drop. It is exposed as `window.TL` with a scrubber and a `?t=` query param for deterministic screenshots.
- Headless Edge (`msedge --headless=new --screenshot --virtual-time-budget=1500`) produced correct frames on the first try. This is a cheap way to add visual regression tests for lessons.
- Weakness: it looks "flat but nice". To reach motion-design polish you hand-tune every ease and shadow.
- Note: `js/iso.js` does not use GSAP today (0 `gsap.` references), so "current approach" here means the GSAP+SVG pattern the vendored lib enables.

### (b) Motion Canvas: `anim-lab\b-motion-canvas\`
- Node was not installed. I got Node 24.19 + npm 11.17 from the PyPI package `nodejs-wheel-binaries` into `anim-lab\_node\.venv`, which keeps to the "official registries only" rule. It worked.
- **Failure 1:** with unpinned `vite`, npm spent more than 3 minutes printing an endless ERESOLVE peer warning loop (4 MB of log). I killed it.
- **Failure 2:** `vite@5` gave a hard ERESOLVE, because `@motion-canvas/ffmpeg@1.1.1` peers `vite@4.x`. `vite@4` worked (76 packages, 14 s). The `@motion-canvas/ffmpeg` dependency pulls in `@ffmpeg-installer/win32-x64`, an ffmpeg binary shipped through npm. I did not use that exporter.
- **Failure 3:** `TypeError: motionCanvas is not a function`, an ESM/CJS default-export problem with `"type":"module"`. Fixed with `(plugin as any).default ?? plugin`.
- After that, the editor at `localhost:47391` ran first time. Time events (`extract`, `transform`) appeared as draggable pills on the timeline, which is exactly the voice-sync workflow.
- Rendering requires the editor UI: I clicked **Render** in the built-in browser pane, and it wrote 642 PNGs in about 10 s. There is no official headless CLI. Revideo, a Motion Canvas fork, adds `renderVideo()` from `@revideo/renderer` using a headless browser. I did not test it.
- Look: the best default typography and easing of the four. Shadows/glow come from `shadowBlur`/`shadowColor` props. JSX + generators read very cleanly.
- Fit for DE Academy: great for producing narrated MP4 clips. It does not drop into the site's live, clickable, bilingual-by-DOM lesson player without the player component or a video element.
- The dev server was stopped after the test.

### (c) Manim Community: `anim-lab\c-manim\scene.py`
- `uv venv` + `uv pip install manim` took 14 s, and the first render succeeded with no LaTeX (only `Text`, via Pango/manimpango wheels).
- Manim 0.22 writes video through PyAV (bundled FFmpeg libs). I also put `tts-lab\bin` on PATH, but that was probably unnecessary.
- **Failure (mine):** running a PowerShell 5.1 `-replace` round-trip on the file mangled the UTF-8 middle dot (`·` became `Â·`). Use proper editors or `-Encoding utf8` consistently.
- 1080p60 render: 14 s for a 12.9 s clip. The output is a single MP4 plus partial-movie files.
- Look: precise and mathematical, but the default serif font and muted `PURPLE`/`BLUE_D` palette read as "3Blue1Brown", not as the site's look. Re-skinning needs explicit hex colours and fonts everywhere.
- No interactivity. Voice sync means hard-coded durations or the `manim-voiceover` plugin. Bilingual output means two renders, and I did not verify Arabic shaping.

---
# REPORT S1-explainer-channels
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

---
# REPORT S2-tech-channels
# S2: How technical explainer creators narrate (engineering audiences)

Scope: how creators explain trade-offs, use numbers, tell war stories, handle jargon and build intuition. Written for the DE Academy narration rules in `docs/narration-style.md`. The site was not modified.

## Method and limits (read first)

- Transcripts were not obtained. Every YouTube watch page and channel page tried returned navigation chrome only, truncated, or 404/403. The transcript-generator page returned no transcript. No transcript text is saved or quoted here.
- So the per-creator breakdown below is based on what creators and third-party pages say about their own format, not on timed observation of their narration. Treat the "technique" notes as hypotheses to check by watching one video per creator.
- Trust scores are a judgment from the sources opened (see table), not a measured accuracy audit.

## 1) Per-creator technique breakdown

### Andrej Karpathy (Neural Networks: Zero to Hero; "Intro to LLMs")
- **Build before formalism.** The course builds micrograd, makemore, a GPT and a tokenizer from first principles, with the reasoning visible at each step (karpathy.ai/zero-to-hero.html). The stated goal is intuition about gradients and optimization over memorized formulas.
- **Concrete, runnable artifacts.** Each concept lands as code the viewer can rerun. For DE narration, the lesson is to tie each step to something on screen that can be checked.
- **Named limits.** He tends to say what a model does not do, and to separate the stable idea from the fast-changing product details. Verify on a watched video before copying this claim.
- **Narration to watch:** the "Intro to LLMs" talk, where the title itself signals a long, linear lecture. Transcript not accessed; the opening was not verifiable.

### Computerphile (University Computer Science videos)
- **Academic voice with real researchers.** Many episodes feature university computer scientists (Wikipedia, Brady Haran page). Good for precise definitions and the "why this is hard" framing.
- **Short explainers, one idea per video.** Episode lists show short explainers alongside longer interviews. Format per video is tight, which suits a 25-40 word step.
- **Production:** Sean Riley is reported to direct and produce most episodes, with Brady Haran only occasionally involved (Brady Haran Wikipedia page; the sentence carries a citation-needed tag on the source side, so treat as likely, not certain).
- **Takeaway for DE:** pair a precise definition with one concrete example per episode. Do not expect production war stories.

### Welch Labs (math and ML series)
- **Series-based demystifying.** Neural-network content is a multi-part series aimed at removing the mystique of gradient descent and backpropagation (per search summaries; the channel home page itself did not list series).
- **Curiosity-first tone.** The site frames learning as "study what interests you," in an informal, original voice (welchlabs.com).
- **Limits:** the site does not describe format or length; the claim about visual style is unverified.

### Hussein Nasser (backend, databases, protocols)
- **Depth with real examples.** Better Stack's roundup (opened) describes his videos as in-depth discussions with real-life examples, and notes that parts of his database content are member-only.
- **Multi-format teaching.** Channel, podcast (The Backend Engineering Show, largely audio versions of videos), blog, book (Root Cause), and paid courses (husseinnasser.com).
- **Narration takeaway:** he goes from a symptom to the mechanism underneath. That is the "what we see in production" pattern to borrow, but without invented numbers.
- **Conflict note:** sells courses; free videos are the sampling layer.

### Seattle Data Guy (data engineering; channel owner per search results: Ben Rogojan, not verified on an opened page)
- **Practitioner, early-career focus.** The dev.to list (opened) describes the channel as mostly early-career material for people new to data engineering, with plans for tools like dbt, Trino and Airflow.
- **Zach Wilson is a separate channel.** The dev.to list (opened) names "Zack Wilson (Datawith Zach)" as its own entry, so do not attribute the Seattle Data Guy channel to Zach Wilson.
- **Takeaway for DE:** the "you'll see this every week" habit voice fits this audience; verify on a video before quoting its phrasing.

### Gaurav Sen (system design)
- **Whiteboard, problem-first.** Videos are described as conceptual whiteboard explanations that focus on why a design choice works, such as horizontal versus vertical scaling (learnwithpath.com, opened).
- **Playlist of about 26 videos, roughly 15-20 hours.** Upload pace has slowed since 2023 per the same source.
- **Conflict note:** he is founder of InterviewReady, a paid product that the free playlist promotes. The source opened is itself a paid-product blog, so its rankings are not neutral.

### Arpit Bhayani (system design, databases, distributed systems)
- **Depth over overview.** His own site (opened) describes "no-fluff" content on trade-offs behind real production systems, explaining internals and why choices were made.
- **Multiple formats:** essays, short notes, technical video breakdowns, paper reviews, and a paid masterclass.
- **Takeaway:** the strongest model for "why this design" depth. Less model for light, hook-first openings.

### Serrano.Academy (Luis Serrano, ML intuition)
- **Plain language, concrete examples, light humor.** His site (opened) describes approachable explanations of hard AI topics with concrete examples and a humorous tone; the channel is cited at over 180,000 subscribers on the site.
- **Credentials:** PhD in mathematics; the site says he has worked on AI at Google, Apple and Cohere.
- **Takeaway:** the closest model for "build intuition with a small example, then add the math" in short steps.

## 2) Eight concrete rules for narrating engineering concepts

Each rule has a before and after line about data engineering. After lines follow the 25-40 word, no-digit, no-em-dash rules of `docs/narration-style.md`. The rules are synthesized from the creator patterns above, not quoted from any creator.

**Rule 1. Open on a real situation, with a person or a table.**
- Before: "A data pipeline moves data from source systems to a destination."
- After: "Sara's orders land in the app database at night. By morning, the revenue dashboard still shows yesterday's total, and nobody has touched the pipeline since last week."

**Rule 2. Put the trade-off in numbers, both sides.**
- Before: "Batch loads are cheaper but slower than streaming."
- After: "A nightly batch job costs little and finishes in about forty minutes. Streaming the same table keeps the dashboard fresh, but we pay for it all day, even when nobody is looking."

**Rule 3. Name the failure mode you check first, as a habit.**
- Before: "Duplicates can appear in the warehouse if a job retries."
- After: "When a job retries after a timeout, the same orders can land twice. What we always check first is whether the load is idempotent, so a rerun gives the same table."

---
# REPORT S3-humanizing-scripts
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


---
# REPORT S4-learning-science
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


---
# REPORT S5-story-structures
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


---
# REPORT S6-content-sources

