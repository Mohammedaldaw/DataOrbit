window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 03 · Pipelines. Lessons on the board, English. */

/* ============ ETL vs ELT ============ */
DE_LESSONS.push({
  id: 'etl-elt', module: 'pipelines', order: 1, icon: 'gear', view: 'board',
  title: { en: 'Clean before or after loading? (ETL vs ELT)' },
  level: 'Beginner', minutes: 2, tags: ['dbt', 'fivetran', 'airbyte', 'transform', 'warehouse'],
  steps: [
    { title: { en: 'Bring the data together' }, short: { en: 'The question' } },
    { title: { en: 'ETL: clean it on the way' }, short: { en: 'ETL' } },
    { title: { en: 'What was thrown away' }, short: { en: 'The problem' } },
    { title: { en: 'ELT: clean it later' }, short: { en: 'ELT' } },
    { title: { en: 'One more piece of SQL' }, short: { en: 'The answer' } },
    { title: { en: 'Fix it and run it again' }, short: { en: 'Mistakes' } },
    { title: { en: 'Why not always?' }, short: { en: 'Why now' } },
    { title: { en: 'When to clean first' }, short: { en: 'The exception' } },
    { title: { en: 'Load it raw' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Side by side', body: `<table><tr><th></th><th>ETL</th><th>ELT</th></tr><tr><td>Transform runs on</td><td>Separate engine (Informatica, SSIS, Spark)</td><td>The warehouse (SQL, dbt)</td></tr><tr><td>Raw data kept</td><td>Usually not</td><td>Yes</td></tr><tr><td>Change logic</td><td>Change pipeline, re-extract</td><td>Change SQL, rebuild from raw</td></tr><tr><td>Privacy</td><td>Easier: sensitive data never lands</td><td>Needs masking and access control</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>Cloud warehouse or lakehouse, questions keep changing, analysts write SQL</td><td>ELT: land raw with Fivetran / Airbyte, transform with dbt</td></tr>
      <tr><td>Data that legally must not enter the platform (national IDs, card numbers)</td><td>Transform before load: drop, hash or tokenize on the way in</td></tr>
      <tr><td>Huge, low-value raw data (verbose device logs)</td><td>Filter or aggregate before landing; keep only what's needed</td></tr>
      <tr><td>An on-prem warehouse with little spare compute</td><td>Classic ETL on a separate engine (SSIS, Informatica, Spark)</td></tr>
      <tr><td>Most real platforms</td><td>Both: light filtering and masking on the way in, heavy logic inside</td></tr></table>` },
    { h: 'Reverse ETL', body: `<p>Reverse ETL pushes modeled data back into operational tools: churn-risk scores into the CRM, VIP flags into the support tool. Tools: Hightouch, Census, or a small custom job.</p>` },
    { h: 'Incremental loads and their traps', body: `<ul><li><b>Use <code>&gt;=</code> plus dedupe, not <code>&gt;</code>:</b> rows sharing the last timestamp, or transactions that commit late with an older timestamp, are skipped by a strict filter. dbt's own incremental example looks back three days. That overlap reads some rows twice, and the dedupe removes them.</li>
      <li><b>An auto-increment id misses updates:</b> it only finds new rows. Use an updated timestamp or CDC.</li>
      <li><b>Hard deletes are invisible</b> to any watermark. Use soft deletes, CDC, or a periodic full key compare.</li>
      <li><b>Commit the watermark after the data,</b> in the same transaction where possible, so a crash can't skip a window.</li>
      <li><b>Reconcile:</b> compare row counts and totals with the source on a schedule; incremental loads drift silently.</li></ul>
      <p><b>EtLT:</b> most real pipelines do a small "t" in flight (hash or drop PII, fix encodings) and the big "T" in the warehouse.</p>` }
  ],
  quiz: [
    { q: 'Main reason ELT became the default?', a: ['SQL is easier', 'Cheap storage and elastic compute in the cloud', 'ETL tools disappeared', 'No transformations needed'], c: 1, why: 'Keeping raw data became affordable and in-warehouse compute scales.' },
    { q: 'National ID numbers must never enter analytics. Which approach?', a: ['ELT, mask later', 'Drop or hash them before load', 'Load raw', 'Reverse ETL'], c: 1, why: 'If data must not land, remove it on the way in.' },
    { q: 'What does dbt\'s ref() give you?', a: ['A connection', 'Dependencies between models and the right build order', 'A test', 'A secret'], c: 1, why: 'ref() builds the DAG and resolves schemas per environment.' },
    { q: 'An incremental load filters updated_at > last_watermark. What can it miss?', a: ['Nothing', 'Rows with the same timestamp as the watermark and late-committing rows', 'Only deletes', 'Only inserts'], c: 1, why: 'Use >= with an overlap window and dedupe on the key.' },
    { q: 'Which change can no watermark ever see?', a: ['An insert', 'An update', 'A hard delete', 'A late insert'], c: 2, why: 'The row is gone; use CDC, soft deletes or a full key compare.' }
  ],
  rules: ['<b>Default to ELT:</b> land raw, transform with tested SQL.', '<b>Raw data lets you replay</b> and answer new questions.', '<b>Mask or drop forbidden data before load.</b>', '<b>Treat SQL like code.</b>'],
  interview: 'ETL transforms on a separate engine and loads only results; ELT lands raw copies and transforms inside the warehouse with tools like dbt. I default to ELT for replayability and flexibility, but remove or mask data that must never land.'
});

/* ============ Ingesting from APIs ============ */
DE_LESSONS.push({
  id: 'api-ingestion', module: 'pipelines', order: 2, icon: 'api', view: 'board',
  title: { en: 'Getting data from an API' },
  level: 'Intermediate', minutes: 2, tags: ['rest api', 'pagination', 'rate limit', 'watermark', 'incremental', 'retry', 'secrets'],
  steps: [
    { title: { en: 'A door, not a database' }, short: { en: 'The door' } },
    { title: { en: 'Ask for everything?' }, short: { en: 'Everything' } },
    { title: { en: 'Remember where you stopped' }, short: { en: 'Watermark' } },
    { title: { en: 'Follow the bookmark' }, short: { en: 'Pages' } },
    { title: { en: 'When the door says no' }, short: { en: 'Errors' } },
    { title: { en: 'Some payments are late' }, short: { en: 'Late ones' } },
    { title: { en: 'Save it as it came' }, short: { en: 'Raw copy' } },
    { title: { en: 'Save first, then move the note' }, short: { en: 'The order' } }
  ],
  deep: [
    { h: 'A robust incremental pull (Python sketch)', body: `<pre><code>since = state.get("payments_watermark") - timedelta(hours=1)   # overlap
cursor, max_seen = None, since
while True:
    r = get("/payments", params={"updated_since": since.isoformat(), "cursor": cursor, "limit": 100})
    if r.status_code == 429:
        time.sleep(int(r.headers.get("Retry-After", 30))); continue
    r.raise_for_status()                      # 401/403 → fail fast, alert
    body = r.json()
    write_raw(body, prefix=f"raw/payments/ingested_at={run_hour}/")
    max_seen = max([max_seen, *(p["updated_at"] for p in body["data"])])   # safe on an empty page
    cursor = body.get("next_cursor")
    if not cursor: break
state.set("payments_watermark", max_seen)       # only after everything landed</code></pre>` },
    { h: 'Checklist', body: `<ul><li>Incremental by updated timestamp or change feed; save the watermark after success.</li><li>Cursor pagination; handle empty pages.</li><li>Backoff on 429/5xx; fail fast on 4xx auth errors.</li><li>Overlap window + dedupe on primary key downstream.</li><li>Land raw responses with ingestion metadata.</li><li>Secrets in a manager (Azure Key Vault, AWS Secrets Manager), never in code.</li><li>Tools like Airbyte, dlt or Fivetran do much of this for common APIs.</li></ul>` },
    { h: 'When to use which', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>A popular SaaS API (Salesforce, Stripe, HubSpot)</td><td>A managed connector (Fivetran, Airbyte): pagination, retries and schema changes are handled</td></tr>
      <tr><td>A niche or partner API with no connector</td><td>A custom puller (or dlt) following the checklist above</td></tr>
      <tr><td>The provider can push events to you</td><td>Webhooks into a queue, plus a nightly pull to catch anything missed</td></tr>
      <tr><td>You can reach the provider's database or a replica</td><td>CDC or a direct extract instead of the API</td></tr>
      <tr><td>The API has no "updated since" filter</td><td>A full pull of small tables only; ask the provider for a change feed or export</td></tr></table>` },
    { h: 'Pagination, retries and webhooks in depth', body: `<table><tr><th>Pagination</th><th>How</th><th>Problem</th></tr>
      <tr><td>Offset</td><td><code>?page=7</code> or <code>?offset=600</code></td><td>Rows inserted while paging shift pages, so rows skip or repeat; deep offsets get slower</td></tr>
      <tr><td>Cursor</td><td>The API returns an opaque <code>next_cursor</code></td><td>Stable; you can't jump to page 50</td></tr>
      <tr><td>Keyset</td><td><code>WHERE (updated_at, id) &gt; (last_ts, last_id)</code></td><td>Needs a unique tie-breaker (the id), or equal timestamps get skipped</td></tr></table>
      <ul><li><b>Retries:</b> retry 429, 5xx and timeouts only. Use exponential backoff with <b>full jitter</b>, sleep a random time between 0 and the backoff cap, so many clients don't retry in waves. Retry at one layer only, or retries multiply.</li>
      <li><b>Idempotency keys:</b> when your job POSTs to an API, send a unique key so a retried request isn't applied twice.</li>
      <li><b>OAuth:</b> client-credentials flow for machine-to-machine jobs; authorization-code flow when acting for a user.</li>
      <li><b>Webhooks:</b> verify the HMAC signature, dedupe on the event id, answer fast and process from a queue, and keep a periodic reconciliation pull for missed events.</li></ul>` }
  ],
  quiz: [
    { q: 'When should the job save the new watermark?', a: ['Before calling the API', 'After all data has landed successfully', 'Every page', 'Never'], c: 1, why: 'Saving early would skip data if the run fails midway.' },
    { q: 'The API returns 401 Unauthorized. What should the job do?', a: ['Retry forever', 'Fail fast and alert — retrying won\'t fix credentials', 'Skip the page', 'Lower the page size'], c: 1, why: 'Auth errors are not transient.' },
    { q: 'Why look back an hour before the watermark?', a: ['To slow down', 'To catch late or backdated updates; dedupe handles repeats', 'APIs require it', 'To fill partitions'], c: 1, why: 'Overlap + dedupe avoids missing late records.' },
    { q: 'A thousand jobs all get 503 at once and back off exactly 1, 2, 4 seconds. What goes wrong?', a: ['Nothing', 'They retry in synchronized waves; add random jitter', 'The API speeds up', 'They lose data'], c: 1, why: 'Full jitter spreads retries across the backoff window.' },
    { q: 'You receive webhooks. Which is NOT needed?', a: ['Verify the HMAC signature', 'Dedupe on the event id', 'A periodic reconciliation pull', 'Retrying 401 errors forever'], c: 3, why: 'Auth errors are not transient; the other three are the standard webhook checklist.' }
  ],
  rules: ['<b>Incremental with a watermark</b>, saved after success.', '<b>Cursor pagination</b> over page numbers.', '<b>Backoff on 429/5xx; fail fast on auth errors.</b>', '<b>Overlap the window, dedupe on id.</b>', '<b>Land raw JSON; secrets in a manager.</b>'],
  interview: 'For API ingestion I pull incrementally using a watermark saved only after a successful load, follow cursor pagination, back off on 429 and 5xx while failing fast on auth errors, overlap the time window and deduplicate on the primary key, land raw JSON with ingestion metadata, and keep credentials in a secrets manager.'
});

/* ============ Change data capture ============ */
DE_LESSONS.push({
  id: 'cdc', module: 'pipelines', order: 3, icon: 'log', view: 'board',
  title: { en: 'Copying only what changed (CDC)' },
  level: 'Intermediate', minutes: 2, tags: ['debezium', 'wal', 'binlog', 'kafka', 'replication slot', 'outbox', 'merge'],
  steps: [
    { title: { en: 'A copy that stays fresh' }, short: { en: 'The copy' } },
    { title: { en: 'Ask once a night?' }, short: { en: 'Every night' } },
    { title: { en: 'You only see the last one' }, short: { en: 'Missed steps' } },
    { title: { en: 'The database writes it down' }, short: { en: 'The log' } },
    { title: { en: 'Read the log' }, short: { en: 'CDC' } },
    { title: { en: 'One order, one place' }, short: { en: 'Kafka' } },
    { title: { en: 'Apply it to the copy' }, short: { en: 'Apply' } },
    { title: { en: 'How do you start?' }, short: { en: 'The start' } },
    { title: { en: 'Watch how far behind it is' }, short: { en: 'The warning' } }
  ],
  deep: [
    { h: 'Query-based vs log-based', body: `<table><tr><th></th><th>Query-based</th><th>Log-based</th></tr><tr><td>Deletes</td><td>No (unless soft deletes)</td><td>Yes</td></tr><tr><td>Intermediate changes</td><td>Lost</td><td>Every change</td></tr><tr><td>Latency</td><td>Minutes–hours</td><td>Seconds</td></tr><tr><td>Source load</td><td>Scans</td><td>Reads the log</td></tr></table>` },
    { h: 'Applying events', body: `<pre><code>MERGE INTO silver.orders t
USING (SELECT * FROM batch QUALIFY ROW_NUMBER() OVER (PARTITION BY id ORDER BY lsn DESC) = 1) s
ON t.id = s.id
WHEN MATCHED AND s.op = 'd' THEN DELETE
WHEN MATCHED THEN UPDATE SET status = s.status, amount = s.amount
WHEN NOT MATCHED AND s.op &lt;&gt; 'd' THEN INSERT (id, status, amount) VALUES (s.id, s.status, s.amount);</code></pre>` },
    { h: 'When to use which', body: `<table><tr><th>Table</th><th>Pick</th></tr>
      <tr><td>Orders, payments, wallets: rows are updated and deleted, and every status matters</td><td>Log-based CDC (Debezium, Fivetran HVR, AWS DMS)</td></tr>
      <tr><td>A small lookup table (cities, cuisines)</td><td>A full nightly copy: simplest, and small enough</td></tr>
      <tr><td>An append-only table with a reliable created_at (audit log)</td><td>An incremental query on created_at</td></tr>
      <tr><td>A service that must update its database and also publish an event</td><td>The outbox pattern, published by CDC</td></tr>
      <tr><td>A database you can't get log access to (some SaaS or managed sources)</td><td>Query-based pulls plus soft deletes, or the vendor's change feed</td></tr></table>` },
    { h: 'The outbox pattern', body: `<p>When a service must update its database <b>and</b> publish an event, it writes the event into an <code>outbox</code> table in the same transaction; CDC publishes outbox rows to Kafka. No lost or phantom events. A dual write (update the database, then publish separately) can succeed on one side and fail on the other. Debezium's Outbox Event Router keys messages by the aggregate id, so events for one order stay in order.</p>` },
    { h: 'Running Debezium in production', body: `<ul><li><b>Snapshot modes:</b> <code>initial</code> (the default: snapshot, then stream), <code>when_needed</code>, <code>no_data</code> (stream only) and others. <b>Incremental snapshots</b>, triggered by a signal, re-read a table in chunks while streaming continues.</li>
      <li><b>Envelope:</b> each event carries <code>before</code>, <code>after</code>, <code>source</code> (LSN, table, transaction) and <code>op</code> (c, u, d, r for snapshot reads).</li>
      <li><b>Deletes:</b> a delete event, then a tombstone (same key, null value) so log compaction can remove the key; sinks that can't handle nulls need the tombstone handling setting.</li>
      <li><b>Ordering is per key,</b> not global, and delivery is at-least-once: the sink MERGE should keep the highest LSN per key.</li>
      <li><b>Postgres specifics:</b> the pgoutput plugin does not capture DDL, so schema changes need a plan; an inactive replication slot keeps WAL and can fill the disk, so alert on slot lag and use heartbeats on quiet databases.</li></ul>` }
  ],
  quiz: [
    { q: 'Why can "WHERE updated_at > last_run" miss data?', a: ['It is slow', 'Hard deletes vanish and intermediate updates are overwritten', 'SQL can\'t filter time', 'It reads the WAL'], c: 1, why: 'Deleted rows can\'t be selected; only the last state is seen.' },
    { q: 'Why key CDC events by primary key?', a: ['Compression', 'Same key → same partition → ordered changes per row', 'Encryption', 'Postgres requires it'], c: 1, why: 'Kafka orders within a partition.' },
    { q: 'The connector is stopped for two days. Risk on Postgres?', a: ['None', 'WAL piles up for the slot and can fill the disk', 'Tables lock', 'Data is deleted'], c: 1, why: 'Slots retain WAL until consumed.' },
    { q: 'What follows a Debezium delete event on a keyed topic?', a: ['Nothing', 'A tombstone: same key, null value, so compaction can drop the key', 'A snapshot', 'An update event'], c: 1, why: 'Log compaction removes all records for a key once it sees the tombstone.' },
    { q: 'Why is "update the database, then publish to Kafka" risky?', a: ['It is slow', 'One write can succeed and the other fail; use the outbox pattern', 'Kafka forbids it', 'It breaks ordering by key'], c: 1, why: 'The outbox writes the event in the same transaction; CDC publishes it.' }
  ],
  rules: ['<b>Log-based CDC</b> for deletes, full history and low latency.', '<b>Snapshot, then stream</b> from the log position.', '<b>Key events by primary key.</b>', '<b>Idempotent sink</b> (MERGE, latest per key).', '<b>Monitor replication slot lag.</b>'],
  interview: 'Log-based CDC reads the database log, for example Postgres WAL via Debezium, and emits ordered insert, update and delete events to Kafka keyed by primary key. It captures deletes and every change with low latency and little load. I apply events idempotently with MERGE and monitor replication slot lag.'
});

/* ============ Medallion ============ */
DE_LESSONS.push({
  id: 'medallion', module: 'pipelines', order: 4, icon: 'layers', view: 'board',
  title: { en: 'Raw, clean, ready (bronze, silver, gold)' },
  level: 'Intermediate', minutes: 2, tags: ['bronze', 'silver', 'gold', 'lakehouse', 'pdpl', 'gdpr', 'replay', 'quarantine'],
  steps: [
    { title: { en: 'From a mess to one number' }, short: { en: 'The number' } },
    { title: { en: 'Bronze: as it came' }, short: { en: 'Bronze' } },
    { title: { en: 'Why keep the mess?' }, short: { en: 'Why keep it' } },
    { title: { en: 'Silver: clean' }, short: { en: 'Silver' } },
    { title: { en: 'Gold: for people' }, short: { en: 'Gold' } },
    { title: { en: 'Run November again' }, short: { en: 'The mistake' } },
    { title: { en: 'One exception' }, short: { en: 'Deleting' } },
    { title: { en: 'Walk back' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'What goes where', body: `<table><tr><th>Layer</th><th>Contains</th><th>Operations</th><th>Readers</th></tr><tr><td>Bronze</td><td>Source data + load metadata</td><td>Append</td><td>Engineers, replays</td></tr><tr><td>Silver</td><td>Typed, deduplicated, validated entities; current + history</td><td>MERGE, dedupe, cast</td><td>Engineers, analysts, DS</td></tr><tr><td>Gold</td><td>Star schemas, aggregates, features</td><td>Model, aggregate</td><td>BI, business, ML</td></tr></table>` },
    { h: 'When to use it, and when not', body: `<table><tr><th>Situation</th><th>Decision</th></tr>
      <tr><td>A lakehouse with several messy sources and many consumers</td><td>Use all three layers: replay from bronze, validate in silver, serve from gold</td></tr>
      <tr><td>A small team on a warehouse with one or two clean SaaS sources</td><td>Lighter: raw (landed by Fivetran) → dbt staging → marts. Same idea, fewer copies</td></tr>
      <tr><td>Low-latency streaming features</td><td>Keep bronze as the Kafka log or a raw table; compute silver/gold continuously, not in nightly hops</td></tr>
      <tr><td>Strict cost limits on huge data</td><td>Don't copy every column to every layer: silver keeps what's used, gold aggregates</td></tr></table>
      <p><b>The cost:</b> each layer is another copy to store, refresh and monitor. The layers are a way to separate trust levels, not a rule that every table needs three versions.</p>` },
    { h: 'Medallion is a convention, not a law', body: `<p>Databricks calls medallion "a recommended best practice but not a requirement". Its guidance: bronze keeps raw values (often as strings or VARIANT) so nothing is lost to a failed cast, and silver should be built from bronze rather than written directly by ingestion, so a replay is always possible. dbt's staging, intermediate and marts layers are the same idea in a warehouse.</p>
      <p class="callout">Medallion is not a data model: gold still needs one, usually a star schema.</p>` },
    { h: 'Privacy deletes', body: `<ul><li><b>Iceberg:</b> <code>DELETE</code>, then expire old snapshots and remove orphan files so the old data files are physically gone.</li><li><b>Delta:</b> <code>DELETE</code> only marks rows (or rewrites files) in a new version; old files keep the data until <code>VACUUM</code> removes them after the retention period (7 days by default, and VACUUM doesn't run by itself). With deletion vectors, run <code>REORG TABLE … APPLY (PURGE)</code> first to rewrite files without the deleted rows, then VACUUM.</li><li><b>Crypto-shredding:</b> per-person encryption keys; delete the key to make every copy unreadable.</li><li><b>Isolate PII</b> in a few tables keyed by a pseudonymous id.</li></ul>` }
  ],
  quiz: [
    { q: 'Silver was wrong for a month. What makes an exact fix possible?', a: ['Gold backups', 'Immutable bronze', 'Dashboard caches', 'Quarantine'], c: 1, why: 'Replay silver and gold from unchanged bronze.' },
    { q: 'Where should a row with amount "abc" go?', a: ['Gold as 0', 'Dropped silently', 'Quarantine with the reason', 'Back to bronze'], c: 2, why: 'Keep bad rows visible and explainable.' },
    { q: 'Which layer should a finance dashboard read?', a: ['Bronze', 'Silver only', 'Gold', 'Source DB'], c: 2, why: 'Gold is business-ready and documented.' },
    { q: 'You ran DELETE for a customer on a Delta table with deletion vectors. Is their data physically gone?', a: ['Yes, immediately', 'No: REORG … APPLY (PURGE), then VACUUM after the retention period', 'Only after OPTIMIZE', 'Only in gold'], c: 1, why: 'Old files and soft-deleted rows stay readable until they are purged and vacuumed.' },
    { q: 'Is medallion a data modeling method?', a: ['Yes, it replaces star schemas', 'No: it layers trust; gold still needs a model such as a star', 'Only for streaming', 'Only on Databricks'], c: 1, why: 'Bronze, silver and gold describe refinement, not table design.' }
  ],
  rules: ['<b>Raw is sacred:</b> bronze is append-only.', '<b>Never trust source data:</b> validate and quarantine in silver.', '<b>Gold answers business questions;</b> no consumer, no table.', '<b>Privacy deletes reach every layer.</b>'],
  interview: 'Bronze lands raw data append-only so I can always replay; silver validates, deduplicates and builds clean current-state and history tables, quarantining bad rows; gold holds business-ready models. Privacy deletions are the one case where bronze is rewritten, or handled with crypto-shredding.'
});

/* ============ Idempotency and backfills ============ */
DE_LESSONS.push({
  id: 'idempotency', module: 'pipelines', order: 5, icon: 'check', view: 'board',
  title: { en: 'Safe to run twice (idempotency and backfills)' },
  level: 'Intermediate', minutes: 2, tags: ['retry', 'overwrite', 'merge', 'partition', 'backfill', 'logical date', 'exactly once'],
  steps: [
    { title: { en: 'The job dies in the middle' }, short: { en: 'The crash' } },
    { title: { en: 'Run it again?' }, short: { en: 'Twice' } },
    { title: { en: 'What you meant' }, short: { en: 'The idea' } },
    { title: { en: 'Delete, then write' }, short: { en: 'Replace' } },
    { title: { en: 'Match by order number' }, short: { en: 'Merge' } },
    { title: { en: 'Which yesterday?' }, short: { en: 'The date' } },
    { title: { en: 'Ninety days again' }, short: { en: 'Backfill' } },
    { title: { en: 'Run it twice' }, short: { en: 'The test' } }
  ],
  deep: [
    { h: 'Idempotent write patterns', body: `<table><tr><th>Pattern</th><th>How</th><th>Good for</th></tr><tr><td>Partition overwrite</td><td><code>INSERT OVERWRITE … PARTITION (day='2026-11-22')</code> or delete + insert in one transaction</td><td>Daily/hourly facts</td></tr><tr><td>MERGE / upsert</td><td>Match on a unique key</td><td>Dimensions, CDC</td></tr><tr><td>Write then swap</td><td>Build a temp table, then atomically rename</td><td>Full rebuilds</td></tr><tr><td>Dedupe on read</td><td>Append with an event id, dedupe downstream</td><td>At-least-once streams</td></tr></table>` },
    { h: 'Traps in the patterns', body: `<ul><li><b>Spark overwrite mode:</b> <code>df.write.mode("overwrite")</code> on a partitioned table in the default static mode replaces every partition, not just the ones in your data. Set <code>spark.sql.sources.partitionOverwriteMode=dynamic</code> (or write with an explicit partition) so a run replaces only its own day. Delta's <code>replaceWhere</code> does the same job safely.</li>
      <li><b>MERGE with duplicate source keys:</b> two source rows matching one target row is an error in most engines (or a nondeterministic winner). Dedupe the source first, keeping the latest version.</li>
      <li><b>MERGE cost:</b> without a partition filter in the ON clause, the engine scans the whole target. Add the date or partition column to the match condition.</li>
      <li><b>Out-of-order updates:</b> a late, older change must not overwrite a newer one. Add <code>WHEN MATCHED AND s.updated_at &gt; t.updated_at</code>.</li>
      <li><b>Idempotent is not complete:</b> rerunning safely doesn't prove every row arrived. Reconcile counts and totals with the source.</li>
      <li><b>Backfills:</b> chunk them by date and cap concurrency so the warehouse and the source survive.</li></ul>` },
    { h: 'Delivery guarantees', body: `<ul><li><b>At-most-once:</b> may lose, never duplicates.</li><li><b>At-least-once:</b> never loses, may duplicate.</li><li><b>Exactly-once:</b> in practice at-least-once + idempotent writes ("effectively once").</li></ul>` }
  ],
  quiz: [
    { q: 'Which job is idempotent?', a: ['INSERT … WHERE day = now() − 1', 'DELETE day = {{run_date}} then INSERT, in one transaction', 'Append and never dedupe', 'Write to a random new table'], c: 1, why: 'It owns one partition, replaces it, and uses the logical date.' },
    { q: 'Why avoid now() in a batch job?', a: ['Slow', 'Retries/backfills on another day process a different slice', 'Invalid SQL', 'Time zones'], c: 1, why: 'Jobs must be deterministic.' },
    { q: 'Kafka gives at-least-once. How to get effectively-once results?', a: ['More retries', 'Idempotent writes, e.g. MERGE on event id', 'Disable retries', 'CSV'], c: 1, why: 'Duplicates arrive but become harmless.' },
    { q: 'A Spark job overwrites yesterday\'s partition and the whole table is now one day. Why?', a: ['A bad filter', 'Static partition overwrite mode replaced every partition', 'Parquet corruption', 'Too many executors'], c: 1, why: 'Set partitionOverwriteMode to dynamic, or write with an explicit partition or replaceWhere.' },
    { q: 'MERGE fails with "multiple source rows matched". Fix?', a: ['Retry it', 'Dedupe the source to one row per key first', 'Drop the target', 'Use INSERT instead'], c: 1, why: 'Each target row may match at most one source row.' }
  ],
  rules: ['<b>Running twice = running once.</b>', '<b>Each run owns a slice</b> and replaces it.', '<b>Overwrite or MERGE, never blindly append.</b>', '<b>Use the logical run date, never now().</b>'],
  interview: 'I make every pipeline idempotent: each run is parameterized by its logical date and replaces only its own partition, or merges on a unique key. That makes retries harmless and backfills a matter of rerunning dates, even in parallel.'
});

/* ============ Orchestration ============ */
DE_LESSONS.push({
  id: 'orchestration', module: 'pipelines', order: 6, icon: 'dag', view: 'board',
  title: { en: 'Running jobs in the right order (Airflow and DAGs)' },
  level: 'Intermediate', minutes: 2, tags: ['airflow', 'airflow 3', 'dagster', 'prefect', 'scheduler', 'retry', 'deadline alerts', 'sensor', 'assets'],
  steps: [
    { title: { en: 'Five jobs before eight' }, short: { en: 'Five jobs' } },
    { title: { en: 'A clock can\'t wait' }, short: { en: 'The clock' } },
    { title: { en: 'Draw who waits for who' }, short: { en: 'The DAG' } },
    { title: { en: 'Watch it run' }, short: { en: 'It runs' } },
    { title: { en: 'Try again' }, short: { en: 'Retry' } },
    { title: { en: 'Stop before people see it' }, short: { en: 'The check' } },
    { title: { en: 'Continue from there' }, short: { en: 'Continue' } },
    { title: { en: 'A conductor' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'An Airflow 3 DAG', body: `<pre><code>from airflow.sdk import dag
from airflow.timetables.interval import CronDataIntervalTimetable

# CronDataIntervalTimetable: the run at 02:00 on 11-23 covers 11-22 02:00 to 11-23 02:00 (logical date 11-22).
# A bare "0 2 * * *" would use CronTriggerTimetable: logical date = the trigger time.
@dag(schedule=CronDataIntervalTimetable("0 2 * * *", timezone="Asia/Riyadh"),
     start_date=pendulum.datetime(2026, 1, 1), catchup=False,
     default_args={"retries": 3, "retry_exponential_backoff": True})
def daily_orders():
    orders = extract_orders()
    dim = build_dim_driver()
    fact = build_fact_orders()
    extract_drivers() &gt;&gt; dim
    [orders, dim] &gt;&gt; fact
    fact &gt;&gt; quality_checks() &gt;&gt; refresh_dashboard()
daily_orders()</code></pre>` },
    { h: 'Vocabulary', body: `<ul><li><b>DAG run:</b> one execution for a logical date.</li><li><b>Task instance:</b> one task in one run (queued, running, success, failed, up_for_retry).</li><li><b>Catchup / backfill:</b> runs for past dates.</li><li><b>Sensor:</b> waits for something external.</li><li><b>Asset-aware scheduling:</b> trigger when an upstream Asset (called a Dataset before Airflow 3) is updated.</li><li><b>Deadline Alerts:</b> alert when a run hasn't finished by a deadline. They replace the SLA feature that Airflow 3 removed.</li><li><b>Operator, sensor, hook:</b> an operator does work; a sensor waits for a condition; a hook is the reusable connection an operator uses.</li><li><b>Deferrable operators:</b> hand a long wait to the triggerer so the task frees its worker slot.</li><li><b>XCom:</b> small metadata between tasks, never datasets.</li><li><b>Airflow 3 architecture:</b> the webserver became an api-server, DAG parsing moved to a separate dag-processor, REST /api/v1 was removed, and tasks no longer touch the metadata database directly.</li><li><b>Pools and trigger rules:</b> cap concurrency against a fragile source; choose when a task runs (all_success, all_done, one_failed).</li></ul>` },
    { h: 'Airflow vs Dagster vs Prefect', body: `<table><tr><th></th><th>Airflow</th><th>Dagster</th><th>Prefect</th></tr><tr><td>Thinks in</td><td>Tasks in a DAG (plus Assets since 3.0)</td><td>Software-defined assets: the tables you want to exist</td><td>Python flows and tasks, built dynamically at run time</td></tr><tr><td>Strength</td><td>Biggest ecosystem and job market</td><td>Lineage, partitions and asset checks built in</td><td>Little ceremony; work pools for infrastructure</td></tr><tr><td>Version facts</td><td>3.0 shipped April 2025; 3.4.1 in December 2026</td><td colspan="2">Check current docs before quoting versions</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>One script, one schedule, nothing depends on it</td><td>cron or a cloud scheduler is fine</td></tr>
      <tr><td>Many dependent tasks across systems, retries, backfills, alerts</td><td>Airflow (the most common in job ads), Dagster, or Prefect</td></tr>
      <tr><td>You think in data assets ("this table is stale") more than tasks</td><td>Dagster assets or Airflow Assets: trigger when upstream data changes</td></tr>
      <tr><td>Everything is dbt in one warehouse</td><td>dbt Cloud jobs, or Airflow running <code>dbt build</code></td></tr>
      <tr><td>Azure or AWS shop with mostly managed services</td><td>Azure Data Factory, AWS Step Functions or MWAA</td></tr></table>
      <p><b>The cost:</b> an orchestrator is a service to run, upgrade and secure. Don't add one for two scripts.</p>` }
  ],
  quiz: [
    { q: 'Why must the graph be acyclic?', a: ['Memory', 'A cycle has no valid start order', 'Airflow needs 5 tasks', 'Security'], c: 1, why: 'Every task in a loop waits for another.' },
    { q: 'A quality check fails. The dashboard refresh should…', a: ['Run anyway', 'Not run; keep the last good data; alert', 'Delete the dashboard', 'Retry forever'], c: 1, why: 'Checks gate publishing.' },
    { q: 'Where should a 2-hour Spark aggregation run?', a: ['On the Airflow scheduler', 'On Spark or the warehouse, triggered by the orchestrator', 'In the web UI', 'In a sensor'], c: 1, why: 'Orchestrators coordinate, they don\'t compute.' },
    { q: 'An interviewer asks how you set SLAs on Airflow 3 tasks. Best answer?', a: ['sla= on the task, as always', 'SLAs were removed in Airflow 3; use Deadline Alerts', 'Airflow never supported it', 'Use SubDAGs'], c: 1, why: 'Airflow 3 removed SLAs, SubDAGs and execution_date.' },
    { q: 'Airflow 3, schedule="0 2 * * *". What is the logical date of the run at 02:00 on 11-23?', a: ['11-22 02:00', '11-23 02:00, the trigger time', 'Midnight UTC', 'It has none'], c: 1, why: 'A bare cron uses CronTriggerTimetable by default. Use CronDataIntervalTimetable for interval semantics.' }
  ],
  rules: ['<b>DAG of small idempotent tasks</b> with the logical date.', '<b>Retry transient errors with backoff;</b> alert on real ones.', '<b>Quality checks gate publishing.</b>', '<b>Orchestrate, don\'t compute.</b>', '<b>Answer in Airflow 3 terms:</b> Assets, Deadline Alerts, logical_date.'],
  interview: 'I model pipelines as DAGs in Airflow or Dagster: small idempotent tasks parameterized by the logical date, automatic retries with backoff, quality checks as a publish gate, and alerts, including Airflow 3 Deadline Alerts for late runs. The orchestrator coordinates; heavy compute runs in the warehouse or Spark.'
});

/* ============ dbt ============ */
DE_LESSONS.push({
  id: 'dbt', module: 'pipelines', order: 7, icon: 'dag', view: 'board',
  title: { en: 'SQL with tests and versions (dbt)' },
  level: 'Intermediate', minutes: 2, tags: ['dbt', 'ref', 'tests', 'incremental', 'staging', 'marts', 'lineage', 'ci'],
  steps: [
    { title: { en: 'A hundred SQL files' }, short: { en: 'The problem' } },
    { title: { en: 'One file, one table' }, short: { en: 'A model' } },
    { title: { en: 'Ref draws the map' }, short: { en: 'Ref' } },
    { title: { en: 'Staging, then marts' }, short: { en: 'The layers' } },
    { title: { en: 'What has to be true' }, short: { en: 'Tests' } },
    { title: { en: 'Break it here, not there' }, short: { en: 'Pull request' } },
    { title: { en: 'Only the new rows' }, short: { en: 'Incremental' } },
    { title: { en: 'What dbt gives you' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Project layout', body: `<pre><code>models/
  staging/      stg_orders.sql, stg_payments.sql, _sources.yml
  intermediate/ int_orders_paid.sql
  marts/        fct_orders.sql, dim_driver.sql, _models.yml (tests, docs)
snapshots/      restaurants_snapshot.sql   (SCD2)
tests/          assert_revenue_positive.sql (custom test)</code></pre>` },
    { h: 'Materializations', body: `<table><tr><th>Type</th><th>Behaviour</th><th>Use for</th></tr><tr><td>view</td><td>Saved query, always fresh</td><td>Light staging</td></tr><tr><td>table</td><td>Rebuilt each run</td><td>Small/medium marts</td></tr><tr><td>incremental</td><td>Only new/changed rows, merged</td><td>Large facts</td></tr><tr><td>ephemeral</td><td>Inlined as a CTE</td><td>Helpers</td></tr><tr><td>materialized_view</td><td>The warehouse keeps it refreshed</td><td>Simple aggregates the platform can maintain</td></tr><tr><td>snapshot</td><td>Type 2 history of a source</td><td>Slowly changing dimensions</td></tr></table>` },
    { h: 'Testing, contracts and slim CI', body: `<table><tr><th>Feature</th><th>What it checks</th></tr>
      <tr><td>Data tests (<code>data_tests:</code>, renamed from <code>tests:</code> in dbt 1.8)</td><td>The data: generic tests (unique, not_null, accepted_values, relationships) or singular SQL tests that return failing rows</td></tr>
      <tr><td>Unit tests (dbt 1.8+)</td><td>The logic: fixed input rows in YAML, expected output rows, no warehouse data needed</td></tr>
      <tr><td>Model contracts</td><td>The shape: enforced column names and types, so a model can't silently change for consumers</td></tr>
      <tr><td>Source freshness</td><td>That sources loaded recently (<code>loaded_at_field</code> with warn and error ages)</td></tr>
      <tr><td>Slim CI</td><td><code>dbt build -s state:modified+ --defer --state prod-artifacts</code>: build only changed models and their children, reading unchanged parents from production</td></tr></table>
      <p><b>Incremental strategies:</b> <code>append</code> only inserts; <code>merge</code> updates or inserts on the unique key; <code>delete+insert</code> swaps the matching keys; <code>insert_overwrite</code> replaces whole partitions; <code>microbatch</code> runs event-time batches, in parallel where it can, with a lookback for late rows.</p>
      <p><b>Incremental traps:</b> a non-unique <code>unique_key</code> causes errors or duplicates; late rows need a lookback (or microbatch <code>lookback</code>); <code>is_incremental()</code> is false on the first run and on <code>--full-refresh</code>.</p>` },
    { h: 'When to use dbt, and when not', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>Transformations of tables already in a warehouse or lakehouse, written in SQL</td><td>dbt</td></tr>
      <tr><td>Heavy Python logic, ML features, or processing raw files</td><td>Spark or Python jobs; dbt can still own the SQL layers after them</td></tr>
      <tr><td>Extracting from APIs or databases</td><td>Not dbt: it only transforms what's already loaded. Use Fivetran, Airbyte or custom jobs</td></tr>
      <tr><td>Sub-minute streaming transformations</td><td>A stream processor (Flink) or the warehouse's streaming tables</td></tr></table>` },
    { h: 'Commands', body: `<ul><li><code>dbt build</code> — run models, tests, snapshots in DAG order.</li><li><code>dbt build -s state:modified+</code> — only changed models and downstream (CI).</li><li><code>dbt docs generate</code> — docs and lineage graph.</li><li><code>dbt run --full-refresh -s fct_orders</code> — rebuild an incremental model.</li></ul>` }
  ],
  quiz: [
    { q: 'How does dbt know the order to build models?', a: ['Alphabetically', 'From ref() dependencies', 'From file size', 'You list it'], c: 1, why: 'ref() calls form the DAG.' },
    { q: 'A not_null test fails on fct_orders during dbt build. What happens downstream?', a: ['Builds anyway', 'Downstream models are skipped', 'Data is deleted', 'Test is ignored'], c: 1, why: 'dbt build stops dependents of a failed test.' },
    { q: 'Best materialization for a 2-billion-row fact updated daily?', a: ['view', 'table', 'incremental', 'ephemeral'], c: 2, why: 'Process only new or changed rows.' },
    { q: 'Which incremental strategy processes event-time batches in parallel, with a lookback for late data?', a: ['append', 'merge', 'insert_overwrite', 'microbatch'], c: 3, why: 'microbatch splits the model by event_time and can reprocess recent batches.' },
    { q: 'You want to test a model\'s CASE logic on three hand-written input rows. What do you use?', a: ['A generic data test', 'A dbt unit test (1.8+)', 'Source freshness', 'A snapshot'], c: 1, why: 'Unit tests check logic against fixed inputs; data tests check the real data.' }
  ],
  rules: ['<b>One model = one SELECT.</b>', '<b>Always ref(), never hard-coded tables.</b>', '<b>staging → intermediate → marts.</b>', '<b>Test keys and accepted values; CI on every PR.</b>', '<b>Incremental for big tables.</b>'],
  interview: 'In dbt each model is a SELECT; ref() creates the dependency graph so models build in order. I layer staging, intermediate and marts, test keys, relationships and accepted values, run state-modified builds in CI on every pull request, and use incremental models and snapshots for large or historical tables.'
});
