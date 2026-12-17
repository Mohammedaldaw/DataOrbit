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

## 3. Sources

| Title | URL | Type | Trust (1-5) | Why trustworthy |
|---|---|---|---|---|
| GSAP Pricing | https://gsap.com/pricing/ | official docs | 5 | Vendor's own statement of free status; opened |
| GSAP Standard License | https://gsap.com/community/standard-license/ | official docs | 5 | The actual license terms and FAQ; opened |
| GSAP Timeline docs | https://gsap.com/docs/v3/GSAP/Timeline/ | official docs | 5 | Authoritative API reference; opened |
| Bundlephobia: gsap | https://bundlephobia.com/package/gsap | practitioner (tool) | 4 | Measured size from npm package, v3.15.1; opened |
| GSAP Showcase | https://gsap.com/showcase/ | official docs | 3 | Official but promotional; no explainer examples found; opened |
| Motion quick start | https://motion.dev/docs/quick-start | official docs | 5 | Vendor docs on CDN usage and mini size; opened |
| Motion animate() | https://motion.dev/docs/animate | official docs | 5 | Vendor docs for sizes, sequences, playback; opened |
| Motion GitHub | https://github.com/motiondivision/motion | official docs | 5 | Source repo; MIT license stated; opened |
| Anime.js documentation | https://animejs.com/documentation/getting-started/ | official docs | 4 | Official feature index (install page contents not shown); opened |
| Anime.js GitHub | https://github.com/juliangarnier/anime | official docs | 5 | Source repo; MIT, ~75k stars; opened |
| Rive web JS runtime docs | https://rive.app/docs/runtimes/web/web-js | official docs | 5 | Vendor docs on CDN, state machines, packages; opened |
| Rive feature support | https://rive.app/docs/feature-support | official docs | 4 | Vendor matrix; limited on state machines/pricing; opened |
| rive-wasm GitHub | https://github.com/rive-app/rive-wasm | official docs | 5 | Source repo; MIT; opened |
| Rive Community | https://rive.app/community/ | official docs | 2 | Marketplace landing; no explainer examples visible; opened |
| LottieFiles docs portal | https://docs.lottiefiles.com/ | official docs | 4 | Vendor docs; MIT SDK statement, little detail; opened |
| Theatre.js docs | https://theatrejs.com/docs/latest | official docs | 4 | Official, but thin overview; opened |
| Theatre.js audio manual | https://theatrejs.com/docs/latest/manual/audio | official docs | 5 | Official API with code for attachAudio; opened |
| Theatre.js GitHub | https://github.com/theatre-js/theatre | official docs | 5 | Licenses and "moved to private repo" note; opened |
| MDN Web Animations API | https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API | official docs | 5 | Standards reference; compat table not rendered in fetch; opened |
| MDN View Transition API | https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API | official docs | 5 | Standards reference; support section from tool's general knowledge; opened |
| MDN CSS scroll-driven animations | https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations | official docs | 5 | Standards reference; compat not shown; opened |
| web.dev: New to the web platform in October (2026) | https://web.dev/blog/web-platform-10-2026 | official docs | 5 | Google web.dev Baseline status announcement; opened |
| Ciechanowski: Moon | https://ciechanow.ski/ | blog | 4 | Widely regarded benchmark of interactive explainers; tech stack not confirmed; opened |

Note: Webflow's "GSAP becomes free" post and the GSAP 3.13 notes were seen only as search snippets (not opened), so they are not listed as sources; the free-plugin claim rests on the opened pricing and license pages.
