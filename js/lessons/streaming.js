window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 04 · Streaming. Lessons on the board, English. */

/* ============ Batch vs streaming ============ */
DE_LESSONS.push({
  id: 'batch-stream', module: 'streaming', order: 1, icon: 'stream', view: 'board',
  title: { en: 'Once a day or right now? (batch vs streaming)' },
  level: 'Intermediate', minutes: 2, tags: ['batch', 'streaming', 'flink', 'spark', 'latency', 'lambda', 'kappa', 'micro-batch'],
  steps: [
    { title: { en: 'How fast do you need it?' }, short: { en: 'The question' } },
    { title: { en: 'Collect, then work' }, short: { en: 'Batch' } },
    { title: { en: 'Batch is good' }, short: { en: 'Why batch' } },
    { title: { en: 'It starts to rain' }, short: { en: 'Streaming' } },
    { title: { en: 'It never sleeps' }, short: { en: 'The price' } },
    { title: { en: 'Something in between' }, short: { en: 'Micro batch' } },
    { title: { en: 'One hour late?' }, short: { en: 'Which one' } },
    { title: { en: 'Most use both' }, short: { en: 'Both' } }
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

/* ============ Kafka ============ */
DE_LESSONS.push({
  id: 'kafka', module: 'streaming', order: 2, icon: 'queue', view: 'board',
  title: { en: 'How Kafka works (topics, partitions, consumers)' },
  level: 'Intermediate', minutes: 2, tags: ['kafka', 'partition', 'offset', 'consumer group', 'replication', 'lag', 'retention'],
  steps: [
    { title: { en: 'One slow team' }, short: { en: 'The problem' } },
    { title: { en: 'Write it down once' }, short: { en: 'The log' } },
    { title: { en: 'Cut it into parts' }, short: { en: 'Partitions' } },
    { title: { en: 'The same key, the same place' }, short: { en: 'The key' } },
    { title: { en: 'Readers share the work' }, short: { en: 'The group' } },
    { title: { en: 'A bookmark' }, short: { en: 'The offset' } },
    { title: { en: 'Maybe twice' }, short: { en: 'Twice' } },
    { title: { en: 'Reading deletes nothing' }, short: { en: 'Read again' } },
    { title: { en: 'Safe on two machines' }, short: { en: 'Copies' } },
    { title: { en: 'How far behind?' }, short: { en: 'The lag' } }
  ],
  deep: [
    { h: 'Vocabulary', body: `<table><tr><th>Term</th><th>Meaning</th></tr><tr><td>Broker</td><td>A Kafka server</td></tr><tr><td>Topic</td><td>Named stream</td></tr><tr><td>Partition</td><td>Ordered log; unit of parallelism</td></tr><tr><td>Offset</td><td>Position in a partition</td></tr><tr><td>Consumer group</td><td>Consumers sharing partitions</td></tr><tr><td>Lag</td><td>Latest offset − committed offset</td></tr><tr><td>Compacted topic</td><td>Keeps the latest message per key</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Need</th><th>Pick</th></tr>
      <tr><td>Many teams read the same events; replay last week; ordered per key; high volume</td><td>Kafka (or Confluent, MSK, Redpanda)</td></tr>
      <tr><td>Fully managed on one cloud, little to operate</td><td>Kinesis (AWS), Pub/Sub (GCP), Event Hubs (Azure, also speaks the Kafka protocol)</td></tr>
      <tr><td>A work queue: each job done once by any worker, retries, no replay needed</td><td>RabbitMQ or SQS (or Kafka share groups)</td></tr>
      <tr><td>A few hundred events a day between two services</td><td>A simple HTTP call or a database table; Kafka is too much to run</td></tr></table>
      <p><b>The cost:</b> a Kafka cluster needs capacity planning, upgrades and monitoring, or a managed bill. It pays off when several consumers need the same stream.</p>` },
    { h: 'Settings that matter', body: `<ul><li><b>Replication factor 3 and min.insync.replicas=2:</b> explicit choices that let you survive a broker failure. With two of the three down, writes fail with <code>NotEnoughReplicas</code> instead of risking silent loss.</li><li><b>acks=all and enable.idempotence=true:</b> the producer defaults since Kafka 3.0. Keep them; setting <code>acks=1</code> or certain retry settings quietly turns idempotence off.</li><li><b>Share groups</b> (KIP-932, "Queues for Kafka"): a newer group type where consumers can outnumber partitions, at the cost of per-partition ordering. The "consumers ≤ partitions" rule applies to classic consumer groups.</li><li><b>Partitions:</b> size for peak consumer throughput; adding later breaks key → partition mapping.</li><li><b>Schema registry</b> (Avro/Protobuf) for safe schema evolution.</li></ul>` },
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

/* ============ Windows, event time and watermarks ============ */
DE_LESSONS.push({
  id: 'windows-watermarks', module: 'streaming', order: 3, icon: 'clock', view: 'board',
  title: { en: 'Counting events that arrive late (windows and watermarks)' },
  level: 'Advanced', minutes: 2, tags: ['window', 'tumbling', 'sliding', 'session', 'event time', 'watermark', 'late data', 'checkpoint'],
  steps: [
    { title: { en: 'Orders never stop' }, short: { en: 'The question' } },
    { title: { en: 'Cut time into boxes' }, short: { en: 'Windows' } },
    { title: { en: 'Other boxes' }, short: { en: 'Other shapes' } },
    { title: { en: 'An order from the tunnel' }, short: { en: 'Late order' } },
    { title: { en: 'When it happened' }, short: { en: 'Event time' } },
    { title: { en: 'Wait a little' }, short: { en: 'Watermark' } },
    { title: { en: 'Longer or shorter?' }, short: { en: 'The trade' } },
    { title: { en: 'An hour late' }, short: { en: 'Too late' } },
    { title: { en: 'Measure first' }, short: { en: 'Remember' } }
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

/* ============ Delivery guarantees ============ */
DE_LESSONS.push({
  id: 'delivery-semantics', module: 'streaming', order: 4, icon: 'check', view: 'board',
  title: { en: 'No lost or repeated messages (delivery guarantees)' },
  level: 'Advanced', minutes: 2, tags: ['exactly once', 'at least once', 'at most once', 'idempotent consumer', 'offset commit', 'kafka transactions'],
  steps: [
    { title: { en: 'Two dollars back' }, short: { en: 'The question' } },
    { title: { en: 'Two things to do' }, short: { en: 'Two steps' } },
    { title: { en: 'Bookmark first' }, short: { en: 'At most once' } },
    { title: { en: 'Money first' }, short: { en: 'At least once' } },
    { title: { en: 'Make it safe to repeat' }, short: { en: 'Safe repeat' } },
    { title: { en: 'Seen it already' }, short: { en: 'Skip it' } },
    { title: { en: 'Exactly once?' }, short: { en: 'Exactly once' } },
    { title: { en: 'Expect it twice' }, short: { en: 'Remember' } }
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
      <li><b>The whole chain:</b> a source you can replay, state that is checkpointed with the offsets, and a sink that is idempotent or transactional. Miss one, and duplicates or losses come back.</li>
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
