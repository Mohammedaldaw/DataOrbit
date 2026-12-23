window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 08 · Interview practice (added in the 2026-12 upgrade). English only.
   Same running example: the food delivery app in Riyadh. */

/* ============ 1. Data system design ============ */
DE_LESSONS.push({
  id: 'system-design', module: 'interviews', order: 1, icon: 'dag', view: 'board',
  title: { en: 'Data system design, step by step' },
  level: 'Advanced', minutes: 2, tags: ['system design', 'interview', 'requirements', 'back of the envelope', 'architecture', 'kafka', 'lakehouse', 'streaming', 'trade-offs', 'failure modes'],
  steps: [
    { title: { en: 'Don\'t draw yet' }, short: { en: 'The question' } },
    { title: { en: 'Ask first' }, short: { en: 'Ask' } },
    { title: { en: 'A little math' }, short: { en: 'Count' } },
    { title: { en: 'Now draw' }, short: { en: 'Draw' } },
    { title: { en: 'Two roads' }, short: { en: 'Two roads' } },
    { title: { en: 'Go deep in one place' }, short: { en: 'Go deep' } },
    { title: { en: 'Make sales match' }, short: { en: 'Correct' } },
    { title: { en: 'Break it yourself' }, short: { en: 'Break it' } },
    { title: { en: 'Say why' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Common data design prompts and their twist', body: `<table><tr><th>Prompt</th><th>The part they really want to discuss</th></tr>
      <tr><td>Clickstream analytics for a website or app</td><td>Volume and late events: event time vs processing time, sessionization, partitioning by event date</td></tr>
      <tr><td>Replicate the production database into the warehouse</td><td>CDC vs batch extracts, deletes, schema changes, initial snapshot, ordering per key</td></tr>
      <tr><td>Real-time fraud or alerting</td><td>Stateful streaming, windows and watermarks, exactly-once vs idempotent sinks, latency budget</td></tr>
      <tr><td>A metrics platform everyone trusts</td><td>A semantic layer, conformed dimensions, data quality gates, ownership</td></tr>
      <tr><td>Features for machine learning</td><td>Point-in-time correctness, offline and online stores, training-serving skew</td></tr>
      <tr><td>Data for an AI assistant (RAG)</td><td>Chunking, embeddings, freshness of the index, permissions at retrieval, evaluation</td></tr></table>` },
    { h: 'Back-of-the-envelope cheat sheet', body: `<ul><li>A day has 86,400 seconds: 1 million a day ≈ 12 per second; 1 billion a day ≈ 11,600 per second.</li>
      <li>Plan for peaks of 2× to 5× the average, and say which you assumed.</li>
      <li>Bytes: 1 KB × 1 billion = 1 TB. Multiply by retention and replication factor for raw storage.</li>
      <li>Columnar formats often shrink JSON several times over; how much depends on the data, so state the ratio as an assumption.</li>
      <li>Round hard and keep moving: the goal is the order of magnitude, which decides whether one machine, a cluster, or a streaming system is needed.</li></ul>` },
    { h: 'What a strong answer shows', body: `<table><tr><th>Signal</th><th>What it looks like</th></tr>
      <tr><td>Scoping</td><td>Asks about users, freshness, correctness, scale and what is out of scope before drawing</td></tr>
      <tr><td>Numbers</td><td>Estimates throughput and storage, and lets the numbers drive the choices</td></tr>
      <tr><td>Data model</td><td>Says the grain first: one row per order, partitioned by order date, status changes in their own event fact, restaurants as a slowly changing dimension</td></tr>
      <tr><td>End-to-end design</td><td>Sources to consumers, including orchestration, quality checks and access control</td></tr>
      <tr><td>Depth</td><td>Goes deep on two or three parts: partitioning, idempotency, late data, schema evolution</td></tr>
      <tr><td>Operations</td><td>Monitoring, alerting, backfills, cost, and who owns what</td></tr>
      <tr><td>Trade-offs</td><td>Names an alternative for each choice and why it lost</td></tr></table>` },
    { h: 'Mistakes that sink the round', body: `<ul><li>Drawing boxes before asking a single question.</li><li>"Real-time" everywhere, without asking how fresh is fresh enough.</li><li>Naming tools instead of explaining what each box does and why.</li><li>No numbers, so no way to justify a cluster, a partition count or a cost.</li><li>Ignoring the boring parts: backfills, schema changes, data quality, and access control.</li><li>Not saying what breaks first.</li></ul>` }
  ],
  quiz: [
    { q: 'The interviewer says the dashboard must be "real-time". Your first move?', a: ['Propose Flink', 'Ask how fresh, for whom, and what it costs to be late', 'Propose Kafka', 'Draw the warehouse'], c: 1, why: 'Seconds vs minutes vs hours changes the design and its cost by a lot.' },
    { q: 'About how many events per second is 1 billion events a day, on average?', a: ['1,200', '11,600', '116,000', '1 million'], c: 1, why: '1,000,000,000 ÷ 86,400 ≈ 11,574.' },
    { q: 'Dashboards must be at most 5 minutes old. The usual best fit?', a: ['Nightly batch', 'Micro-batch every minute or so', 'Flink for everything', 'A cron job every hour'], c: 1, why: 'It meets the target at a fraction of the cost and operational load of full streaming.' },
    { q: 'Which design choice makes a bad transform deploy recoverable?', a: ['More dashboards', 'Keeping raw data replayable (bronze or the log) and idempotent rebuilds', 'Bigger warehouse', 'Turning off tests'], c: 1, why: 'If raw data is kept and writes are idempotent, you fix the code and backfill.' },
    { q: 'You do not know the average event size. What do you do?', a: ['Refuse to estimate', 'State an assumption (say 1 KB), compute, and move on', 'Ask for a week to measure', 'Skip the numbers'], c: 1, why: 'Interviewers want reasoning with stated assumptions, not exact figures.' }
  ],
  rules: ['<b>Five beats:</b> requirements, numbers, design, deep dives, failure modes.', '<b>Ask "how fresh, for whom"</b> before saying streaming.', '<b>Let the numbers pick the tools.</b>', '<b>Every box gets a "because"</b> and an alternative that lost.', '<b>Keep raw data replayable</b> and writes idempotent, so every failure has a recovery.'],
  interview: 'I follow five beats. First I clarify requirements: who uses the data, how fresh and how correct it must be, the scale, and what is out of scope. Then I estimate throughput and storage, because the numbers decide the tools. Then a high-level design end to end, usually CDC and events into a log like Kafka, a streaming path only where seconds matter, and a batch or micro-batch path into a lakehouse and warehouse with a dimensional model. I go deep on two or three areas such as freshness, idempotency and late data, and I finish with failure modes: what breaks, how we detect it, and how we recover, which is why raw data stays replayable. Throughout, I name each trade-off and the alternative I rejected.'
});
