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
- Also of concern: the first race bug was uv's. Two concurrent `uv venv --python 3.11` calls both tried to download CPython into `%APPDATA%\uv\python` and corrupted the link. I avoided it by pointing `--python` at `tts-lab\python\...\python.exe`, then deleted the broken dirs I had created.

### (d) Three.js InstancedMesh: `anim-lab\d-three-instanced\index.html`
- **Why not Rive or Lottie:** Rive animations and state machines are authored in the Rive editor (a GUI) and shipped as binary `.riv` files, so there is no sensible code-only path. Lottie is normally exported from After Effects (Bodymovin). It can be written by hand or generated (for example with the `lottie` Python package), but that gives a JSON keyframe format that is harder to write than GSAP and has no interactivity beyond play/seek. Neither is feasible without a GUI editor, so I built Three.js with instancing as the task allowed.
- All six rows are a single `InstancedMesh` (one draw call). GSAP tweens plain `{x,y,z,s,col}` objects, and each frame copies them into `setMatrixAt`/`setColorAt`. This pattern scales to thousands of rows (for example "a batch of 10k rows"), which SVG cannot.
- Hover uses `Raycaster.intersectObject(rowsMesh).instanceId` to show "row id 104 (rejected: null customer_id)". Dragging orbits the camera. Labels are HTML divs projected from 3D positions.
- **Failure:** headless Edge `--screenshot` hung or produced nothing while `setAnimationLoop` was running, because virtual time never settles. Fix: with `?t=`, render one still frame instead of looping. The headless canvas was also sized before the window resize, which left a band at the right and bottom edges. That happens only in screenshots.
- Look: the most impressive (lighting, soft shadows, depth), and it matches what `js/scene3d.js` already does. Small text and accessibility are weaker than SVG.

## Verdict

1. **Keep GSAP as the timing backbone for the live site.** It drives both SVG (a) and Three.js (d) with the same timeline, seeks to audio time, has no install, and kept every bit of interactivity, bilingual DOM text and accessibility. For "best animation humanly possible" inside the site, invest in (d): instanced Three.js scenes driven by GSAP timelines with audio-time seeking. Keep (a) as the fallback/2.5D path. Both already have vendored libs.
2. **Use Motion Canvas (or Revideo if a headless CLI render is required) for produced, narrated MP4 clips**, such as trailers, the hero animation, or social posts. Its time-event workflow against a voice waveform was the nicest voice-sync experience I tried, and the default look was the most polished. It needs Node (available from PyPI), pinned `vite@4`, and a browser to render. Do not make it the site runtime.
3. **Manim** was the smoothest install and render on this machine, but it gives the least site-like look and no interactivity. Use it only for math-heavy explainers (gradient descent, PCA) where its strengths matter.
4. **Rive/Lottie:** not recommended for a code-generated, AI-authored curriculum, because both depend on GUI editors.

## Sources

Everything that follows was verified by running it in the prototypes above, except where the Why column says "not tested".

| Title | URL | Type | Trust (1-5) | Why |
|---|---|---|---|---|
| Motion Canvas: Time events | https://motioncanvas.io/docs/time-events | Official docs | 5 | `waitUntil` / editor-draggable events for voice sync (tested) |
| Motion Canvas: Quickstart | https://motioncanvas.io/docs/quickstart | Official docs | 5 | Project layout, `makeProject`, `?scene` imports, vite plugin |
| Revideo: renderVideo API | https://docs.re.video/api/renderer/renderVideo | Official docs | 4 | Headless render via `@revideo/renderer` (not tested) |
| Revideo: Rendering videos | https://docs.re.video/rendering-videos | Official docs | 4 | Parallel/partial render options (not tested) |
| Manim Community docs | https://docs.manim.community/en/stable/ | Official docs | 5 | Install, `Text`, `animate`, rate functions, CLI flags (tested) |
| manim-voiceover | https://voiceover.manim.community/ | Official plugin docs | 4 | Voice-sync path for Manim (not tested) |
| GSAP Timeline docs | https://gsap.com/docs/v3/GSAP/Timeline/ | Official docs | 5 | Labels, `seek`, `keyframes`, `eventCallback` (tested) |
| Three.js InstancedMesh | https://threejs.org/docs/#api/en/objects/InstancedMesh | Official docs | 5 | `setMatrixAt`, `setColorAt`, raycast `instanceId` (tested) |
| nodejs-wheel-binaries (PyPI) | https://pypi.org/project/nodejs-wheel-binaries/ | Package registry | 4 | Node + npm without a system install (tested) |
| npm: @motion-canvas/ffmpeg | https://www.npmjs.com/package/@motion-canvas/ffmpeg | Package registry | 4 | Peer dep `vite@4.x` caused the ERESOLVE (observed) |
| Chrome headless mode | https://developer.chrome.com/docs/chromium/headless | Official docs | 5 | `--headless=new --screenshot --virtual-time-budget` (tested with Edge) |
| Rive docs | https://rive.app/docs | Official docs | 4 | Confirms editor-authored `.riv` workflow (not tested) |
| Lottie (Airbnb lottie-web) | https://github.com/airbnb/lottie-web | Official repo | 4 | After Effects/Bodymovin export workflow (not tested) |
