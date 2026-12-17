window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 04 · Streaming. Isometric lessons, English. */

/* ============ 1. Batch vs streaming ============ */
DE_LESSONS.push({
  id: 'batch-stream', module: 'streaming', order: 1, icon: 'stream', view: 'iso',
  title: { en: 'Batch vs streaming' },
  level: 'Intermediate', minutes: 7, tags: ['batch', 'streaming', 'flink', 'spark', 'latency', 'lambda', 'kappa', 'micro-batch'],
  metrics: [
    { id: 'mode', label: { en: 'Mode' }, v: '—' },
    { id: 'lat', label: { en: 'Latency' }, v: '—' },
    { id: 'cost', label: { en: 'Complexity' }, v: '—' }
  ],
  zones: [
    { id: 'zB', gx: 1.8, gy: -0.3, gw: 3.6, gh: 0.9, label: 'Batch', tone: 'store' },
    { id: 'zS', gx: 1.8, gy: 1.7, gw: 3.6, gh: 0.9, label: 'Streaming', tone: 'stream', hidden: true }
  ],
  nodes: [
    { id: 'app', gx: 0, gy: 1, label: 'Mobile app', sub: 'orders + GPS events', icon: 'app', tone: 'user' },
    { id: 'lake', gx: 1.8, gy: 0, label: 'Files in lake', sub: 'hourly Parquet', icon: 'bucket', tone: 'store' },
    { id: 'spark', gx: 3.4, gy: 0, label: 'Nightly Spark job', sub: '02:00', icon: 'gear', tone: 'proc' },
    { id: 'rep', gx: 5, gy: 0, label: 'Daily report', sub: 'tomorrow morning', icon: 'chart', tone: 'serve' },
    { id: 'kafka', gx: 1.8, gy: 2, label: 'Kafka', sub: 'events topic', icon: 'queue', tone: 'stream', hidden: true },
    { id: 'flink', gx: 3.4, gy: 2, label: 'Flink job', sub: 'always running', icon: 'gear', tone: 'proc', hidden: true },
    { id: 'live', gx: 5, gy: 2, label: 'Surge pricing', sub: 'updated every 10 s', icon: 'chart', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'b1', from: 'app', to: 'lake', tone: 'write' },
    { id: 'b2', from: 'lake', to: 'spark', tone: 'read' },
    { id: 'b3', from: 'spark', to: 'rep', tone: 'write' },
    { id: 's1', from: 'app', to: 'kafka', tone: 'write', hidden: true },
    { id: 's2', from: 'kafka', to: 'flink', tone: 'write', hidden: true },
    { id: 's3', from: 'flink', to: 'live', tone: 'write', hidden: true }
  ],
  steps: [
    { title: { en: 'Data is born as events' }, short: { en: 'Events' },
      say: { en: `Most data is born as a stream of events: an order placed, a GPS ping, a payment. The only question is when you process them: all together later, or one by one as they arrive?` },
      do: [{ flow: 'b1', count: 4, gap: 280 }] },
    { title: { en: 'Batch: collect, then process' }, short: { en: 'Batch' },
      say: { en: `Batch processing collects events into files and processes a whole chunk on a schedule. Every night at two, a Spark job reads all of yesterday's files and writes the daily report.` },
      do: [{ flow: 'b1', count: 3, gap: 250 }, { flow: 'b2', label: 'all of 11-22', tone: 'read', delay: 900 }, { flow: 'b3', label: 'report', delay: 2300 },
        { metric: 'mode', v: 'batch' }, { metric: 'lat', v: { en: 'hours' }, tone: 'warn' }, { metric: 'cost', v: { en: 'low' }, tone: 'ok' }] },
    { title: { en: 'Why batch is still the default' }, short: { en: 'Strengths' },
      say: { en: `Batch is simple, cheap and easy to fix. The data for a day is complete when the job runs, and reprocessing is just running it again. Finance, most dashboards and model training are perfectly happy with last night's data.` },
      do: [{ state: 'rep', s: 'ok' }, { label: 'spark', text: 'Nightly Spark job', sub: 'complete data · easy reruns · cheap' }] },
    { title: { en: 'Streaming: seconds matter' }, short: { en: 'Streaming' },
      say: { en: `But some decisions can't wait for tomorrow. When it rains in Riyadh, orders jump and drivers are scarce. Surge pricing must react within seconds. Events go into Kafka, and an always-running Flink job updates the result continuously.` },
      do: [{ state: 'rep', s: '' }, { show: ['zS', 'kafka', 'flink', 'live', 's1', 's2', 's3'] }, { flow: 's1', count: 4, gap: 300 }, { flow: 's2', count: 4, gap: 300, delay: 900 }, { flow: 's3', count: 2, gap: 600, delay: 1800 },
        { metric: 'mode', v: 'streaming' }, { metric: 'lat', v: { en: 'seconds' }, tone: 'ok' }, { metric: 'cost', v: { en: 'higher' }, tone: 'warn' }] },
    { title: { en: 'What streaming costs you' }, short: { en: 'Costs' },
      say: { en: `Streaming jobs never stop, so you operate them like services: on-call, monitoring, upgrades without losing state. You must handle late and out-of-order events, and fixing a bug means replaying history. It's powerful, but much more work than batch.` },
      do: [{ show: ['zS', 'kafka', 'flink', 'live', 's1', 's2', 's3'] }, { state: 'flink', s: 'warn' }, { flow: 's2', count: 3 }, { label: 'flink', text: 'Flink job', sub: 'always on · late events · state · on-call' }] },
    { title: { en: 'Micro-batch and the middle ground' }, short: { en: 'Micro-batch' },
      say: { en: `In between sits micro-batch: process whatever arrived every few seconds or less. Spark Structured Streaming works this way by default. Many platforms combine paths: streaming for the few things that need seconds, and batch for complete, corrected history.` },
      do: [{ show: ['zS', 'kafka', 'flink', 'live', 's1', 's2', 's3'] }, { state: 'flink', s: '' }, { flow: 'b2', tone: 'read' }, { flow: 's2', delay: 300 }, { metric: 'lat', v: { en: 'seconds + hours' } }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Ask what a delay actually costs. Fraud, surge pricing, alerts: stream. Reports, finance, training: batch. Default to batch, and stream only where the business value of freshness pays for the extra complexity.` },
      do: [{ show: ['zS', 'kafka', 'flink', 'live', 's1', 's2', 's3'] }, { flow: 'b1' }, { flow: 's1', delay: 200 }, { flow: 's3', delay: 900 }] }
  ],
  deep: [
    { h: 'Batch, micro-batch, streaming', body: `<table><tr><th></th><th>Batch</th><th>Micro-batch</th><th>Streaming</th></tr><tr><td>Latency</td><td>Hours</td><td>Seconds–minutes</td><td>Milliseconds–seconds</td></tr><tr><td>Examples</td><td>Spark jobs, dbt</td><td>Spark Structured Streaming</td><td>Flink, Kafka Streams</td></tr><tr><td>Complexity</td><td>Low</td><td>Medium</td><td>High</td></tr><tr><td>Good for</td><td>Reports, finance, training</td><td>Near-real-time dashboards, lake ingestion</td><td>Fraud, surge pricing, alerting</td></tr></table>` },
    { h: 'Lambda vs Kappa', body: `<ul><li><b>Lambda:</b> a batch layer for correct history plus a speed layer for fresh results; two codebases.</li><li><b>Kappa:</b> everything is a stream; reprocess by replaying the log through the same code.</li></ul><p class="callout">Lakehouse tables blur the line: one table can take streaming writes and serve batch reads.</p>
      <p><b>Kappa reprocessing:</b> to fix a bug, start a second copy of the streaming job from an old offset and switch readers when it catches up. Kafka tiered storage keeps months of history cheaply on object storage, which makes long replays practical.</p>` },
    { h: 'Spark Structured Streaming modes', body: `<table><tr><th>Mode</th><th>Latency</th><th>Guarantee</th></tr>
      <tr><td>Micro-batch (default)</td><td>As low as about 100 ms per batch; usually seconds</td><td>Exactly-once with a replayable source and an idempotent or transactional sink</td></tr>
      <tr><td>Continuous processing</td><td>About 1 ms</td><td>At-least-once only; limited operations</td></tr>
      <tr><td>Newer real-time mode</td><td>Lower than micro-batch</td><td>Check the Spark docs for your version</td></tr></table>
      <p><b>Deciding:</b> ask what a delay costs. Fraud, pricing and alerts lose value in seconds; reports, finance and model training don't.</p>` }
  ],
  quiz: [
    { q: 'Finance needs revenue each morning. Best choice?', a: ['Flink streaming', 'Batch', 'Kappa', 'Session windows'], c: 1, why: 'Hours of latency are fine; batch is cheaper and simpler.' },
    { q: 'Which use case most justifies streaming?', a: ['Monthly report', 'Card fraud blocking', 'Model training', 'Yearly audit'], c: 1, why: 'Value disappears within seconds.' },
    { q: 'What is micro-batch?', a: ['Tiny files', 'Processing what arrived every few seconds/minutes', 'A streaming bug', 'A Kafka feature'], c: 1, why: 'A middle ground between batch and record-at-a-time.' },
    { q: 'Spark Structured Streaming\'s default mode and its guarantee?', a: ['Continuous, exactly-once', 'Micro-batch, exactly-once with a replayable source and idempotent sink', 'Batch only', 'Micro-batch, at-most-once'], c: 1, why: 'Continuous mode is faster but only at-least-once.' },
    { q: 'How does Kappa architecture fix a bug in past results?', a: ['Rewrite the batch layer', 'Replay the log through the fixed streaming job and switch over', 'Delete the topic', 'It can\'t'], c: 1, why: 'One code path; history is reprocessed by replaying the log.' }
  ],
  rules: ['<b>Batch by default.</b>', '<b>Stream when a delay has real cost</b> (fraud, pricing, alerts).', '<b>Streaming = operating a service</b> (state, late data, on-call).', '<b>Combine paths</b> when needed.'],
  interview: 'I choose batch unless the business value of fresh data justifies streaming. Streaming jobs are always-on services with state, late data and replay concerns, so I reserve them for cases like fraud or surge pricing, and often combine a streaming path with batch for complete history.'
});

/* ============ 2. Kafka ============ */
DE_LESSONS.push({
  id: 'kafka', module: 'streaming', order: 2, icon: 'queue', view: 'iso',
  title: { en: 'Kafka: topics, partitions, consumers' },
  level: 'Intermediate', minutes: 8, tags: ['kafka', 'partition', 'offset', 'consumer group', 'replication', 'lag', 'retention'],
  metrics: [
    { id: 'parts', label: { en: 'Partitions' }, v: '3' },
    { id: 'lag', label: { en: 'Consumer lag' }, v: '0' },
    { id: 'ret', label: { en: 'Retention' }, v: { en: '7 days' } }
  ],
  zones: [{ id: 'zT', gx: 2, gy: -0.1, gw: 1, gh: 3.2, label: 'topic: orders', tone: 'stream' }],
  nodes: [
    { id: 'p1', gx: 0, gy: 0.4, label: 'Checkout', sub: 'producer', icon: 'app', tone: 'src' },
    { id: 'p2', gx: 0, gy: 2.2, label: 'Payments', sub: 'producer', icon: 'app', tone: 'src' },
    { id: 'k0', gx: 2, gy: 0.2, label: 'partition 0', sub: 'offset …1204', icon: 'log', tone: 'stream' },
    { id: 'k1', gx: 2, gy: 1.3, label: 'partition 1', sub: 'offset …988', icon: 'log', tone: 'stream' },
    { id: 'k2', gx: 2, gy: 2.4, label: 'partition 2', sub: 'offset …1350', icon: 'log', tone: 'stream' },
    { id: 'c1', gx: 4.2, gy: 0.2, label: 'consumer A1', sub: 'reads P0, P1', icon: 'server', tone: 'serve', hidden: true },
    { id: 'c2', gx: 4.2, gy: 1.3, label: 'consumer A2', sub: 'reads P2', icon: 'server', tone: 'serve', hidden: true },
    { id: 'f', gx: 4.2, gy: 2.8, label: 'fraud detector', sub: 'own group', icon: 'shield', tone: 'proc', hidden: true }
  ],
  edges: [
    { id: 'w0', from: 'p1', to: 'k0', tone: 'write' },
    { id: 'w1', from: 'p1', to: 'k1', tone: 'write', route: 'yx' },
    { id: 'w2', from: 'p2', to: 'k2', tone: 'write' },
    { id: 'w3', from: 'p2', to: 'k1', tone: 'write', route: 'yx' },
    { id: 'r0', from: 'k0', to: 'c1', tone: 'read', hidden: true },
    { id: 'r1', from: 'k1', to: 'c1', tone: 'read', hidden: true, route: 'xy' },
    { id: 'r2', from: 'k2', to: 'c2', tone: 'read', hidden: true, route: 'xy' },
    { id: 'x0', from: 'k0', to: 'c2', tone: 'read', hidden: true, dashed: true, route: 'xy' },
    { id: 'x1', from: 'k1', to: 'c2', tone: 'read', hidden: true, dashed: true },
    { id: 'f2', from: 'k2', to: 'f', tone: 'muted', hidden: true, dashed: true, route: 'xy' }
  ],
  tables: [
    { id: 'tD', dock: 'tr', w: 450, title: 'is a confirmed write safe?', sub: 'RF 3, min.insync.replicas 2, acks=all', cols: ['situation', 'result'], hidden: true,
      rows: [['each partition', 'copies on 3 brokers'], ['producer, acks=all', 'waits for every in-sync copy'], ['1 broker down', '2 in sync: writes continue, nothing lost'], ['2 brokers down', 'NotEnoughReplicas error, no silent loss']] }
  ],
  steps: [
    { title: { en: 'A log, not a queue' }, short: { en: 'The log' },
      say: { en: `Kafka is a distributed, append-only log. Producers like checkout and payments write events to the end of the log, and consumers read at their own pace. They never talk to each other directly, so teams can change independently.` },
      do: [{ flow: 'w0', count: 2 }, { flow: 'w2', count: 2, delay: 300 }] },
    { title: { en: 'Topics split into partitions' }, short: { en: 'Partitions' },
      say: { en: `A topic, like orders, is split into partitions spread across servers called brokers. Each partition is an ordered, immutable sequence, and every message gets an increasing number in it, called the offset.` },
      do: [{ focus: ['k0', 'k1', 'k2', 'zT'] }, { label: 'k0', text: 'partition 0', sub: 'offsets … 1202, 1203, 1204 →' }] },
    { title: { en: 'The key picks the partition' }, short: { en: 'Keys' },
      say: { en: `When a producer sends a message with a key, like the order id, Kafka hashes it to choose the partition. The same key always goes to the same partition, so all events of one order stay in order.` },
      do: [{ flow: 'w0', label: 'key=101', count: 2 }, { flow: 'w1', label: 'key=102', delay: 400 }, { flow: 'w3', label: 'key=102', delay: 800 }, { flow: 'w2', label: 'key=103', delay: 600 }, { label: 'k1', text: 'partition 1', sub: 'hash(102) % 3 = 1 → here' }] },
    { title: { en: 'Order only within a partition' }, short: { en: 'Ordering' },
      say: { en: `Important: Kafka guarantees order inside a partition, not across the whole topic. Events for order one oh two are in order, but there's no global order between different orders. Total order would need one partition, and you'd lose all parallelism.` },
      do: [{ focus: ['k0', 'k1'] }] },
    { title: { en: 'Consumer groups share the work' }, short: { en: 'Groups' },
      say: { en: `Consumers join a group, and Kafka assigns each partition to exactly one consumer in the group. A1 reads partitions zero and one, A2 reads partition two. Work is split without anyone reading the same message twice.` },
      do: [{ show: ['c1', 'c2', 'r0', 'r1', 'r2'] }, { flow: 'r0', tone: 'read', count: 2 }, { flow: 'r1', tone: 'read', count: 2, delay: 200 }, { flow: 'r2', tone: 'read', count: 2, delay: 400 }] },
    { title: { en: 'Offsets are bookmarks' }, short: { en: 'Offsets' },
      say: { en: `Each group commits the offset it has processed, per partition. If a consumer restarts, it continues from the last committed offset. Commit after processing, and you get at-least-once delivery.` },
      do: [{ show: ['c1', 'c2', 'r0', 'r1', 'r2'] }, { label: 'c1', text: 'consumer A1', sub: 'committed: P0 @ 1198 · P1 @ 985' }, { metric: 'lag', v: { en: '9 msgs' }, tone: 'ok' }] },
    { title: { en: 'A consumer dies: rebalance' }, short: { en: 'Rebalance' },
      say: { en: `Consumer A1 crashes. Kafka notices the missing heartbeats and rebalances: its partitions move to A2, which continues from the committed offsets. Nothing is lost, a few messages may be processed twice, and lag grows while one consumer does all the work.` },
      do: [{ show: ['c1', 'c2', 'r2', 'x0', 'x1'] }, { state: 'c1', s: 'err' }, { label: 'c2', text: 'consumer A2', sub: 'reads P0, P1, P2' }, { flow: 'x0', tone: 'read', count: 2 }, { flow: 'x1', tone: 'read', count: 2, delay: 300 }, { flow: 'r2', tone: 'read', delay: 600 },
        { metric: 'lag', v: { en: '4,200 msgs' }, tone: 'warn' }] },
    { title: { en: 'Many groups, same data' }, short: { en: 'Fan-out' },
      say: { en: `Reading doesn't delete messages. The fraud team runs its own group and reads the same topic independently, with its own offsets. Messages stay for the retention period, so a new team can even replay a week of history.` },
      do: [{ show: ['c1', 'c2', 'r0', 'r1', 'r2', 'f', 'f2'] }, { flow: 'f2', tone: 'muted', count: 2 }, { state: 'f', s: 'ok' }] },
    { title: { en: 'Three copies, two in sync: a confirmed write survives a broker' }, short: { en: 'Durability' },
      say: { en: `How safe is a confirmed write? Each partition lives on three brokers. With acks all and min in sync replicas of two, one broker can die and writes continue. Lose two, and producers get an error instead of silent loss.` },
      do: [{ show: ['tD'] }, { focus: ['k0', 'k1', 'k2', 'tD'] }, { flow: 'w0', label: 'acks=all' },
        { rows: 'tD', set: [['each partition', 'copies on 3 brokers'], ['producer, acks=all', 'waits for every in-sync copy'], { c: ['1 broker down', '2 in sync: writes continue, nothing lost'], t: 'new' }, { c: ['2 brokers down', 'NotEnoughReplicas error, no silent loss'], t: 'bad' }], mark: [2, 3] },
        { label: 'k0', text: 'partition 0', sub: 'leader + 2 followers' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Partitions are the unit of parallelism: a consumer group can't have more active consumers than partitions. Key by the entity that needs ordering, and replicate partitions across three brokers. Current Kafka already waits for all replicas and drops retry duplicates by default, so don't switch that off. Then monitor consumer lag, and make consumers idempotent.` },
      do: [{ show: ['c1', 'c2', 'r0', 'r1', 'r2', 'f', 'f2'] }, { flow: 'w0' }, { flow: 'r0', tone: 'read', delay: 700 }, { hide: ['tD'] }, { label: 'k0', text: 'partition 0', sub: 'offsets … 1202, 1203, 1204 →' }] }
  ],
  deep: [
    { h: 'Vocabulary', body: `<table><tr><th>Term</th><th>Meaning</th></tr><tr><td>Broker</td><td>A Kafka server</td></tr><tr><td>Topic</td><td>Named stream</td></tr><tr><td>Partition</td><td>Ordered log; unit of parallelism</td></tr><tr><td>Offset</td><td>Position in a partition</td></tr><tr><td>Consumer group</td><td>Consumers sharing partitions</td></tr><tr><td>Lag</td><td>Latest offset − committed offset</td></tr><tr><td>Compacted topic</td><td>Keeps the latest message per key</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Need</th><th>Pick</th></tr>
      <tr><td>Many teams read the same events; replay last week; ordered per key; high volume</td><td>Kafka (or Confluent, MSK, Redpanda)</td></tr>
      <tr><td>Fully managed on one cloud, little to operate</td><td>Kinesis (AWS), Pub/Sub (GCP), Event Hubs (Azure, also speaks the Kafka protocol)</td></tr>
      <tr><td>A work queue: each job done once by any worker, retries, no replay needed</td><td>RabbitMQ or SQS (or Kafka share groups)</td></tr>
      <tr><td>A few hundred events a day between two services</td><td>A simple HTTP call or a database table; Kafka is too much to run</td></tr></table>
      <p><b>The cost:</b> a Kafka cluster needs capacity planning, upgrades and monitoring, or a managed bill. It pays off when several consumers need the same stream.</p>` },
    { h: 'Settings that matter', body: `<ul><li><b>Replication factor 3 and min.insync.replicas=2:</b> explicit choices that let you survive a broker failure.</li><li><b>acks=all and enable.idempotence=true:</b> the producer defaults since Kafka 3.0. Keep them; setting <code>acks=1</code> or certain retry settings quietly turns idempotence off.</li><li><b>Share groups</b> (KIP-932, "Queues for Kafka"): a newer group type where consumers can outnumber partitions, at the cost of per-partition ordering. The "consumers ≤ partitions" rule applies to classic consumer groups.</li><li><b>Partitions:</b> size for peak consumer throughput; adding later breaks key → partition mapping.</li><li><b>Schema registry</b> (Avro/Protobuf) for safe schema evolution.</li></ul>` },
    { h: 'What changed: KRaft and the new rebalance protocol', body: `<ul><li><b>No more ZooKeeper:</b> Kafka 4.0 (March 2025) removed it; clusters run KRaft only, with metadata managed by Kafka's own controller quorum. This still holds in Kafka 4.4 (October 2026).</li>
      <li><b>KIP-848:</b> the broker-side consumer rebalance protocol is generally available; consumers opt in with <code>group.protocol=consumer</code>. Rebalances become incremental instead of stop-the-world.</li>
      <li><b>Membership styles:</b> eager rebalancing revokes everything; cooperative (incremental) moves only what changes; static membership (<code>group.instance.id</code>) lets a restarting consumer keep its partitions.</li></ul>` },
    { h: 'More Kafka interview topics', body: `<ul><li><b>Log compaction</b> keeps the latest value per key; a tombstone (null value) deletes the key. Used for changelogs and CDC tables.</li>
      <li><b>Tiered storage</b> keeps old segments on object storage, so retention can be months without huge brokers.</li>
      <li><b>Kafka Connect</b> moves data in and out with connectors; single message transforms (SMTs) tweak records; dead-letter queues hold records that fail.</li>
      <li><b>KStream vs KTable</b> (Kafka Streams): a stream of events vs the latest value per key.</li>
      <li><b>Commit before vs after processing:</b> before gives at-most-once, after gives at-least-once.</li></ul>` }
  ],
  quiz: [
    { q: '6 partitions, 8 consumers in one classic consumer group. How many are active?', a: ['8', '6', '1', '3'], c: 1, why: 'One consumer per partition per group. (Share groups, from KIP-932, are the exception: there, consumers can outnumber partitions.)' },
    { q: 'All events of one order must be processed in sequence. Do what?', a: ['One partition', 'Use order_id as the key', 'Random keys', 'No replication'], c: 1, why: 'Same key → same partition → ordered.' },
    { q: 'What is consumer lag?', a: ['Network latency', 'Messages not yet processed by a group', 'Disk usage', 'Replication delay'], c: 1, why: 'End offset minus committed offset.' },
    { q: 'RF = 3, min.insync.replicas = 2, acks = all. Two brokers go down. What happens to writes?', a: ['They succeed silently with one copy', 'They fail with NotEnoughReplicas instead of risking loss', 'They go to the consumer', 'Kafka switches to ZooKeeper'], c: 1, why: 'Fewer in-sync replicas than the minimum means the write is refused.' },
    { q: 'Does Kafka 4.x need ZooKeeper?', a: ['Yes', 'No: since 4.0 it runs KRaft only', 'Only for consumer groups', 'Only with share groups'], c: 1, why: 'Kafka 4.0 removed ZooKeeper support.' }
  ],
  rules: ['<b>Partitions = parallelism.</b>', '<b>Order is per partition;</b> key by the entity.', '<b>Reading doesn\'t delete;</b> many groups can read.', '<b>RF 3 + min.insync.replicas=2; keep the acks=all and idempotence defaults.</b>', '<b>Monitor lag; idempotent consumers.</b>'],
  interview: 'Kafka is a replicated, partitioned append-only log. Keys decide partitions, so order is guaranteed per key. Consumer groups split partitions and commit offsets, giving at-least-once delivery, so consumers must be idempotent. I monitor lag and size partitions for peak parallelism.'
});

/* ============ 3. Windows, event time and watermarks ============ */
DE_LESSONS.push({
  id: 'windows-watermarks', module: 'streaming', order: 3, icon: 'clock', view: 'iso',
  title: { en: 'Windows, event time and watermarks' },
  level: 'Advanced', minutes: 8, tags: ['window', 'tumbling', 'sliding', 'session', 'event time', 'watermark', 'late data', 'checkpoint'],
  legend: [['write', 'event'], ['err', 'late event'], ['ok', 'result']],
  metrics: [
    { id: 'win', label: { en: 'Window' }, v: '—' },
    { id: 'wm', label: { en: 'Watermark' }, v: '—' }
  ],
  nodes: [
    { id: 'phones', gx: 0, gy: 1, label: 'Customer phones', sub: 'order events', icon: 'app', tone: 'user' },
    { id: 'tunnel', gx: 0, gy: 2.6, label: 'Phone in a tunnel', sub: 'offline 20 s', icon: 'app', tone: 'user', hidden: true },
    { id: 'kafka', gx: 1.7, gy: 1, label: 'Kafka', sub: 'orders', icon: 'queue', tone: 'stream' },
    { id: 'flink', gx: 3.4, gy: 1, label: 'Flink', sub: 'count per minute', icon: 'layers', tone: 'proc', size: 1.15 },
    { id: 'out', gx: 5.1, gy: 1, label: 'Orders / minute', sub: 'ops dashboard', icon: 'chart', tone: 'serve' },
    { id: 'side', gx: 5.1, gy: 2.6, label: 'Late events', sub: 'side output', icon: 'alert', tone: 'store', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'phones', to: 'kafka', tone: 'write' },
    { id: 'eT', from: 'tunnel', to: 'kafka', tone: 'err', hidden: true, route: 'yx' },
    { id: 'e2', from: 'kafka', to: 'flink', tone: 'write' },
    { id: 'e3', from: 'flink', to: 'out', tone: 'ok' },
    { id: 'e4', from: 'flink', to: 'side', tone: 'err', hidden: true }
  ],
  tables: [
    { id: 'tW', dock: 'tr', w: 400, title: 'orders per minute', cols: ['window', 'orders', 'state'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'Counting a stream that never ends' }, short: { en: 'The problem' },
      say: { en: `Operations wants orders per minute, live, to spot problems like a payment outage. But a stream never ends, so "count the orders" has no finish line. We cut the stream into windows of time and count each window.` },
      do: [{ flow: 'e1', count: 4, gap: 300 }, { flow: 'e2', count: 4, gap: 300, delay: 800 }] },
    { title: { en: 'Tumbling windows' }, short: { en: 'Tumbling' },
      say: { en: `Tumbling windows are fixed and don't overlap: ten o'clock to ten oh one, then ten oh one to ten oh two. Each event belongs to exactly one window. Perfect for orders per minute.` },
      do: [{ flow: 'e2', count: 3, gap: 300 }, { flow: 'e3', tone: 'ok', delay: 1200 }, { metric: 'win', v: { en: 'tumbling 1 min' } },
        { rows: 'tW', set: [['10:00–10:01', '412', 'closed'], { c: ['10:01–10:02', '388', 'open'], t: 'hot' }], mark: [1] }] },
    { title: { en: 'Sliding and session windows' }, short: { en: 'Other windows' },
      say: { en: `Sliding windows overlap: the last five minutes, updated every minute, which smooths out noise. Session windows have no fixed size: they group a user's activity and close after a gap of inactivity, like thirty minutes without opening the app.` },
      do: [{ focus: ['flink', 'tW'] }, { label: 'flink', text: 'Flink', sub: 'sliding: last 5 min, every 1 min · session: closes after 30 min quiet' }, { metric: 'win', v: { en: 'sliding · session' } }] },
    { title: { en: 'Event time vs processing time' }, short: { en: 'Event time' },
      say: { en: `Now the tricky part. A customer orders at ten o'clock and fifty eight seconds, but their phone is in a tunnel, and the event arrives twenty seconds later. By processing time it belongs to ten oh one. By event time, the timestamp on the event, it belongs to ten o'clock. For correct numbers, always window by event time.` },
      do: [{ show: ['tunnel', 'eT'] }, { flow: 'eT', label: 'event_time 10:00:58', tone: 'err', dur: 2600 }, { state: 'tunnel', s: 'warn' },
        { rows: 'tW', set: [{ c: ['10:00–10:01', '412 → 413?', 'already closed?'], t: 'bad' }, ['10:01–10:02', '388', 'open']], mark: [0] }] },
    { title: { en: 'Watermarks: how long to wait' }, short: { en: 'Watermark' },
      say: { en: `A watermark is the engine's estimate that all events up to a certain time have arrived. With thirty seconds allowed, the ten o'clock window stays open until the watermark passes ten oh one thirty. The late order is counted, and then the window is final.` },
      do: [{ show: ['tunnel', 'eT'] }, { flow: 'eT', tone: 'err', dur: 1600 }, { metric: 'wm', v: { en: 'max event time − 30 s' } },
        { rows: 'tW', set: [{ c: ['10:00–10:01', '413', 'final ✓'], t: 'new' }, ['10:01–10:02', '388', 'open']], mark: [0] }] },
    { title: { en: 'One idle partition stalls every window' }, short: { en: 'Idle partition' },
      say: { en: `Watermarks have a trap. Flink takes the lowest watermark across the Kafka partitions it reads. If one partition goes quiet, its watermark stops moving, and every window waits. An idle timeout lets Flink skip that partition.` },
      do: [{ label: 'kafka', text: 'Kafka', sub: 'partition 2: no events for 10 min' }, { state: 'kafka', s: 'warn' }, { metric: 'wm', v: { en: 'min of partitions: stuck' }, tone: 'err' },
        { rows: 'tW', set: [{ c: ['p0 watermark', '10:03:30', 'moving'], t: 'new' }, { c: ['p1 watermark', '10:03:31', 'moving'], t: 'new' }, { c: ['p2 watermark', '10:00:58', 'idle'], t: 'bad' }, { c: ['10:01–10:02', '388', 'waiting on p2'], t: 'bad' }, { c: ['fix', 'withIdleness', 'skip idle input'], t: 'new' }], mark: [2, 4] },
        { label: 'flink', text: 'Flink', sub: 'operator watermark = minimum of inputs' }] },
    { title: { en: 'Too late: side output' }, short: { en: 'Too late' },
      say: { en: `Some events arrive very late, like a phone that was off for an hour. Waiting forever would freeze every number. So events later than the allowed lateness go to a side output, where a batch job can correct the history, instead of being silently dropped.` },
      do: [{ show: ['tunnel', 'eT', 'side', 'e4'] }, { flow: 'e4', label: '1 h late', tone: 'err', count: 2 }, { state: 'side', s: 'warn' },
        { label: 'kafka', text: 'Kafka', sub: 'orders' }, { state: 'kafka', s: '' }, { metric: 'wm', v: { en: 'max event time − 30 s' } }, { label: 'flink', text: 'Flink', sub: 'count per minute' },
        { rows: 'tW', set: [['10:00–10:01', '413', 'final ✓'], ['10:01–10:02', '388', 'open']] }] },
    { title: { en: 'State and checkpoints' }, short: { en: 'Checkpoints' },
      say: { en: `To count, Flink keeps state: running totals for every open window. It checkpoints that state together with the Kafka offsets to durable storage. If a machine dies, it restores the last checkpoint and replays from those offsets: no event lost, none counted twice.` },
      do: [{ show: ['tunnel', 'eT', 'side', 'e4'] }, { state: 'flink', s: 'err' }, { label: 'flink', text: 'Flink', sub: 'crash → restore checkpoint + Kafka offsets' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Window by event time, never processing time. Pick the window type from the question. Set a watermark with allowed lateness that matches real delays, send later events to a side output, and checkpoint state with source offsets.` },
      do: [{ show: ['tunnel', 'eT', 'side', 'e4'] }, { state: 'flink', s: 'ok' }, { flow: 'e2', count: 2 }, { flow: 'e3', tone: 'ok', delay: 900 }] }
  ],
  deep: [
    { h: 'Window types', body: `<table><tr><th>Type</th><th>Shape</th><th>Example</th></tr><tr><td>Tumbling</td><td>Fixed, no overlap</td><td>Orders per minute</td></tr><tr><td>Sliding (hopping)</td><td>Fixed, overlapping</td><td>Last 5 min, every 1 min</td></tr><tr><td>Session</td><td>Activity + inactivity gap</td><td>App sessions</td></tr></table>` },
    { h: 'Flink SQL', body: `<pre><code>CREATE TABLE orders (
  order_id STRING, amount DECIMAL(10,2), event_time TIMESTAMP(3),
  WATERMARK FOR event_time AS event_time - INTERVAL '30' SECOND
) WITH ('connector' = 'kafka', 'topic' = 'orders', ...);

SELECT window_start, COUNT(*) AS orders
FROM TABLE(TUMBLE(TABLE orders, DESCRIPTOR(event_time), INTERVAL '1' MINUTE))
GROUP BY window_start, window_end;</code></pre>` },
    { h: 'Watermark failure modes and state', body: `<ul><li><b>Idle partitions:</b> an operator with several inputs uses the minimum watermark (Flink docs), so one silent partition holds back every window. Use <code>WatermarkStrategy.withIdleness(...)</code> (or <code>table.exec.source.idle-timeout</code> in Flink SQL).</li>
      <li><b>Allowed lateness vs watermark delay:</b> the watermark delay decides when a window first fires; allowed lateness keeps its state a while longer so late events update the result; after that, side outputs catch the rest.</li>
      <li><b>Spark:</b> <code>withWatermark</code> in append mode emits a window only after the watermark passes its end, so results arrive late by design; update mode emits early and revises.</li>
      <li><b>State growth:</b> without watermarks or state TTL, keyed state grows forever. Stream-stream joins need watermarks on both sides to clean up.</li>
      <li><b>Checkpoints vs savepoints:</b> checkpoints are automatic for recovery (aligned, or unaligned to cut latency under backpressure); savepoints are manual snapshots for upgrades and rescaling.</li>
      <li><b>Exactly-once scope:</b> a restore gives exactly-once for Flink's own state; external sinks need transactional or idempotent writes, or a dashboard may see a result twice.</li></ul>` }
  ],
  quiz: [
    { q: 'An order at 10:00:58 arrives at 10:01:20. Which time decides its window?', a: ['Processing time', 'Event time', 'Kafka time', 'The later'], c: 1, why: 'Event time is when it happened; results are correct and reproducible.' },
    { q: 'What does a watermark represent?', a: ['A label', 'An estimate that events up to time T have arrived', 'Newest offset', 'A checkpoint'], c: 1, why: 'It tells the engine when windows can close.' },
    { q: 'Events arriving after allowed lateness should…', a: ['Freeze all windows', 'Go to a side output for correction', 'Be silently dropped', 'Restart the job'], c: 1, why: 'Keep them for batch correction instead of losing them.' },
    { q: 'Events keep flowing but no window closes. One Kafka partition has been silent for an hour. Why?', a: ['The checkpoint failed', 'The operator\'s watermark is the minimum of its inputs, and the idle partition holds it back', 'Too many partitions', 'Event time is disabled'], c: 1, why: 'Configure an idleness timeout so idle inputs are ignored.' },
    { q: 'After a Flink restore, can a dashboard sink receive a window result twice?', a: ['Never', 'Yes, unless the sink is transactional or idempotent', 'Only in batch mode', 'Only without watermarks'], c: 1, why: 'Exactly-once covers Flink state; external effects need their own guarantee.' }
  ],
  rules: ['<b>Window by event time.</b>', '<b>Tumbling, sliding or session</b> — from the question.', '<b>Watermark + allowed lateness</b> matching real delays.', '<b>Very late → side output.</b>', '<b>Checkpoint state with offsets.</b>'],
  interview: 'In streaming I window by event time, choose tumbling, sliding or session windows from the question, set watermarks with allowed lateness that match real delays, route very late events to a side output for batch correction, and checkpoint state together with source offsets for exactly-once recovery.'
});

/* ============ 4. Delivery guarantees ============ */
DE_LESSONS.push({
  id: 'delivery-semantics', module: 'streaming', order: 4, icon: 'check', view: 'iso',
  title: { en: 'At-least-once, exactly-once' },
  level: 'Advanced', minutes: 7, tags: ['exactly once', 'at least once', 'at most once', 'idempotent consumer', 'offset commit', 'kafka transactions'],
  metrics: [
    { id: 'sem', label: { en: 'Guarantee' }, v: '—' },
    { id: 'wallet', label: { en: "Customer's cashback" }, v: '0 SAR' }
  ],
  nodes: [
    { id: 'prod', gx: 0, gy: 1, label: 'Payments service', sub: 'producer', icon: 'app', tone: 'src' },
    { id: 'kafka', gx: 1.7, gy: 1, label: 'Kafka', sub: 'payment_completed', icon: 'queue', tone: 'stream' },
    { id: 'cons', gx: 3.4, gy: 1, label: 'Cashback consumer', sub: 'credit 10 SAR', icon: 'gear', tone: 'proc', size: 1.1 },
    { id: 'db', gx: 5.1, gy: 1, label: 'Wallet DB', sub: 'balances', icon: 'db', tone: 'store' },
    { id: 'off', gx: 3.4, gy: 2.6, label: 'Committed offsets', sub: 'bookmark', icon: 'key', tone: 'serve' }
  ],
  edges: [
    { id: 'p', from: 'prod', to: 'kafka', tone: 'write' },
    { id: 'c', from: 'kafka', to: 'cons', tone: 'read' },
    { id: 'w', from: 'cons', to: 'db', tone: 'write' },
    { id: 'o', from: 'cons', to: 'off', tone: 'muted' }
  ],
  tables: [
    { id: 'tL', dock: 'tr', w: 400, title: 'what happened', cols: ['step', 'result'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'Every payment earns cashback' }, short: { en: 'The setup' },
      say: { en: `Each completed payment publishes an event, and a consumer credits ten riyals of cashback to the customer's wallet. Machines crash and networks drop, so the real question is: when something fails, does the customer get zero, ten, or twenty riyals?` },
      do: [{ flow: 'p', label: 'payment P-77' }, { flow: 'c', delay: 800 }, { flow: 'w', label: '+10', delay: 1600 }] },
    { title: { en: 'At-most-once: commit first' }, short: { en: 'At-most-once' },
      say: { en: `If the consumer commits the offset first and then credits the wallet, a crash in between means the event is marked done but never processed. The customer silently loses their cashback. That's at-most-once: no duplicates, but data loss.` },
      do: [{ flow: 'c' }, { flow: 'o', label: 'commit', delay: 700 }, { state: 'cons', s: 'err' }, { metric: 'sem', v: 'at-most-once' }, { metric: 'wallet', v: '0 SAR ✗', tone: 'err' },
        { rows: 'tL', set: [['1. commit offset', 'done'], { c: ['2. crash before credit', 'cashback lost'], t: 'bad' }] }] },
    { title: { en: 'At-least-once: process first' }, short: { en: 'At-least-once' },
      say: { en: `So we flip it: credit the wallet, then commit. Now a crash after the credit but before the commit means, after restart, the consumer reads the same event again and credits again. Twenty riyals. That's at-least-once: no loss, but duplicates.` },
      do: [{ state: 'cons', s: '' }, { flow: 'c' }, { flow: 'w', label: '+10', delay: 700 }, { flow: 'c', label: 'again', delay: 1600 }, { flow: 'w', label: '+10', delay: 2300 }, { metric: 'sem', v: 'at-least-once' }, { metric: 'wallet', v: '20 SAR ✗', tone: 'err' },
        { rows: 'tL', set: [['1. credit +10', 'done'], { c: ['2. crash before commit', 'offset not saved'], t: 'bad' }, { c: ['3. restart, read P-77 again', 'credit +10 again'], t: 'bad' }] }] },
    { title: { en: 'Idempotent consumer: effectively once' }, short: { en: 'Idempotent' },
      say: { en: `The practical fix: keep at-least-once delivery, but make the effect idempotent. Every event has a unique id. The consumer records processed ids in the same database transaction as the credit, with a unique constraint. When P seventy seven arrives again, the insert fails and the credit is skipped.` },
      do: [{ flow: 'c', label: 'P-77 again' }, { flow: 'w', label: 'already processed', tone: 'ok', delay: 800 }, { state: 'db', s: 'ok' }, { metric: 'sem', v: { en: 'effectively once' } }, { metric: 'wallet', v: '10 SAR ✓', tone: 'ok' },
        { rows: 'tL', set: [['BEGIN'], ['INSERT processed_events (P-77) -- unique'], ['UPDATE wallet SET balance = balance + 10'], { c: ['COMMIT · duplicate → skip', '10 SAR ✓'], t: 'new' }] }] },
    { title: { en: 'Producers duplicate too' }, short: { en: 'Producer side' },
      say: { en: `Duplicates also start at the producer: if it sends an event, the acknowledgement is lost, and it retries, Kafka may store the event twice. An idempotent producer, with enable idempotence set to true, lets the broker drop those retry duplicates.` },
      do: [{ flow: 'p', label: 'send', count: 2, gap: 500 }, { label: 'kafka', text: 'Kafka', sub: 'idempotent producer: retry kept as 1 copy' }] },
    { title: { en: 'Exactly-once inside the pipeline' }, short: { en: 'Exactly-once' },
      say: { en: `Engines like Kafka Streams and Flink offer exactly-once inside the pipeline, using transactions that commit the output and the offsets together. But once you write to an external system, like a wallet database or an email service, you still need idempotent writes.` },
      do: [{ flow: 'c' }, { flow: 'o', label: 'commit with output', tone: 'ok', delay: 700 }, { state: 'off', s: 'ok' }] },
    { title: { en: 'Exactly-once = replayable source + checkpointed state + safe sink' }, short: { en: 'The formula' },
      say: { en: `Put together, exactly once has three parts. A source we can replay, like Kafka. State checkpointed with the offsets. And a sink that is idempotent or transactional. Miss any one, and duplicates or losses come back.` },
      do: [{ rows: 'tL', set: [{ c: ['1. replayable source', 'Kafka keeps the events; reread from an offset'], t: 'new' }, { c: ['2. checkpointed state', 'offsets saved together with state'], t: 'new' }, { c: ['3. idempotent or transactional sink', 'unique event id, or Kafka transactions'], t: 'new' }, { c: ['= exactly-once effect', 'miss one part and it breaks'], t: 'hot' }], mark: [0, 1, 2, 3] },
        { label: 'cons', text: 'Cashback consumer', sub: 'replay + checkpoint + idempotent credit' }, { flow: 'c', tone: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Assume at-least-once: duplicates will happen. Give every event a unique id, process before committing, and make every effect idempotent, ideally recording the event id in the same transaction as the change. That's what people really mean by exactly-once.` },
      do: [{ flow: 'p' }, { flow: 'c', delay: 700 }, { flow: 'w', tone: 'ok', delay: 1400 }, { metric: 'wallet', v: '10 SAR ✓', tone: 'ok' }] }
  ],
  deep: [
    { h: 'The three guarantees', body: `<table><tr><th>Guarantee</th><th>Order of operations</th><th>Failure result</th></tr><tr><td>At-most-once</td><td>Commit, then process</td><td>Lost events</td></tr><tr><td>At-least-once</td><td>Process, then commit</td><td>Duplicates</td></tr><tr><td>Exactly-once (effectively)</td><td>At-least-once + idempotent effect, or transactional output + offsets</td><td>Neither</td></tr></table>` },
    { h: 'When each guarantee is good enough', body: `<table><tr><th>Business case</th><th>Acceptable</th><th>Why</th></tr>
      <tr><td>Clickstream for a trend chart, app metrics</td><td>At-most-once or plain at-least-once</td><td>A few lost or doubled events don't change the picture</td></tr>
      <tr><td>Loading events into a lakehouse table</td><td>At-least-once + MERGE / dedupe on event id</td><td>Cheap to dedupe downstream</td></tr>
      <tr><td>Money: cashback, payouts, wallet credits; sending SMS or email</td><td>Effectively-once: idempotent effect keyed by event id</td><td>Every duplicate costs money or annoys a customer</td></tr>
      <tr><td>Kafka-to-Kafka processing in Flink or Kafka Streams</td><td>Engine exactly-once (transactions)</td><td>Output and offsets commit together</td></tr></table>` },
    { h: 'Idempotent consumer', body: `<pre><code>BEGIN;
INSERT INTO processed_events (event_id) VALUES ('P-77');   -- PRIMARY KEY; fails if seen
UPDATE wallets SET balance = balance + 10 WHERE customer_id = 'C-17';
COMMIT;
-- on unique-violation: ROLLBACK and treat as already processed, then commit the offset</code></pre>` },
    { h: 'How Kafka exactly-once works', body: `<ul><li><b>Idempotent producer:</b> each producer gets an id and numbers its messages per partition, so the broker drops retried duplicates.</li>
      <li><b>Transactions:</b> a producer with a <code>transactional.id</code> writes output and consumed offsets in one atomic transaction (read-process-write). If an old instance of the same app wakes up, its epoch is lower and the broker fences it off: no zombie writes.</li>
      <li><b>Consumers must opt in:</b> <code>isolation.level=read_committed</code> hides aborted and still-open transactions; the default <code>read_uncommitted</code> shows them.</li>
      <li><b>The edge:</b> none of this covers writes to Postgres, an API or email. Those need an idempotency key or a transactional sink of their own.</li>
      <li><b>Streams without a key table:</b> dedupe on event id inside a watermark window, keeping the seen ids in state until the watermark passes.</li></ul>` }
  ],
  quiz: [
    { q: 'Process the event, then commit the offset. Guarantee?', a: ['At-most-once', 'At-least-once', 'Exactly-once', 'None'], c: 1, why: 'A crash before commit causes reprocessing, not loss.' },
    { q: 'Best way to avoid double cashback?', a: ['Disable retries', 'Record the event id with a unique constraint in the same transaction as the credit', 'Commit offsets first', 'Use one partition'], c: 1, why: 'Idempotent effect makes duplicates harmless.' },
    { q: 'Flink exactly-once writing to an external email API. Are duplicates impossible?', a: ['Yes', 'No — external side effects still need idempotency', 'Only on Sundays', 'Only with Avro'], c: 1, why: 'Engine guarantees cover its own state and transactional sinks.' },
    { q: 'Consumers see records from aborted Kafka transactions. Why?', a: ['A broker bug', 'They use the default read_uncommitted isolation level', 'Too many partitions', 'Compaction is on'], c: 1, why: 'Set isolation.level=read_committed.' },
    { q: 'What stops a "zombie" producer instance from writing after a new one took over?', a: ['Consumer lag', 'transactional.id fencing: the old epoch is rejected', 'Log compaction', 'acks=1'], c: 1, why: 'The broker only accepts the newest epoch for a transactional.id.' }
  ],
  rules: ['<b>Assume duplicates.</b>', '<b>Process, then commit.</b>', '<b>Unique event id + idempotent effect.</b>', '<b>Idempotent producers</b> for retries.', '<b>External side effects need their own idempotency.</b>'],
  interview: 'I design for at-least-once delivery and make effects idempotent: every event has a unique id, consumers process before committing offsets, and the event id is recorded in the same transaction as the change with a unique constraint. Engine-level exactly-once in Flink or Kafka Streams doesn\'t cover external side effects.'
});
