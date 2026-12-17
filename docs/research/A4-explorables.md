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
- Techniques: black-box then block diagram then stacked layers; color-coded vectors with labeled shapes (512 vs 64); one worked sentence traced with arrows; per-head attention views; a compact matrix form; animated decoding GIFs. Static, not interactive.
- Takeaway: a worked example with labeled shapes is the core technique for AI explainers. Go from black box to matrix form, one concept per figure.

**Polo Club, Transformer Explainer** - https://poloclub.github.io/transformer-explainer/
- Explains: a live GPT-2 (small) in the browser: tokens, embeddings, attention, MLP, next-token probabilities, temperature and top-k/top-p sampling.
- Techniques: hover tokens to see attention weights; enter your own text; temperature slider; switch top-k vs top-p; expandable embedding view.
- Takeaway: run the real model in the browser and let the reader change the sampling parameter. Note: the CNN Explainer and Diffusion Explainer from Polo Club were not opened and are not cited.

**The Pudding** - https://pudding.cool/
- Explains: data-driven visual stories (e.g., a 150-year history of pi's digits, mapping 100,000 moments of happiness).
- Techniques: listing page only; descriptions name interactive visualizations, an interactive IVF narrative in two perspectives, and archives. Scrollytelling was not confirmed on the page.
- Takeaway: pair a narrative with a data archive the reader can explore. Individual essays were not opened.

**Setosa, "Explained Visually"** - https://setosa.io/ev/ and https://setosa.io/ev/markov-chains/
- Explains: a series of short visual explainers (conditional probability, Markov chains, eigenvectors, PCA, OLS regression). The list page was read; the Markov chains page was opened.
- Techniques (Markov chain page): animated transitions with a speed control; state diagram and transition matrix as linked views; editable matrix with presets and random generation; input validation that flags rows not summing to 1. The list page does not describe interactions.
- Takeaway: the validation message and the state-diagram-plus-matrix pair are directly reusable for any "state machine" explainer (job states, CDC, Kafka offsets).

**Josh Comeau** - https://www.joshwcomeau.com/
- Explains: CSS and animation articles (SVG paths, flexbox/grid, spring animations, scroll-driven animation, squash and stretch).
- Techniques (homepage summaries only): interactive SVG guides; CSS-native motion. The opened page does not describe per-article interactions in detail.
- Takeaway: keep motion purposeful and respect reduced-motion; not a DE topic. Note: joshcomeau.com returned HTTP 403 and was not read; the www.joshwcomeau.com page was read instead.

**Sam Who (samwho.dev)** - https://samwho.dev/ and https://samwho.dev/load-balancing/
- Explains: systems topics as visual, interactive essays: Big O, reservoir sampling, Bloom filters, hashing, memory allocation, load balancing (and queueing, retries in professional pieces).
- Techniques (load balancing page, opened): play/pause and speed slider on live simulations; reset and shuffle server power; toggle between EWMA and full score; slider-driven single server with linked moving-average graph; linked percentile charts and histograms comparing algorithms; cumulative dropped-requests graph; a final free playground.
- Takeaway: the closest model for DE systems explainers. Simulate the system, compare algorithms with linked charts, and end with a playground. Build from the simplest example.

## 3) Sources

| Title | URL | Type | Trust (1-5) | Why |
|---|---|---|---|---|
| Explorable Explanations (Bret Victor) | https://worrydream.com/ExplorableExplanations/ | Essay | 5 | Primary definition of the genre and its principles |
| Up and Down the Ladder of Abstraction (Bret Victor) | https://worrydream.com/LadderOfAbstraction/ | Essay with interactive examples | 5 | Control / step up / step down method |
| Explorable Explanations hub (explorabl.es) | https://explorabl.es/ | Directory | 3 | Directory of examples; homepage listing did not load |
| Nicky Case (ncase.me) | https://ncase.me/ | Explorables index | 4 | Playable explorables and Nutshell expandable tool |
| Research Debt (Distill) | https://distill.pub/2017/research-debt/ | Essay | 5 | Argues explanation is research; interpretive labor |
| Bartosz Ciechanowski | https://ciechanow.ski/ | Interactive articles index | 5 | Moon article: camera, sliders, draggable bodies |
| Red Blob Games (Amit Patel) | https://www.redblobgames.com/ | Interactive guide index | 5 | Catalog of algorithm guides with interactive diagrams |
| Red Blob Games, A* introduction | https://www.redblobgames.com/pathfinding/a-star/introduction.html | Interactive guide | 5 | Step-through, draggable markers, side-by-side comparison |
| Seeing Theory (Brown) | https://seeing-theory.brown.edu/ | Interactive textbook | 4 | Six-chapter probability and statistics course; D3 visuals |
| Seeing Theory, frequentist inference | https://seeing-theory.brown.edu/frequentist-inference/index.html | Interactive module | 4 | Sample / resample buttons and confidence sliders |
| A visual introduction to machine learning (R2D3) | https://r2d3.us/visual-intro-to-machine-learning-part-1/ | Visual essay | 5 | Scroll-paced decision tree explainer; hover tracing |
| The Illustrated Transformer (Jay Alammar) | https://jalammar.github.io/illustrated-transformer/ | Static visual article | 5 | Labeled shapes, worked example, black box to matrix |
| Transformer Explainer (Polo Club) | https://poloclub.github.io/transformer-explainer/ | Interactive explainer | 4 | Runs GPT-2 live; hover attention; temperature slider |
| The Pudding | https://pudding.cool/ | Visual essay publication | 4 | Listing only; examples of data-driven narrative |
| Explained Visually (Setosa) | https://setosa.io/ev/ | Series index | 4 | Topic list and style reference |
| Explained Visually: Markov chains (Setosa) | https://setosa.io/ev/markov-chains/ | Interactive explainer | 5 | Linked state diagram and matrix; input validation |
| Josh Comeau (www.joshwcomeau.com) | https://www.joshwcomeau.com/ | Blog index | 4 | Motion and CSS interactive guides; summaries only |
| Sam Who, Load balancing | https://samwho.dev/load-balancing/ | Interactive essay | 5 | Simulation controls, linked charts, algorithm comparison |
| Sam Who (index) | https://samwho.dev/ | Index | 5 | Topic list for systems explainers (Bloom filters, hashing, etc.) |

Not opened, so not cited: blog.ncase.me "How I make explorable explanations" (returned 404); joshcomeau.com (returned 403); CNN Explainer and Diffusion Explainer (Polo Club); individual Pudding stories; other Sam Who articles beyond load balancing.
