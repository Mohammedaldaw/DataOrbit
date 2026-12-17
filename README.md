# DE Academy

Animated, narrated lessons on data engineering concepts. Plain HTML, CSS and JavaScript: no build step, no npm, no backend.

## Run it on your own PC

Double-click **`DE Academy.exe`** (or the "DE Academy" shortcut on the Desktop).

- It serves this folder at **http://localhost:8765** and opens it in your default browser.
- It stays in the system tray. Double-click the tray icon to open another tab; right-click → **Quit** to stop it.
- Double-clicking again while it runs just opens a new tab; it never starts twice.
- Progress (completed lessons, the step you stopped at, theme, voice settings) is saved by the browser for `localhost:8765`, so keep the port as it is and use the same browser.
- Keep the exe inside this folder, next to `index.html`. Edits to lessons show up on the next page refresh, with no rebuild needed.

Rebuild the exe after changing `launcher/DEAcademyLauncher.cs` (uses the C# compiler built into Windows):

```powershell
powershell -ExecutionPolicy Bypass -File launcher\build.ps1
```

Without the exe: `powershell -ExecutionPolicy Bypass -File serve.ps1` (port 8080, separate saved progress) or `python -m http.server 8765`.

## Host it for the whole company (later)

The site is static files, so any web server works. The `Dockerfile` and `deploy/k8s.yaml` are ready for that:

- **Docker:** `docker build -t de-academy:1.0 .` then `docker run -p 8080:8080 de-academy:1.0`.
- **Kubernetes:** `deploy/k8s.yaml` has a Deployment (2 replicas, health checks), a Service and an optional Ingress; set the Ingress host to your company domain.

Hosted copies save progress per person in each person's browser.

## Features

- **Real 3D animations** (`js/scene3d.js`, Three.js r158 + GSAP 3.12.5, vendored in `js/vendor/`): rounded blocks with soft shadows, data packets flying along tube paths, hover lift, drag to rotate, wheel to zoom, double-click to reset. The **2.5D / 3D** button in the corner of the stage switches back to the SVG isometric view (`js/iso.js`), and machines without WebGL fall back to it automatically. Two ways through a lesson: step through it yourself with the big **Back / Next** buttons (or ← →); each step animates, shows its subtitles and then waits, and the last step's button is **Finish**. Or press **Play with voice** to have it narrated from step 1, moving on by itself. Nothing advances on its own otherwise, and step changes ease in and out.
- **English and Saudi Arabic** (EN / عربي switch in the header): subtitles, notes and node info. Arabic subtitles are right-to-left.
- **Speaker choice, separate from the site language:** the 🔊 EN / 🔊 سعودي buttons in the player pick the narrator, so you can read the site in English and listen to the Saudi narrator.
- **Narration scripts** follow `docs/narration-style.md` (senior engineer talking to a teammate, humanized, white Najdi Arabic). The rewritten lines live in `js/lessons/narration-*.js` and override the original `say` text in the lesson files; remove those script tags from `index.html` to get the old scripts back.
- **Recorded narration, open-source and MIT-licensed:** English uses Chatterbox (Resemble AI) cloned from the *The Explainer* sample. Arabic is white Saudi (سعودية بيضاء), voiced by OmniVoice in VoiceStudio with the "Saudi Najdi Clone" voice (the default for `-Lang ar`; non-commercial). Scripts follow the v3 storytelling guide in `docs/narration-style.md`; `js/lessons/pilot-row-vs-column.js` is the first lesson in that style. Other engines remain available: `-Engine habibi` (Habibi Saudi), `-Engine silma` (Fusha), `-Engine chatterbox -Lang ar` (NAMAA Saudi). An Arabic or English narrator never falls back to the other language's voice: without a recording, the step shows subtitles only and the narrator button says "text only". Files are in `audio/en/…` and `audio/ar/…`, listed in `audio/manifest.js`. Each file is tied to a hash of the text it was made from; an edited step plays silently with subtitles until regenerated. No browser voices are used. The models run in `..\tts-lab` (Python 3.11 venv, CUDA). To (re)generate:

  ```powershell
  powershell -ExecutionPolicy Bypass -File tools\gen-voice.ps1            # English
  powershell -ExecutionPolicy Bypass -File tools\gen-voice.ps1 -Lang ar   # Saudi Arabic
  ```

  Only new or changed steps are generated; add `-Module …`, `-Lesson …`, or `-Force`. `-Engine voicestudio` still uses VoiceStudio/OmniVoice, which is licensed for non-commercial use only.
- **Favorites:** star any lesson; the Favorites tab lists them.
- Subtitles toggle (CC), speed and voice pickers, keyboard shortcuts (Space play/pause, ← → steps), clickable timeline; click any block in a diagram to see what it is.
- Every lesson also has a **Deep dive** (tables, SQL, code), a **Quiz** and **Rules of thumb**. A global **Cheatsheet** collects all rules.
- Progress is saved in your browser, and each lesson resumes at the step you left. Light and dark themes.
- Full transcript under every animation; on phones the diagram pans sideways.
- Accessibility: WCAG AA text contrast in both themes, visible keyboard focus, skip link, labelled controls, tab and step semantics, and animations that respect the OS "reduce motion" setting.

## Quality audit

`tools/audit.js` scans every page, every lesson step, both themes, and reports contrast failures, unlabelled controls, small touch targets, sideways scrolling, heading and landmark problems, and diagram layout bugs (overflowing labels, overlapping nodes, notes or tables off the canvas). In the browser console on the running site:

```js
const s = document.createElement('script'); s.src = 'tools/audit.js'; document.head.appendChild(s);
await DEAudit.sweep()   // { summary, issues }
```

Run it at desktop and phone widths after every change; the target is zero issues.

## Lessons

| Module | Lessons |
|---|---|
| Foundations | The data engineering lifecycle · OLTP vs OLAP · Row vs columnar storage · Normalization · Indexes · Transactions and ACID · SQL joins and fan-out · Window functions · Warehouse vs lake vs lakehouse · Distributed processing (Spark) |
| Data modeling | Star vs snowflake · Slowly changing dimensions · Types of fact tables · Data Vault · Marts and the semantic layer |
| Pipelines | ETL vs ELT · Ingesting from APIs · Change data capture · Medallion architecture · Idempotency and backfills · Orchestration with DAGs · dbt |
| Streaming | Batch vs streaming · Kafka · Windows, event time and watermarks · Delivery semantics |
| Storage at scale | Partitioning and file layout · Lakehouse table formats · Inside a cloud warehouse · Replication, failover and CAP · Cost optimization |
| Quality and AI | Data quality and contracts · Governance, security and privacy · MCP and AI agents · Using AI well as a data engineer · Data pipelines for AI (RAG) |

## Adding a lesson

Lessons are data in `js/lessons/*.js`. Push an object onto `window.DE_LESSONS`:

```js
DE_LESSONS.push({
  id: 'my-topic', module: 'pipelines', order: 6, icon: 'gear',
  title: 'My topic', level: 'Beginner', minutes: 5, summary: '…',
  metrics: [{ id: 'lat', label: 'Latency', v: '—' }],
  zones:  [{ id: 'z1', x: 40, y: 40, w: 300, h: 200, label: 'Area', tone: 'src' }],      // optional
  nodes:  [{ id: 'a', x: 150, y: 120, label: 'Source', sub: 'Postgres', icon: 'db', tone: 'src' }],
  edges:  [{ id: 'e1', from: 'a', to: 'b', tone: 'write', label: 'optional' }],
  tables: [{ id: 't1', x: 500, y: 300, w: 300, title: 'orders', cols: ['id'], rows: [['1']] }],
  steps: [
    { title: 'Step title', short: 'Short', say: 'Narration, one or more sentences.',
      do: [ { flow: 'e1', label: 'INSERT', count: 2 }, { metric: 'lat', v: '4 ms', tone: 'ok' } ] }
  ],
  deep: [{ h: 'Heading', body: '<p>HTML</p>' }],
  quiz: [{ q: 'Question?', a: ['A', 'B'], c: 1, why: 'Explanation' }],
  rules: ['<b>Rule.</b>'], interview: 'One-paragraph answer.'
});
```

The canvas is 1000 × 560. Positions are node centers. Step actions:

| Action | Effect |
|---|---|
| `{show:[ids]}` / `{hide:[ids]}` | Fade items in or out (persists) |
| `{focus:[ids]}` | Dim everything else (this step only) |
| `{note:id, text, below, w}` | Speech bubble on a node or table (this step only) |
| `{flow:edgeId, label, tone, count, gap, dur, delay, reverse, loop}` | Animate packets along an edge |
| `{rows:tableId, set:[...], mark:[i]}` | Replace table rows; `{c:[...], t:'new'\|'del'\|'old'\|'hot'\|'bad'\|'read'}` styles a row |
| `{metric:id, v, tone}` | Update a metric chip (`ok`, `warn`, `err`) |
| `{state:nodeId, s:'ok'\|'warn'\|'err'\|'hot'\|''}` | Node status ring (persists) |
| `{label:nodeId, text, sub}` / `{edgeLabel:edgeId, text}` | Change text (persists) |

Icons: db, server, user, users, app, queue, file, bucket, chart, gear, table, stream, api, clock, shield, check, bot, log, layers, lock, search, dag, cube, alert, folder, key, filter, snow, star.
Tones: src, store, proc, serve, user, stream. Edge tones: base, write, read, ok, warn, err, muted.
