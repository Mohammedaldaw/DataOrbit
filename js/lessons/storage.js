window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 05 · Storage at scale. Lessons on the board, English. */

/* ============ Partitioning and file layout ============ */
DE_LESSONS.push({
  id: 'partitioning', module: 'storage', order: 1, icon: 'folder', view: 'board',
  title: { en: 'Reading fewer files (partitioning)' },
  level: 'Intermediate', minutes: 2, tags: ['partition pruning', 'small files', 'compaction', 'z-order', 'clustering', 'skew'],
  steps: [
    { title: { en: 'One small question' }, short: { en: 'The question' } },
    { title: { en: 'Read everything' }, short: { en: 'Full scan' } },
    { title: { en: 'One folder for each day' }, short: { en: 'Partitions' } },
    { title: { en: 'Skip the rest' }, short: { en: 'Pruning' } },
    { title: { en: 'Only if you ask by day' }, short: { en: 'The catch' } },
    { title: { en: 'A folder for every customer?' }, short: { en: 'Too many' } },
    { title: { en: 'Join the little files' }, short: { en: 'Compaction' } },
    { title: { en: 'Keep it sorted inside' }, short: { en: 'Clustering' } },
    { title: { en: 'Look at how people ask' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Partitioning vs clustering vs indexes', body: `<table><tr><th>Technique</th><th>Effect</th><th>Best for</th></tr><tr><td>Partitioning</td><td>Skip whole folders/segments</td><td>Low-cardinality, always-filtered (date, region)</td></tr><tr><td>Clustering / Z-order / sort</td><td>Narrow min/max per file</td><td>High-cardinality filters (customer, amount)</td></tr><tr><td>Bloom filters</td><td>"Might X be in this file?"</td><td>Point lookups on ids</td></tr></table>` },
    { h: 'Hidden partitioning and skew', body: `<p><b>Iceberg hidden partitioning</b> defines partitions as transforms like <code>days(event_time)</code>; users filter on <code>event_time</code> and pruning still works, and the scheme can evolve without rewriting data.</p><p><b>Skew:</b> one huge partition or key (one giant merchant) makes one task do most of the work. Fix with salting, broadcast joins, or Spark AQE skew handling.</p>` },
    { h: 'Layout options by platform', body: `<table><tr><th>Platform</th><th>What to use</th><th>Worth knowing</th></tr>
      <tr><td>Databricks (Delta)</td><td>Liquid clustering on new tables</td><td>Replaces partitioning and ZORDER; clustering keys can change without rewriting data; up to 4 keys; <code>OPTIMIZE … FULL</code> reclusters everything</td></tr>
      <tr><td>BigQuery</td><td>Partition by date, cluster by up to 4 high-cardinality filter columns</td><td>Partition pruning cuts bytes billed; clustering prunes blocks inside partitions</td></tr>
      <tr><td>Snowflake</td><td>Automatic micro-partitions (50 to 500 MB uncompressed), optional clustering key</td><td><b>Clustering depth</b> measures how much micro-partitions overlap for a column; lower is better</td></tr>
      <tr><td>Iceberg</td><td>Hidden partitioning with transforms (days, bucket, truncate) plus sort orders</td><td>Partition schemes can evolve without rewriting old data</td></tr></table>
      <ul><li><b>Partitioning vs bucketing:</b> partitions are folders by value; buckets hash a column into a fixed number of files, so two tables bucketed the same way can join without a shuffle.</li>
      <li><b>Z-order limits:</b> it interleaves several columns, but each extra column weakens the others; beyond about 3 to 4 columns it stops helping.</li>
      <li><b>File size target:</b> about 128 MB to 1 GB per file is the common practice (a practitioner norm, not a hard rule).</li></ul>` }
  ],
  quiz: [
    { q: 'Queries usually filter by event date. Partition column?', a: ['driver_id', 'event date', 'amount', 'random hash'], c: 1, why: 'Partition by how you filter.' },
    { q: '2 million partitions of 5 KB each. Main problem?', a: ['Compression', 'Metadata and file-open overhead dominate', 'Parallelism', 'Nothing'], c: 1, why: 'Over-partitioning and small files.' },
    { q: 'Compaction does what?', a: ['Deletes data', 'Rewrites many small files into fewer large ones', 'Adds partitions', 'Encrypts'], c: 1, why: 'Fewer, larger files → less overhead.' },
    { q: 'A table is partitioned by day, but most queries filter by customer_id. Fix?', a: ['Partition by customer_id', 'Keep day partitions and cluster or sort by customer_id inside them', 'Add more day partitions', 'Nothing can help'], c: 1, why: 'Partitioning by a high-cardinality id creates millions of tiny folders; clustering narrows file min/max instead.' },
    { q: 'What do two tables bucketed the same way on customer_id allow?', a: ['Smaller files', 'Joins on customer_id without a shuffle', 'Time travel', 'Partition pruning by date'], c: 1, why: 'Matching buckets are joined bucket to bucket.' }
  ],
  rules: ['<b>Partition by how you filter</b> (usually date).', '<b>Partitions ≥ ~1 GB;</b> never by high-cardinality ids.', '<b>Compact small files</b> to ~128 MB–1 GB.', '<b>Cluster inside partitions.</b>', '<b>Filter on the partition column directly.</b>'],
  interview: 'I partition by the column queries filter on, usually date, keeping partitions large enough to avoid metadata overhead. Inside partitions I cluster or Z-order by the next selective column so min/max statistics skip files, and schedule compaction to fix small files from streaming writes.'
});

/* ============ Lakehouse table formats ============ */
DE_LESSONS.push({
  id: 'lakehouse', module: 'storage', order: 2, icon: 'cube', view: 'board',
  title: { en: 'Files that act like tables (Iceberg and Delta)' },
  level: 'Advanced', minutes: 2, tags: ['iceberg', 'delta', 'hudi', 'snapshot', 'acid', 'time travel', 'catalog', 'merge on read'],
  steps: [
    { title: { en: 'A job dies in the middle' }, short: { en: 'Half written' } },
    { title: { en: 'A folder needs a list' }, short: { en: 'The list' } },
    { title: { en: 'All at once' }, short: { en: 'One step' } },
    { title: { en: 'If it dies, nothing happens' }, short: { en: 'A crash' } },
    { title: { en: 'Go back in time' }, short: { en: 'Time travel' } },
    { title: { en: 'Delete one row' }, short: { en: 'Deletes' } },
    { title: { en: 'Really gone?' }, short: { en: 'Really gone' } },
    { title: { en: 'Lake plus warehouse' }, short: { en: 'Lakehouse' } }
  ],
  deep: [
    { h: 'Iceberg metadata tree', body: `<pre><code>catalog → metadata/v3.metadata.json   (schema, partition spec, snapshots)
             └→ snapshot S3 manifest list
                   ├→ manifest-1.avro (data files + column min/max)
                   └→ manifest-2.avro</code></pre><p>Planning reads a few small files instead of listing millions of objects.</p>` },
    { h: 'Iceberg vs Delta vs Hudi', body: `<table><tr><th></th><th>Iceberg</th><th>Delta</th><th>Hudi</th></tr><tr><td>Metadata</td><td>JSON + manifests</td><td>_delta_log</td><td>Timeline</td></tr><tr><td>Strength</td><td>Engine-neutral, hidden partitioning</td><td>Spark/Databricks integration</td><td>Upserts, incremental pulls</td></tr><tr><td>Row changes</td><td>CoW + MoR (v2 positional and equality delete files; v3 deletion vectors)</td><td>CoW + deletion vectors</td><td>CoW + MoR</td></tr></table>` },
    { h: 'What changed recently (2025 to 2026)', body: `<ul><li><b>Iceberg v3</b> (spec v1 to v3 complete, v4 in development): binary deletion vectors (Roaring bitmaps stored in Puffin files) replace v2 positional delete files, plus row lineage, the variant type, geography types, nanosecond timestamps and column default values. Engine support for v3 still varies.</li>
      <li><b>Delta 4.3</b> (June 2026) adds experimental IcebergCompatV3, so tables with deletion vectors can be read as Iceberg through UniForm.</li>
      <li><b>Hudi</b> keeps copy-on-write vs merge-on-read tables, with snapshot, incremental and read-optimized queries on merge-on-read.</li></ul>
      <p class="callout">The 2026 answer to "Delta or Iceberg?": the catalog and the engines you run matter more than the format, and the formats increasingly interoperate.</p>` },
    { h: 'Catalogs and concurrency', body: `<ul><li><b>Catalogs:</b> Hive Metastore, AWS Glue, the Iceberg REST catalog spec (implemented by Polaris, Nessie and others) and Unity Catalog. The catalog holds the pointer to the current metadata and is where access control usually lives.</li>
      <li><b>Atomic commit:</b> Iceberg swaps the catalog pointer; Delta writes the next numbered log file with put-if-absent. Both use optimistic concurrency: a writer that lost the race re-reads and retries.</li>
      <li><b>Schema evolution by column id:</b> Iceberg tracks columns by id, so renames and reorders don't break old files. <b>Partition evolution</b> changes the scheme for new data without rewriting old data.</li>
      <li><b>Time travel is not a backup:</b> snapshots expire and live in the same storage and account as the table.</li></ul>` },
    { h: 'When to use which', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>Several engines (Spark, Trino, Snowflake, BigQuery) must share the tables</td><td>Iceberg with a REST catalog</td></tr>
      <tr><td>The platform is Databricks</td><td>Delta Lake (Unity Catalog); UniForm can expose it as Iceberg too</td></tr>
      <tr><td>Heavy streaming upserts and incremental pulls on Spark</td><td>Hudi, or Iceberg/Delta with merge-on-read and frequent compaction</td></tr>
      <tr><td>Mostly reads, rare large rewrites (daily facts)</td><td>Copy-on-write</td></tr>
      <tr><td>Constant small updates (CDC all day)</td><td>Merge-on-read (or Delta deletion vectors) plus scheduled compaction</td></tr>
      <tr><td>A small team, all data already in Snowflake or BigQuery tables</td><td>You may not need a lakehouse yet</td></tr></table>` }
  ],
  quiz: [
    { q: 'How is a commit made atomic?', a: ['Locking the bucket', 'Write files, then atomically swap the catalog pointer', 'CSV', 'Copy all data'], c: 1, why: 'Files are invisible until the pointer swap.' },
    { q: 'Many small CDC updates all day. Strategy?', a: ['Copy-on-write', 'Merge-on-read with compaction', 'No format', 'Hourly full rewrite'], c: 1, why: 'Cheap writes; compaction keeps reads fast.' },
    { q: 'You deleted a customer\'s rows. Why aren\'t you done?', a: ['Parquet can\'t delete', 'Old snapshots still reference the files until expired', 'Catalog cache', 'Trino copy'], c: 1, why: 'Expire snapshots and remove files.' },
    { q: 'In Iceberg v3, what replaces positional delete files?', a: ['Bloom filters', 'Deletion vectors: Roaring bitmaps in Puffin files', 'Equality deletes', 'Manifests'], c: 1, why: 'A small bitmap marks deleted row positions without rewriting the data file.' },
    { q: 'Does time travel replace backups?', a: ['Yes', 'No: snapshots expire and live in the same storage and account', 'Only for Delta', 'Only on S3'], c: 1, why: 'A backup must survive deletion of the table and the account.' }
  ],
  rules: ['<b>Use Iceberg or Delta</b>, not raw folders.', '<b>Commits are atomic pointer swaps.</b>', '<b>CoW for read-heavy, MoR for update-heavy.</b>', '<b>Expire snapshots and compact</b> on a schedule.'],
  interview: 'Table formats like Iceberg and Delta add metadata over Parquet in object storage: each commit writes files then atomically swaps the catalog pointer to a new snapshot. That gives ACID, row-level changes, time travel, schema evolution and multi-engine access; I schedule compaction and snapshot expiry.'
});

/* ============ Inside a cloud warehouse ============ */
DE_LESSONS.push({
  id: 'mpp-warehouse', module: 'storage', order: 3, icon: 'layers', view: 'board',
  title: { en: 'Inside a cloud warehouse (Snowflake and BigQuery)' },
  level: 'Intermediate', minutes: 2, tags: ['snowflake', 'bigquery', 'separation of storage and compute', 'micro-partitions', 'scaling', 'result cache', 'concurrency'],
  steps: [
    { title: { en: 'Everybody waits' }, short: { en: 'The problem' } },
    { title: { en: 'A bigger machine?' }, short: { en: 'Bigger?' } },
    { title: { en: 'Split it in two' }, short: { en: 'Two parts' } },
    { title: { en: 'Everyone gets their own' }, short: { en: 'Own computers' } },
    { title: { en: 'Many machines, one answer' }, short: { en: 'MPP' } },
    { title: { en: 'Skip most of it' }, short: { en: 'Skipping' } },
    { title: { en: 'Bigger, more, or off' }, short: { en: 'Which one' } },
    { title: { en: 'Limit ten is not cheap' }, short: { en: 'Limit ten' } }
  ],
  deep: [
    { h: 'Three layers (Snowflake)', body: `<table><tr><th>Layer</th><th>Does</th></tr><tr><td>Storage</td><td>Compressed columnar micro-partitions (~50–500 MB uncompressed) in object storage</td></tr><tr><td>Compute (virtual warehouses)</td><td>Independent clusters; sizes XS–6XL; auto-suspend/resume; multi-cluster for concurrency</td></tr><tr><td>Cloud services</td><td>Optimizer, metadata (min/max per column per partition), security, result cache, transactions</td></tr></table>` },
    { h: 'Snowflake vs BigQuery vs Redshift', body: `<table><tr><th></th><th>Snowflake</th><th>BigQuery</th><th>Redshift</th></tr><tr><td>Compute model</td><td>Virtual warehouses</td><td>Serverless slots</td><td>Provisioned clusters or serverless</td></tr><tr><td>Pricing</td><td>Credits per second</td><td>Per TB scanned or reserved slots</td><td>Per node-hour or RPU</td></tr><tr><td>Layout tuning</td><td>Clustering keys</td><td>Partitioning + clustering</td><td>Sort/dist keys</td></tr></table>` },
    { h: 'Under the hood: BigQuery and Redshift', body: `<ul><li><b>BigQuery</b> runs queries on Dremel: a tree of workers (slots) that scan columnar Capacitor files on Colossus, with an in-memory shuffle tier between stages. On-demand pricing bills bytes scanned (the first 1 TiB a month is free); editions bill slot-hours.</li>
      <li><b>Redshift</b> distributes rows across nodes by a distribution style: AUTO (starts as ALL for small tables, moves to EVEN as they grow), EVEN, KEY (rows with the same key on the same node, so joins on it avoid moving data) or ALL (a copy on every node). Sort keys (compound or interleaved) let it skip blocks; Automatic Table Optimization can choose both.</li>
      <li><b>Snowflake</b> keeps the three layers apart: storage, virtual warehouses, and cloud services (billed only when they exceed 10% of daily compute).</li></ul>
      <p><b>Cost traps:</b> <code>LIMIT</code> doesn't reduce bytes scanned in BigQuery; a bigger Snowflake warehouse costs the same if it finishes proportionally faster; each warehouse resume bills at least 60 seconds.</p>` },
    { h: 'When to use which', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>Many teams and workloads that must not slow each other; multi-cloud</td><td>Snowflake: one warehouse per workload</td></tr>
      <tr><td>Spiky, unpredictable queries on Google Cloud; no clusters to manage</td><td>BigQuery on-demand; move to reserved slots once usage is steady</td></tr>
      <tr><td>An AWS shop with steady, known workloads</td><td>Redshift (provisioned or serverless)</td></tr>
      <tr><td>User-facing analytics needing sub-second answers at high concurrency</td><td>ClickHouse, Pinot or Druid next to the warehouse</td></tr>
      <tr><td>A few GB of reporting data, a small team</td><td>Postgres or DuckDB may be enough</td></tr></table>` }
  ],
  quiz: [
    { q: 'Month-end ETL slows dashboards on the same system. Best fix in Snowflake?', a: ['Bigger single warehouse', 'Separate warehouses for ETL and BI', 'More indexes', 'Run ETL at noon'], c: 1, why: 'Separate compute, shared storage.' },
    { q: '300 users queue at 9 a.m., each query is small. Scale…', a: ['Up', 'Out (multi-cluster)', 'Down', 'Not at all'], c: 1, why: 'Concurrency needs more clusters, not bigger ones.' },
    { q: 'How does a cloud warehouse skip data without indexes?', a: ['It doesn\'t', 'Min/max metadata per micro-partition (pruning)', 'Caching only', 'Sampling'], c: 1, why: 'Metadata eliminates partitions that can\'t match.' },
    { q: 'Does adding LIMIT 10 cut the cost of a BigQuery on-demand query?', a: ['Yes, to 10 rows', 'No: billing counts bytes in the columns read and partitions not pruned', 'Only for views', 'Only on Sundays'], c: 1, why: 'Select fewer columns and filter on the partition column instead.' },
    { q: 'A Snowflake job takes 40 minutes on M; on XL (4 times the credits per hour) it takes 10. Which costs more?', a: ['XL, it\'s bigger', 'About the same, and XL answers sooner', 'M costs 4 times more', 'Neither costs anything'], c: 1, why: 'Credits scale with size and time: 4 times the rate for a quarter of the time.' }
  ],
  rules: ['<b>Separate workloads onto separate warehouses.</b>', '<b>Scale up for heavy queries, out for concurrency.</b>', '<b>Short auto-suspend;</b> idle compute is waste.', '<b>Help pruning:</b> filter and cluster well.'],
  interview: 'Cloud warehouses separate storage from compute: data is stored once in object storage and independent compute clusters read it, so I isolate ETL and BI workloads. Pruning relies on min/max metadata per micro-partition. I scale up for heavy queries, out for concurrency, and keep auto-suspend short.'
});

/* ============ Replication and CAP ============ */
DE_LESSONS.push({
  id: 'replication-cap', module: 'storage', order: 5, icon: 'server', view: 'board',
  title: { en: 'When a server dies (replication and CAP)' },
  level: 'Advanced', minutes: 2, tags: ['replication', 'read replica', 'replication lag', 'failover', 'rpo', 'rto', 'cap', 'consistency'],
  steps: [
    { title: { en: 'One server' }, short: { en: 'One server' } },
    { title: { en: 'Keep copies' }, short: { en: 'Copies' } },
    { title: { en: 'The copy is a moment late' }, short: { en: 'The lag' } },
    { title: { en: 'Read your own writes' }, short: { en: 'The fix' } },
    { title: { en: 'A replica takes over' }, short: { en: 'Failover' } },
    { title: { en: 'Wait for the copy' }, short: { en: 'Synchronous' } },
    { title: { en: 'The cable is cut' }, short: { en: 'CAP' } },
    { title: { en: 'What hurts more?' }, short: { en: 'Choose' } }
  ],
  deep: [
    { h: 'Key terms', body: `<table><tr><th>Term</th><th>Meaning</th></tr><tr><td>Async replication</td><td>Primary confirms before replicas apply; fast, may lose recent writes on failover</td></tr><tr><td>Sync replication</td><td>Primary waits for a replica; RPO 0, higher write latency</td></tr><tr><td>RPO</td><td>Max acceptable data loss (time)</td></tr><tr><td>RTO</td><td>Max acceptable downtime</td></tr><tr><td>Read-your-writes</td><td>A user always sees their own latest change</td></tr><tr><td>CAP</td><td>Under a network partition choose Consistency or Availability</td></tr><tr><td>PACELC</td><td>Else (no partition), trade Latency vs Consistency</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Business case</th><th>Replication</th><th>Under a partition</th></tr>
      <tr><td>Bank balances, wallets, payments</td><td>Synchronous to a standby (RPO 0)</td><td>Consistency: refuse writes that can't be confirmed</td></tr>
      <tr><td>Food orders, bookings</td><td>Async with a short RPO; read-your-writes after checkout</td><td>Usually consistency for the order itself</td></tr>
      <tr><td>Likes, view counts, feeds, shopping carts</td><td>Async, or multi-leader</td><td>Availability: accept writes, merge later</td></tr>
      <tr><td>Reporting and extracts</td><td>Read from an async replica</td><td>Stale by seconds is fine</td></tr></table>` },
    { h: 'Consistency models, PACELC and consensus', body: `<table><tr><th>Model</th><th>Promise</th></tr>
      <tr><td>Linearizable</td><td>Every read sees the latest completed write, as if there were one copy</td></tr>
      <tr><td>Sequential</td><td>Everyone sees operations in the same order, not necessarily real time</td></tr>
      <tr><td>Causal</td><td>Effects never appear before their causes; the strongest model that stays available during a partition</td></tr>
      <tr><td>Eventual</td><td>Copies converge if writes stop</td></tr></table>
      <ul><li><b>Serializable vs linearizable:</b> serializable is about transactions behaving as if run one at a time; linearizable is about a single object reflecting the latest write in real time.</li>
      <li><b>PACELC:</b> if Partitioned, choose Availability or Consistency; Else, choose Latency or Consistency. Cassandra is PA/EL, Spanner is PC/EC. Labels like "CP database" hide these per-operation choices.</li>
      <li><b>Other replication-lag fixes:</b> monotonic reads (a user always hits the same replica) and consistent prefix reads (causally related writes appear in order).</li>
      <li><b>Multi-leader conflicts:</b> last-write-wins silently drops one of two concurrent writes.</li>
      <li><b>Split brain and fencing tokens:</b> an old leader that thinks it is still leader must be rejected; storage accepts only the highest token.</li>
      <li><b>Leaderless quorums:</b> each key lives on n nodes. Write to w and read from r, and when w + r &gt; n every read reaches at least one node with the latest write (n = 3, w = 2, r = 2). Races and sloppy quorums can still return stale data, so it isn't linearizable.</li>
      <li><b>Raft:</b> a majority quorum, so 2f + 1 nodes survive f failures (five nodes survive two).</li>
      <li><b>Across services:</b> two-phase commit blocks if the coordinator dies; sagas use compensating steps; the outbox pattern publishes events reliably.</li></ul>` },
    { h: 'Why data engineers care', body: `<ul><li>Reading from a replica for extracts protects the primary — but lag means your extract may miss the last seconds.</li><li>CDC usually reads from the primary's log; know what happens to it on failover (slot recreation, resnapshot).</li><li>Distributed stores you use (Kafka, Cassandra, object storage) make CAP choices; know their defaults.</li></ul>` }
  ],
  quiz: [
    { q: 'A user updates their address and immediately sees the old one. Likely cause?', a: ['Cache bug only', 'Reading from a lagging async replica', 'Disk full', 'Wrong index'], c: 1, why: 'Use read-your-writes from the primary after changes.' },
    { q: 'The business can\'t lose any confirmed payment. Replication?', a: ['Async', 'Synchronous to a standby', 'None', 'Nightly backup only'], c: 1, why: 'Sync gives RPO = 0 at the cost of write latency.' },
    { q: 'During a network partition, a wallet service should prefer…', a: ['Availability', 'Consistency — refuse writes rather than allow double spending', 'Neither', 'Random'], c: 1, why: 'Money must not diverge.' },
    { q: 'n = 3, w = 2, r = 2. Is the store linearizable?', a: ['Yes, w + r > n guarantees it', 'No: overlapping quorums still allow stale reads under races and sloppy quorums', 'Only if n = 5', 'Only for deletes'], c: 1, why: 'Quorum overlap is necessary but not sufficient for linearizability.' },
    { q: 'How many Raft nodes do you need to survive two failures?', a: ['3', '4', '5', '6'], c: 2, why: 'A majority must stay up: 2f + 1 = 5 for f = 2.' }
  ],
  rules: ['<b>Replicate for availability and read scale.</b>', '<b>Expect lag; read your own writes from the primary.</b>', '<b>Agree RPO/RTO with the business.</b>', '<b>Sync for zero loss, async for speed.</b>', '<b>Under partition: money → consistency.</b>'],
  interview: 'Replicas copy the primary\'s log for availability and read scaling; async replication is fast but lags and can lose the last writes on failover, sync gives RPO zero at a latency cost. I handle lag with read-your-writes, agree RPO and RTO with the business, and under a network partition choose consistency for money and availability where staleness is acceptable.'
});

/* ============ Cost optimization ============ */
DE_LESSONS.push({
  id: 'cost-optimization', module: 'storage', order: 6, icon: 'chart', view: 'board',
  title: { en: 'Paying less for the same data' },
  level: 'Intermediate', minutes: 2, tags: ['finops', 'cost', 'auto suspend', 'storage tiers', 'lifecycle', 'tagging', 'budget'],
  steps: [
    { title: { en: 'The bill went up' }, short: { en: 'The bill' } },
    { title: { en: 'Put a name on everything' }, short: { en: 'Names' } },
    { title: { en: 'Running for nobody' }, short: { en: 'Idle' } },
    { title: { en: 'The same question, all day' }, short: { en: 'Dashboard' } },
    { title: { en: 'Old files in an expensive place' }, short: { en: 'Storage' } },
    { title: { en: 'Nobody noticed' }, short: { en: 'The result' } },
    { title: { en: 'It creeps back' }, short: { en: 'Every week' } }
  ],
  deep: [
    { h: 'Biggest levers', body: `<table><tr><th>Area</th><th>Lever</th></tr><tr><td>Compute</td><td>Auto-suspend, right-sizing, separate warehouses, scheduling heavy jobs, committed-use discounts</td></tr><tr><td>Queries</td><td>Prune with partitions/clustering, avoid SELECT *, incremental models, pre-aggregates, result cache</td></tr><tr><td>Storage</td><td>Lifecycle tiers (hot → cool → archive), retention policies, compaction, shorter time travel on transient tables</td></tr><tr><td>Process</td><td>Tags, cost per team/query, budgets and alerts, weekly top-N review</td></tr></table>` },
    { h: 'Levers depend on the pricing model', body: `<table><tr><th>Pricing</th><th>You pay for</th><th>Biggest levers</th></tr>
      <tr><td>BigQuery on-demand</td><td>Bytes scanned (first 1 TiB a month free)</td><td>Partition and cluster, select fewer columns, preview with the table preview instead of SELECT *</td></tr>
      <tr><td>BigQuery editions</td><td>Slot-hours</td><td>Autoscaling limits, reservations for steady load</td></tr>
      <tr><td>Snowflake</td><td>Credits per second while a warehouse runs (60-second minimum per resume), plus storage</td><td>Auto-suspend, right-sizing, separate warehouses, fewer resumes</td></tr>
      <tr><td>Databricks</td><td>DBUs plus the cloud VMs</td><td>Job clusters over all-purpose clusters, autoscaling, spot instances</td></tr></table>
      <ul><li><b>Auto-suspend trade-off:</b> too long and idle time bills; too short and every resume pays the 60-second minimum and loses the warehouse's local cache. One minute suits bursty dev work; BI warehouses with steady traffic often keep a few minutes.</li>
      <li><b>Bigger isn't always dearer:</b> a warehouse twice the size costs twice per second, so if the query runs in half the time the cost is the same.</li>
      <li><b>FinOps phases:</b> inform (tag and attribute), optimize (fix the top spenders), operate (budgets, alerts, weekly review). Link to the pricing pages rather than memorising prices; they change.</li></ul>` },
    { h: 'Find the expensive queries (Snowflake)', body: `<pre><code>SELECT query_tag, warehouse_name,
       SUM(total_elapsed_time)/1000/3600 AS hours,
       COUNT(*) AS runs
FROM snowflake.account_usage.query_history
WHERE start_time &gt;= DATEADD(day, -7, CURRENT_TIMESTAMP())
GROUP BY 1, 2
ORDER BY hours DESC
LIMIT 10;</code></pre>` }
  ],
  quiz: [
    { q: 'First step when a data bill jumps unexpectedly?', a: ['Buy reservations', 'Tag resources and attribute cost to teams and queries', 'Delete data', 'Switch vendor'], c: 1, why: 'Visibility before optimization.' },
    { q: 'A dashboard refreshes every 5 minutes but data changes hourly. Best fix?', a: ['Bigger warehouse', 'Refresh hourly from a pre-aggregated table', 'More clusters', 'Nothing'], c: 1, why: 'Match refresh to data freshness and scan less.' },
    { q: 'Old raw logs must be kept 5 years but are almost never read. Store them…', a: ['Hot tier', 'Archive tier via lifecycle rules', 'In the warehouse', 'On laptops'], c: 1, why: 'Cheapest tier for rarely accessed data.' },
    { q: 'Why not set Snowflake auto-suspend to 5 seconds everywhere?', a: ['It is not allowed', 'Each resume bills at least 60 seconds and loses the local cache', 'Warehouses never resume', 'It disables the result cache forever'], c: 1, why: 'Frequent resumes can cost more than staying up for a minute.' },
    { q: 'The FinOps phases, in order?', a: ['Optimize, inform, operate', 'Inform, optimize, operate', 'Operate, optimize, inform', 'Buy, tag, delete'], c: 1, why: 'See the cost first, then cut it, then keep it down.' }
  ],
  rules: ['<b>Tag everything; attribute cost.</b>', '<b>Auto-suspend idle compute.</b>', '<b>Fix the top expensive queries first.</b>', '<b>Tier and expire storage.</b>', '<b>Budgets, alerts, weekly review.</b>'],
  interview: 'I start with visibility: tag resources and attribute cost per team and query. Then I suspend idle compute, fix the handful of expensive queries with pruning, pre-aggregation and sensible refresh rates, move cold data to cheaper tiers with lifecycle rules, and keep budgets, alerts and a weekly cost review.'
});
