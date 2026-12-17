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

## 3) Sources (only pages actually opened)

| Title | URL | Type | Trust (1-5) | Why |
|---|---|---|---|---|
| LLM Visualization (Bycroft) | https://bbycroft.net/llm | Live site | 2 | Opened but JS-rendered; returned only title. Cited just for existence; no claims drawn from content |
| llm-viz repo | https://github.com/bbycroft/llm-viz | Repo README | 5 | Primary source: description, Next.js/TS stack, MIT |
| Web search: bbycroft LLM viz | (search results, incl. Simon Willison / HN / Hackaday links, not individually opened) | Search snippets | 2 | Only used for description wording; links not opened |
| Transformer Explainer | https://poloclub.github.io/transformer-explainer/ | Live site | 5 | Primary: live GPT-2 in browser, Svelte+D3+ONNX, interaction design |
| CNN Explainer (repo) | https://github.com/poloclub/cnn-explainer | Repo README | 5 | Primary: purpose, MIT, TVCG 2020 paper (live site returned title only) |
| CNN Explainer (live) | https://poloclub.github.io/cnn-explainer/ | Live site | 2 | JS-rendered; no content retrieved |
| ANIMATEDLLM (alphaXiv summary of arXiv 2601.04213) | https://www.alphaxiv.org/abs/2601.04213.md | Paper summary | 4 | Trace-driven static React design, no controlled evaluation caveat |
| Bartosz Ciechanowski blog (Moon post) | https://ciechanow.ski/ | Blog | 5 | Primary example of interactive long-form explanation |
| Bruno Simon portfolio | https://bruno-simon.com/ | Live site | 5 | Primary: Three.js + TSL + Rapier, WebGPU/WebGL toggle, MIT |
| folio-2019 repo | https://github.com/brunosimon/folio-2019 | Repo | 4 | Older version; Vite build, MIT (stack not confirmed on page) |
| Three.js Shading Language wiki | https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language | Official docs | 5 | TSL, compute, instancedArray, WGSL/GLSL builders |
| three.js WebGPURenderer docs | https://threejs.org/docs/pages/WebGPURenderer.html | Official docs | 5 | WebGL2 fallback, forceWebGL |
| three.js releases | https://github.com/mrdoob/three.js/releases | Official | 5 | r187 latest seen; WebGPU fixes ongoing |
| three.js Migration Guide | https://github.com/mrdoob/three.js/wiki/Migration-Guide | Official | 5 | r188 notes; shows fast churn (pin versions) |
| three.js docs index (WebXR classes) | https://threejs.org/docs/#manual/en/introduction/WebXR | Official docs | 4 | Lists VRButton/ARButton etc. (usage text was from fetcher's background knowledge, not used) |
| three.js examples (filter webgpu) | https://threejs.org/examples/?q=webgpu | Official | 2 | Page returned no list; example names are unverified |
| React Three Fiber docs | https://r3f.docs.pmnd.rs/getting-started/introduction | Official docs | 5 | Requires React, version pairing; no no-build path shown |
| Drei repo | https://github.com/pmndrs/drei | Repo | 5 | npm-only install, component categories |
| Threlte | https://threlte.xyz/ | Official site | 5 | Svelte-based; Rapier/Theatre integrations |
| Rapier JS getting started | https://rapier.rs/docs/user_guides/javascript/getting_started_js | Official docs | 5 | `-compat` builds inline WASM, CDN-usable |
| GSAP ScrollTrigger docs | https://gsap.com/docs/v3/Plugins/ScrollTrigger/ | Official docs | 5 | scrub/pin/snap/timeline |
| GSAP pricing | https://gsap.com/pricing/ | Official | 4 | States GSAP is now 100% free; commercial terms not detailed - check license text |
| Scrollama repo | https://github.com/russellgoldenberg/scrollama | Repo | 5 | IntersectionObserver, v3.2.0, MIT |
| Babylon.js | https://www.babylonjs.com/ | Official site | 4 | v9 feature list incl. splats, particle flow maps |
| PlayCanvas | https://playcanvas.com/ | Official site | 4 | WebGPU compute, splat tools, MIT |
| Spline | https://spline.design/ | Official site | 4 | Free editor, web/runtime export |
| Spark (World Labs) | https://github.com/sparkjsdev/spark | Repo | 5 | Three.js splat renderer; CDN/import-map no-build, MIT |
| GaussianSplats3D | https://github.com/mkkellogg/GaussianSplats3D | Repo | 4 | Inactive; points to Spark |
| gsplat | https://github.com/nerfstudio-project/gsplat | Repo | 5 | CUDA training/rasterization lib; not a browser tool |
| TRELLIS | https://github.com/microsoft/TRELLIS | Repo | 5 | MIT, 16 GB GPU, GLB/gaussian export |
| Hunyuan3D-2 | https://github.com/Tencent-Hunyuan/Hunyuan3D-2 | Repo | 4 | VRAM figures; license text not checked |
| Wan2.1 | https://github.com/Wan-Video/Wan2.1 | Repo | 5 | Apache-2.0, 8 GB 1.3B, speed; authors' own benchmarks |
| LTX-Video | https://github.com/Lightricks/LTX-Video | Repo | 4 | Legacy repo; notes LTX-2.5 successor, speed claims by vendor |
| T2VTextBench | https://arxiv.org/abs/2505.04946 | Paper abstract | 4 | Ten T2V models struggle with legible text |
| Web search: AI video text/accuracy | (search results; Adobe forum, Substack, PCWorld, CapCut snippets not individually opened) | Search snippets | 2 | Anecdotal support only for text-garbling claims |
