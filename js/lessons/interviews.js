window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 08 · Interview practice (added in the 2026-12 upgrade). English only.
   Same running example: the food delivery app in Riyadh. */

/* ============ 1. Data system design ============ */
DE_LESSONS.push({
  id: 'system-design', module: 'interviews', order: 1, icon: 'dag', view: 'iso',
  title: { en: 'Data system design, step by step' },
  level: 'Advanced', minutes: 12, tags: ['system design', 'interview', 'requirements', 'back of the envelope', 'architecture', 'kafka', 'lakehouse', 'streaming', 'trade-offs', 'failure modes'],
  metrics: [
    { id: 'beat', label: { en: 'Interview beat' }, v: '—' },
    { id: 'scale', label: { en: 'Scale' }, v: '—' },
    { id: 'choice', label: { en: 'Key decision' }, v: '—' }
  ],
  nodes: [
    { id: 'iv', gx: 1.2, gy: -1.2, label: 'Interviewer', sub: 'design our order data platform', icon: 'user', tone: 'user' },
    { id: 'src', gx: 0, gy: 1, label: 'Sources', sub: 'orders DB, app events, GPS', icon: 'db', tone: 'src' },
    { id: 'cdc', gx: 1.8, gy: 1, label: 'Ingest', sub: 'CDC + event collector', icon: 'api', tone: 'proc', hidden: true },
    { id: 'kafka', gx: 3.6, gy: 1, label: 'Kafka', sub: 'RF 3, 7-day retention', icon: 'queue', tone: 'stream', size: 1.1, hidden: true },
    { id: 'flink', gx: 5.4, gy: -0.8, label: 'Stream', sub: 'Flink: live metrics', icon: 'stream', tone: 'proc', hidden: true },
    { id: 'serve', gx: 7.2, gy: -0.8, label: 'Live store', sub: 'Pinot or Redis', icon: 'server', tone: 'serve', hidden: true },
    { id: 'lake', gx: 5.4, gy: 2.8, label: 'Lakehouse', sub: 'Iceberg: bronze → gold', icon: 'bucket', tone: 'store', hidden: true },
    { id: 'wh', gx: 7.2, gy: 2.8, label: 'Warehouse + BI', sub: 'dbt models, dashboards', icon: 'chart', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'q', from: 'iv', to: 'src', tone: 'muted', dashed: true },
    { id: 'e1', from: 'src', to: 'cdc', tone: 'read', hidden: true },
    { id: 'e2', from: 'cdc', to: 'kafka', tone: 'write', hidden: true },
    { id: 'e3', from: 'kafka', to: 'flink', tone: 'stream', hidden: true },
    { id: 'e4', from: 'flink', to: 'serve', tone: 'write', hidden: true },
    { id: 'e5', from: 'kafka', to: 'lake', tone: 'write', hidden: true },
    { id: 'e6', from: 'lake', to: 'wh', tone: 'write', hidden: true }
  ],
  tables: [
    { id: 'tFmt', dock: 'tr', w: 460, title: 'the 45-minute shape', cols: ['minutes', 'beat', 'you produce'], hidden: true,
      rows: [['0 to 5', 'requirements', 'a written list, agreed'], ['5 to 10', 'estimates', 'events/s, GB a day, TB a year'], ['10 to 25', 'high-level design', 'boxes and arrows, end to end'], ['25 to 40', 'deep dives', '2 or 3 parts, in depth'], ['40 to 45', 'failure modes', 'what breaks, how you know, how you recover']] },
    { id: 'tReq', dock: 'tr', w: 460, title: 'requirements we agreed', cols: ['kind', 'requirement'], hidden: true,
      rows: [['functional', 'daily revenue by city and restaurant'], ['functional', 'live map: orders in flight per zone'], ['freshness', 'dashboards ≤ 5 min; live map in seconds'], ['correctness', 'revenue matches the orders DB exactly'], ['scale', '2M orders a day, 3 years of history'], ['out of scope', 'multi-region failover (say so)']] },
    { id: 'tEst', dock: 'tr', w: 460, title: 'back of the envelope', cols: ['quantity', 'math', 'result'], hidden: true,
      rows: [['orders/s', '2M ÷ 86,400', '≈ 23 avg, ≈ 120 peak'], ['events/s', '× 20 events per order', '≈ 460 avg, ≈ 2,300 peak'], ['raw per day', '40M events × 1 KB', '≈ 40 GB'], ['per year', '40 GB × 365', '≈ 15 TB raw'], ['as Parquet', 'assume about 5× smaller', '≈ 3 TB a year']] },
    { id: 'tArch', dock: 'tr', w: 460, title: 'one log, two paths', cols: ['path', 'serves', 'latency'], hidden: true,
      rows: [['Kafka → Flink → live store', 'live map, alerts', 'seconds'], ['Kafka → Iceberg → dbt → warehouse', 'revenue, history, ML features', 'minutes'], ['bronze in Iceberg', 'replays and backfills', 'on demand']] },
    { id: 'tModel', dock: 'tr', w: 460, title: 'the warehouse model', cols: ['table', 'grain', 'partition'], hidden: true,
      rows: [['fact_orders', 'one row per order', 'order_date'], ['fact_order_events', 'one row per status change', 'event_date'], ['dim_restaurant', 'one row per version (SCD2)', '—'], ['agg_revenue_daily', 'city × restaurant × day', 'date']] },
    { id: 'tFresh', dock: 'tr', w: 460, title: 'deep dive: is 5 minutes a streaming problem?', cols: ['option', 'latency', 'cost and effort'], hidden: true,
      rows: [['nightly batch', 'hours', 'lowest; misses the target'], ['micro-batch every minute', '1 to 2 min', 'moderate; a scheduled job'], ['streaming (Flink)', 'seconds', 'highest: state, watermarks, on-call']] },
    { id: 'tCorrect', dock: 'tr', w: 460, title: 'deep dive: revenue to the riyal', cols: ['risk', 'defense'], hidden: true,
      rows: [['duplicate events from retries', 'MERGE on order_id: idempotent writes'], ['late events', 'event-time partitions; rebuild the last 3 days'], ['cancelled after midnight', 'restate that order date'], ['silent drift', 'daily reconciliation with the orders DB']] },
    { id: 'tFail', dock: 'tr', w: 470, title: 'failure modes', cols: ['what breaks', 'how we know', 'recovery'], hidden: true,
      rows: [['a Kafka broker', 'under-replicated alert', 'RF 3, min ISR 2: nothing lost'], ['consumer lag grows', 'lag over threshold', 'add consumers, up to partitions'], ['breaking schema change', 'registry rejects it', 'compatibility rules, a contract'], ['a bad transform deploy', 'tests or checks fail', 'fix, backfill from bronze']] },
    { id: 'tTrade', dock: 'tr', w: 470, title: 'trade-offs said out loud', cols: ['we chose', 'over', 'because'], hidden: true,
      rows: [['Kafka', 'reading the DB directly', 'replay, many consumers, decoupling'], ['micro-batch', 'streaming everywhere', '5 minutes allows it; far cheaper'], ['lakehouse + warehouse', 'warehouse only', 'cheap history, many engines'], ['Pinot or Redis', 'the warehouse for live', 'fast reads under heavy load']] }
  ],
  steps: [
    { title: { en: 'One vague prompt, forty-five minutes, a fixed shape' }, short: { en: 'The shape' },
      say: { en: `A system design round gives you one vague prompt, like design the data platform for our orders, and forty five minutes. A fixed shape keeps you on track: requirements, numbers, design, deep dives, then failure modes.` },
      do: [{ focus: ['iv', 'src'] }, { show: ['tFmt'] }, { flow: 'q', label: 'design it' },
        { rows: 'tFmt', set: [{ c: ['0 to 5', 'requirements', 'a written list, agreed'], t: 'hot' }, ['5 to 10', 'estimates', 'events/s, GB a day, TB a year'], ['10 to 25', 'high-level design', 'boxes and arrows, end to end'], ['25 to 40', 'deep dives', '2 or 3 parts, in depth'], ['40 to 45', 'failure modes', 'what breaks, how you know, how you recover']], mark: [0] },
        { metric: 'beat', v: { en: 'the shape' } }, { metric: 'scale', v: '?' }, { metric: 'choice', v: '?' }] },
    { title: { en: 'Requirements: ask, then write them down' }, short: { en: 'Requirements' },
      say: { en: `First, ask questions and write the answers down. Who uses the data, how fresh must it be, how correct, and how much is there? Here, dashboards within five minutes, and revenue that matches the orders database exactly.` },
      do: [{ hide: ['tFmt'] }, { show: ['tReq'] }, { flow: 'q', label: 'who? how fresh?' },
        { rows: 'tReq', set: [['functional', 'daily revenue by city and restaurant'], ['functional', 'live map: orders in flight per zone'], { c: ['freshness', 'dashboards ≤ 5 min; live map in seconds'], t: 'hot' }, { c: ['correctness', 'revenue matches the orders DB exactly'], t: 'hot' }, ['scale', '2M orders a day, 3 years of history'], { c: ['out of scope', 'multi-region failover (say so)'], t: 'old' }], mark: [2, 3] },
        { metric: 'beat', v: { en: 'requirements' } }, { metric: 'scale', v: { en: '2M orders a day' } }, { metric: 'choice', v: { en: '≤ 5 min, exact revenue' } }] },
    { title: { en: 'Back of the envelope: turn the requirements into numbers' }, short: { en: 'Numbers' },
      say: { en: `Then, numbers. Two million orders a day is about twenty three a second, perhaps a hundred and twenty at peak. Twenty events per order at a kilobyte each is forty gigabytes a day, about fifteen terabytes a year raw.` },
      do: [{ hide: ['tReq'] }, { show: ['tEst'] }, { label: 'src', text: 'Sources', sub: '≈ 2,300 events/s at peak' },
        { rows: 'tEst', set: [{ c: ['orders/s', '2M ÷ 86,400', '≈ 23 avg, ≈ 120 peak'], t: 'new' }, { c: ['events/s', '× 20 events per order', '≈ 460 avg, ≈ 2,300 peak'], t: 'new' }, ['raw per day', '40M events × 1 KB', '≈ 40 GB'], { c: ['per year', '40 GB × 365', '≈ 15 TB raw'], t: 'hot' }, ['as Parquet', 'assume about 5× smaller', '≈ 3 TB a year']], mark: [0, 1, 3] },
        { metric: 'beat', v: { en: 'estimates' } }, { metric: 'scale', v: { en: '2,300 events/s peak' } }, { metric: 'choice', v: { en: 'modest: no exotic tech' } }] },
    { title: { en: 'High-level design: one log, two paths' }, short: { en: 'Design' },
      say: { en: `Now the boxes. Change data capture and an event collector feed Kafka, one log for everything. A stream path serves the live map in seconds. A batch path lands in a lakehouse, then dbt builds the warehouse.` },
      do: [{ hide: ['tEst'] }, { show: ['cdc', 'kafka', 'flink', 'serve', 'lake', 'wh', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6'] }, { flow: 'e2', label: 'one log' }, { flow: 'e4', label: 'seconds', delay: 600 }, { flow: 'e6', label: 'minutes', delay: 900 },
        { show: ['tArch'] }, { metric: 'beat', v: { en: 'high-level design' } }, { metric: 'scale', v: { en: '2,300 events/s peak' } }, { metric: 'choice', v: { en: 'Kafka + two paths' } }, { hide: ['iv', 'q'] }] },
    { title: { en: 'The data model: grain first' }, short: { en: 'Model' },
      say: { en: `Then the model. The order fact has one row per order, partitioned by order date. Status changes get their own event fact. Restaurants are a slowly changing dimension, so old reports keep their old names.` },
      do: [{ hide: ['tArch'] }, { show: ['tModel'] }, { focus: ['lake', 'wh'] }, { label: 'wh', text: 'Warehouse + BI', sub: 'fact_orders, dims, aggregates' },
        { rows: 'tModel', set: [{ c: ['fact_orders', 'one row per order', 'order_date'], t: 'hot' }, ['fact_order_events', 'one row per status change', 'event_date'], { c: ['dim_restaurant', 'one row per version (SCD2)', '—'], t: 'new' }, ['agg_revenue_daily', 'city × restaurant × day', 'date']], mark: [0, 2] },
        { metric: 'beat', v: { en: 'data model' } }, { metric: 'scale', v: { en: '≈ 3 TB a year' } }, { metric: 'choice', v: { en: 'star schema, SCD2' } }] },
    { title: { en: 'Deep dive: is five minutes a streaming problem?' }, short: { en: 'Freshness' },
      say: { en: `Deep dive one: is five minutes a streaming problem? Not really. A micro batch every minute meets it at a fraction of the cost. We keep true streaming for the live map, where seconds matter.` },
      do: [{ hide: ['tModel'] }, { show: ['tFresh'] }, { label: 'wh', text: 'Warehouse + BI', sub: 'dbt models, dashboards' }, { label: 'lake', text: 'Lakehouse', sub: 'micro-batch every minute' }, { focus: ['kafka', 'flink', 'lake'] }, { flow: 'e5', label: 'every minute' },
        { rows: 'tFresh', set: [{ c: ['nightly batch', 'hours', 'lowest; misses the target'], t: 'del' }, { c: ['micro-batch every minute', '1 to 2 min', 'moderate; a scheduled job'], t: 'new' }, ['streaming (Flink)', 'seconds', 'highest: state, watermarks, on-call']], mark: [1] },
        { metric: 'beat', v: { en: 'deep dive 1' } }, { metric: 'scale', v: { en: '≤ 5 min target' } }, { metric: 'choice', v: { en: 'micro-batch' } }] },
    { title: { en: 'Deep dive: revenue to the riyal' }, short: { en: 'Correctness' },
      say: { en: `Deep dive two: revenue to the riyal. Retries create duplicates, so writes merge on order id. Late events land in their real date, and the last three days are rebuilt. A daily check compares totals with the source.` },
      do: [{ hide: ['tFresh'] }, { show: ['tCorrect'] }, { label: 'lake', text: 'Lakehouse', sub: 'MERGE on order_id' }, { flow: 'e5', label: 'MERGE' }, { flow: 'e6', label: 'reconcile', delay: 700 },
        { rows: 'tCorrect', set: [{ c: ['duplicate events from retries', 'MERGE on order_id: idempotent writes'], t: 'new' }, { c: ['late events', 'event-time partitions; rebuild the last 3 days'], t: 'new' }, ['cancelled after midnight', 'restate that order date'], { c: ['silent drift', 'daily reconciliation with the orders DB'], t: 'hot' }], mark: [0, 1, 3] },
        { state: 'wh', s: 'ok' }, { metric: 'beat', v: { en: 'deep dive 2' } }, { metric: 'scale', v: '—' }, { metric: 'choice', v: { en: 'idempotent + reconciled' } }] },
    { title: { en: 'Failure modes: what breaks, how you know, how you recover' }, short: { en: 'Failures' },
      say: { en: `Last, say what breaks. A broker dies, and three replicas keep the data. Consumer lag grows, and an alert fires before dashboards go stale. A bad deploy corrupts a table, and we replay it from bronze.` },
      do: [{ hide: ['tCorrect'] }, { show: ['tFail'] }, { state: 'wh', s: '' }, { label: 'lake', text: 'Lakehouse', sub: 'Iceberg: bronze → gold' }, { state: 'kafka', s: 'warn' }, { flow: 'e5', label: 'replay from bronze' },
        { rows: 'tFail', set: [{ c: ['a Kafka broker', 'under-replicated alert', 'RF 3, min ISR 2: nothing lost'], t: 'hot' }, ['consumer lag grows', 'lag over threshold', 'add consumers, up to partitions'], ['breaking schema change', 'registry rejects it', 'compatibility rules, a contract'], { c: ['a bad transform deploy', 'tests or checks fail', 'fix, backfill from bronze'], t: 'new' }], mark: [0, 3] },
        { metric: 'beat', v: { en: 'failure modes' } }, { metric: 'scale', v: '—' }, { metric: 'choice', v: { en: 'replayable by design' } }] },
    { title: { en: 'Say every trade-off out loud' }, short: { en: 'Trade-offs' },
      say: { en: `Through all of it, name the trade offs. Kafka over direct reads, for replay and many consumers. Micro batch over streaming everywhere, because five minutes allows it. The reasons count for more than the boxes.` },
      do: [{ hide: ['tFail'] }, { show: ['tTrade'] }, { state: 'kafka', s: '' }, { focus: ['kafka', 'lake', 'serve'] },
        { rows: 'tTrade', set: [{ c: ['Kafka', 'reading the DB directly', 'replay, many consumers, decoupling'], t: 'hot' }, { c: ['micro-batch', 'streaming everywhere', '5 minutes allows it; far cheaper'], t: 'hot' }, ['lakehouse + warehouse', 'warehouse only', 'cheap history, many engines'], ['Pinot or Redis', 'the warehouse for live', 'fast reads under heavy load']], mark: [0, 1] },
        { metric: 'beat', v: { en: 'trade-offs' } }, { metric: 'scale', v: '—' }, { metric: 'choice', v: { en: 'every box has a because' } }] },
    { title: { en: 'Questions and numbers first, failures last' }, short: { en: 'Habit' },
      say: { en: `We spend the first five minutes on questions and numbers, say every trade off out loud, and save the last five for what breaks first.` },
      do: [{ hide: ['tTrade'] }, { show: ['iv', 'q'] }, { focus: ['iv', 'src', 'kafka', 'wh', 'serve'] }, { flow: 'q' }, { flow: 'e2', delay: 400 }, { flow: 'e6', delay: 800 },
        { metric: 'beat', v: { en: 'all five beats' }, tone: 'ok' }, { metric: 'scale', v: { en: 'numbers first' } }, { metric: 'choice', v: { en: 'reasons out loud' }, tone: 'ok' }] }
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
