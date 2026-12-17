window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 05 · Storage at scale. Isometric lessons, English. */

/* ============ 1. Partitioning and file layout ============ */
DE_LESSONS.push({
  id: 'partitioning', module: 'storage', order: 1, icon: 'folder', view: 'iso',
  title: { en: 'Partitioning and file layout' },
  level: 'Intermediate', minutes: 7, tags: ['partition pruning', 'small files', 'compaction', 'z-order', 'clustering', 'skew'],
  metrics: [
    { id: 'scan', label: { en: 'Data scanned' }, v: '—' },
    { id: 'files', label: { en: 'Files opened' }, v: '—' },
    { id: 'cost', label: { en: 'Query cost' }, v: '—' }
  ],
  nodes: [
    { id: 'q', gx: 0, gy: 1, label: "WHERE day = '11-22'", sub: 'SUM(amount)', icon: 'search', tone: 'user', size: 1.05 },
    { id: 'all', gx: 3.2, gy: 1, label: 'gps_events', sub: '30 TB, one pile', icon: 'bucket', tone: 'store', size: 1.3 },
    { id: 'p0', gx: 2, gy: 0, label: 'day=11-18', sub: '~40 GB', icon: 'folder', tone: 'store', hidden: true },
    { id: 'p1', gx: 3.2, gy: 0, label: 'day=11-19', sub: '~40 GB', icon: 'folder', tone: 'store', hidden: true },
    { id: 'p2', gx: 4.4, gy: 0, label: 'day=11-20', sub: '~40 GB', icon: 'folder', tone: 'store', hidden: true },
    { id: 'p3', gx: 5.6, gy: 0, label: 'day=11-21', sub: '~40 GB', icon: 'folder', tone: 'store', hidden: true },
    { id: 'p4', gx: 2, gy: 1.8, label: 'day=11-22', sub: '~40 GB', icon: 'folder', tone: 'store', hidden: true },
    { id: 'p5', gx: 3.2, gy: 1.8, label: 'day=11-23', sub: '~40 GB', icon: 'folder', tone: 'store', hidden: true },
    { id: 'p6', gx: 4.4, gy: 1.8, label: 'day=11-24', sub: '~40 GB', icon: 'folder', tone: 'store', hidden: true }
  ],
  edges: [
    { id: 'eAll', from: 'q', to: 'all', tone: 'read' },
    { id: 'e4', from: 'q', to: 'p4', tone: 'read', hidden: true, route: 'yx' },
    { id: 'e0', from: 'q', to: 'p0', tone: 'muted', dashed: true, hidden: true, route: 'yx' }
  ],
  tables: [
    { id: 'tF', dock: 'tr', w: 420, title: 'files in day=11-22/', cols: ['file', 'size', 'min SAR', 'max SAR'], rows: [], hidden: true }
  ],
  steps: [
    { title: { en: 'A very big table' }, short: { en: 'Big table' },
      say: { en: `The GPS events table holds three years of driver pings: thirty terabytes. Almost every question is about a specific day or week. Let's see what happens when the table has no layout at all.` },
      do: [{ focus: ['all', 'q'] }] },
    { title: { en: 'No partitions: scan everything' }, short: { en: 'Full scan' },
      say: { en: `Without partitions, the engine can't know where yesterday's rows are. It opens every file. In a pay-per-terabyte warehouse like BigQuery, one innocent query to check yesterday costs you all thirty terabytes.` },
      do: [{ flow: 'eAll', tone: 'err', label: 'scan 30 TB', count: 3, gap: 400 }, { state: 'all', s: 'err' }, { metric: 'scan', v: '30 TB', tone: 'err' }, { metric: 'files', v: '240,000', tone: 'err' }, { metric: 'cost', v: '$$$$', tone: 'err' }] },
    { title: { en: 'Partition by date' }, short: { en: 'Partitions' },
      say: { en: `Partitioning splits the table into folders by a column value, here one folder per day. Each row is written into its day's folder. SQL sees one table, but on storage the days are physically separate.` },
      do: [{ hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] }, { metric: 'scan', v: '—' }, { metric: 'files', v: '—' }, { metric: 'cost', v: '—' }] },
    { title: { en: 'Partition pruning' }, short: { en: 'Pruning' },
      say: { en: `Now the filter on day tells the engine exactly which folder to open. It skips the others without reading a byte. This is partition pruning: thirty terabytes become forty gigabytes, and the query costs cents.` },
      do: [{ hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] }, { focus: ['p4', 'e4', 'q'] }, { flow: 'e4', label: 'only 11-22', count: 2 }, { state: 'p4', s: 'ok' }, { label: 'p4', text: 'day=11-22', sub: '40 GB' },
        { metric: 'scan', v: '40 GB', tone: 'ok' }, { metric: 'files', v: '320', tone: 'ok' }, { metric: 'cost', v: '$', tone: 'ok' }] },
    { title: { en: 'Partition by how you filter' }, short: { en: 'Pick the column' },
      say: { en: `Pick the partition column from how people query, usually a date. Pruning only works when queries filter on that column directly. Wrapping it in a function, or filtering on a different timestamp, can silently bring back the full scan.` },
      do: [{ hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] }, { label: 'q', text: "WHERE day = '11-22'", sub: "✓ this prunes · ✗ DATE(created_at) = … scans all" }] },
    { title: { en: 'Too many partitions' }, short: { en: 'Over-partition' },
      say: { en: `Partitioning by a high-cardinality column, like driver id, creates millions of tiny folders. Listing and planning them becomes the bottleneck. A partition should hold at least about a gigabyte. If days are too small, partition by month.` },
      do: [{ hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] }, { label: 'p0', text: 'driver=00001', sub: '3 KB' }, { label: 'p1', text: 'driver=00002', sub: '1 KB' }, { label: 'p2', text: 'driver=00003', sub: '5 KB' },
        { label: 'p3', text: 'driver=00004', sub: '2 KB' }, { label: 'p4', text: '… 40k more', sub: 'metadata explodes' }, { label: 'p5', text: 'driver=00006', sub: '1 KB' }, { label: 'p6', text: 'driver=00007', sub: '4 KB' }, { state: 'p4', s: 'err' }, { metric: 'files', v: '4,000,000', tone: 'err' }] },
    { title: { en: 'Small files and compaction' }, short: { en: 'Small files' },
      say: { en: `Streaming writers add a file every minute, so one day ends up with over a thousand one-megabyte files, and every file has a fixed cost to open. Compaction rewrites them into a few files of about a hundred twenty eight megabytes to one gigabyte each, in the background.` },
      do: [{ hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0', 'tF'] }, { state: 'p4', s: 'ok' }, { label: 'p4', text: 'day=11-22', sub: '1,440 → 40 files' },
        { rows: 'tF', set: [{ c: ['part-0001 … 1440', '~28 MB each', '', ''], t: 'old' }, { c: ['compact-01.parquet', '1.0 GB', '3', '9,950'], t: 'new' }, { c: ['compact-02.parquet', '1.0 GB', '1', '9,990'], t: 'new' }, ['… 38 more', '', '', '']], mark: [1, 2] },
        { metric: 'files', v: '40', tone: 'ok' }] },
    { title: { en: 'A filter on another column scans everything again' }, short: { en: 'Wrong filter' },
      say: { en: `Then support asks for one customer's orders, with no date in the query. Every day folder could hold that customer, so all thirty terabytes get scanned again. Partitions only help the filter they were built for.` },
      do: [{ label: 'q', text: "customer = 'C-17'", sub: 'no day filter' }, { focus: ['q', 'p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'] },
        { label: 'p0', text: 'day=11-18', sub: '~40 GB' }, { label: 'p1', text: 'day=11-19', sub: '~40 GB' }, { label: 'p2', text: 'day=11-20', sub: '~40 GB' }, { label: 'p3', text: 'day=11-21', sub: '~40 GB' }, { label: 'p4', text: 'day=11-22', sub: '~40 GB' }, { label: 'p5', text: 'day=11-23', sub: '~40 GB' }, { label: 'p6', text: 'day=11-24', sub: '~40 GB' },
        { state: 'p4', s: 'warn' }, { flow: 'e4', tone: 'err' }, { flow: 'e0', tone: 'err', delay: 300 },
        { metric: 'scan', v: '30 TB', tone: 'err' }, { metric: 'files', v: { en: 'all of them' }, tone: 'err' }, { metric: 'cost', v: '$$$$', tone: 'err' }, { hide: ['tF'] }] },
    { title: { en: 'Sort inside partitions' }, short: { en: 'Clustering' },
      say: { en: `Inside a partition, sorting or clustering by a second column, like amount or driver, gives each file a narrow min and max. A query for orders above five thousand riyals opens just one file. Delta uses liquid clustering (or the older Z-order), BigQuery calls it clustering, and ClickHouse uses its order by key.` },
      do: [{ hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0', 'tF'] }, { label: 'p4', text: 'day=11-22', sub: '40 files' },
        { rows: 'tF', set: [{ c: ['file-01', '1 GB', '1', '400'], t: 'old' }, { c: ['file-02', '1 GB', '401', '2,100'], t: 'old' }, { c: ['file-03', '1 GB', '2,101', '9,990'], t: 'read' }], mark: [2] }, { metric: 'scan', v: '1 GB', tone: 'ok' }, { label: 'q', text: "day = '11-22' AND amount > 5000", sub: 'opens file-03 only' }, { state: 'p4', s: 'ok' }, { metric: 'files', v: '1', tone: 'ok' }, { metric: 'cost', v: '$', tone: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Partition by how you filter, usually date, with partitions of at least a gigabyte. Never partition by a high-cardinality id. Compact small files regularly, and cluster inside partitions by the next most filtered column.` },
      do: [{ hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] }, { flow: 'e4', count: 2 }] }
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

/* ============ 2. Lakehouse table formats ============ */
DE_LESSONS.push({
  id: 'lakehouse', module: 'storage', order: 2, icon: 'cube', view: 'iso',
  title: { en: 'Lakehouse table formats' },
  level: 'Advanced', minutes: 8, tags: ['iceberg', 'delta', 'hudi', 'snapshot', 'acid', 'time travel', 'catalog', 'merge on read'],
  metrics: [
    { id: 'snap', label: { en: 'Current snapshot' }, v: '—' },
    { id: 'acid', label: 'ACID', v: { en: 'no' } },
    { id: 'tt', label: { en: 'Time travel' }, v: { en: 'no' } }
  ],
  nodes: [
    { id: 'spark', gx: 0, gy: 0, label: 'Spark', sub: 'writer', icon: 'gear', tone: 'proc' },
    { id: 'trino', gx: 0, gy: 1.6, label: 'Trino', sub: 'reader', icon: 'search', tone: 'user' },
    { id: 'snow', gx: 0, gy: 3.1, label: 'Snowflake', sub: 'reader', icon: 'snow', tone: 'user', hidden: true },
    { id: 'cat', gx: 1.9, gy: 1.6, label: 'Catalog', sub: 'pointer → v1', icon: 'key', tone: 'serve', hidden: true },
    { id: 'meta', gx: 3.6, gy: 1.6, label: 'metadata', sub: 'v1.json', icon: 'file', tone: 'serve', hidden: true },
    { id: 'files', gx: 5.3, gy: 1.6, label: 'Parquet files', sub: 'object storage', icon: 'bucket', tone: 'store', size: 1.2 }
  ],
  edges: [
    { id: 'raw', from: 'spark', to: 'files', tone: 'write', route: 'xy' },
    { id: 'rr', from: 'trino', to: 'files', tone: 'read', dashed: true },
    { id: 'w', from: 'spark', to: 'cat', tone: 'write', hidden: true, route: 'xy' },
    { id: 'rT', from: 'trino', to: 'cat', tone: 'read', hidden: true },
    { id: 'rS', from: 'snow', to: 'cat', tone: 'read', hidden: true, route: 'xy' },
    { id: 'c', from: 'cat', to: 'meta', tone: 'read', hidden: true },
    { id: 'm', from: 'meta', to: 'files', tone: 'read', hidden: true }
  ],
  tables: [
    { id: 'tSnap', dock: 'tr', title: 'snapshots', cols: ['id', 'op', 'files'], rows: [], hidden: true },
    { id: 'tFiles', dock: 'br', title: 'data files', cols: ['file', 'rows', 'in'], rows: [['a.parquet', '1M', '—'], ['b.parquet', '1M', '—']] }
  ],
  steps: [
    { title: { en: 'A lake is just files' }, short: { en: 'Just files' },
      say: { en: `A data lake stores Parquet files in cheap object storage. It scales almost without limit and any engine can read it. But a folder of files is not a table: no transactions, no safe updates, and no record of which files belong together.` },
      do: [{ focus: ['files', 'tFiles'] }] },
    { title: { en: 'What goes wrong' }, short: { en: 'Problems' },
      say: { en: `If a Spark job dies halfway through writing, Trino reads half the new files and reports wrong totals. Two writers can overwrite each other. Deleting one customer for a privacy request means rewriting files by hand.` },
      do: [{ flow: 'raw', label: 'writing…', tone: 'err' }, { flow: 'rr', tone: 'read', delay: 900 }, { state: 'trino', s: 'err' },
        { rows: 'tFiles', set: [['a.parquet', '1M', '—'], ['b.parquet', '1M', '—'], { c: ['c.parquet', '0.4M', 'half-written!'], t: 'bad' }], mark: [2] }] },
    { title: { en: 'Add a metadata layer' }, short: { en: 'Metadata' },
      say: { en: `Table formats, Apache Iceberg, Delta Lake and Hudi, add a metadata layer over the same Parquet files. Metadata lists exactly which files make up each version of the table, plus the schema, partitioning and column statistics.` },
      do: [{ state: 'trino', s: '' }, { hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'tSnap'] },
        { rows: 'tFiles', set: [{ c: ['a.parquet', '1M', 'S1'], t: 'new' }, { c: ['b.parquet', '1M', 'S1'], t: 'new' }], mark: [0, 1] }, { rows: 'tSnap', set: [['S1', 'append', 'a, b']] }, { metric: 'snap', v: 'S1' }] },
    { title: { en: 'Commits are atomic' }, short: { en: 'Atomic commit' },
      say: { en: `A write happens in two phases. Spark writes new data files that no reader can see yet. Then it writes new metadata and atomically swaps the catalog pointer from version one to version two. Readers see the old table or the new one, never something in between.` },
      do: [{ hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'tSnap', 'w'] }, { flow: 'w', label: 'commit v2' }, { state: 'cat', s: 'hot' }, { label: 'cat', text: 'Catalog', sub: 'pointer → v2' }, { label: 'meta', text: 'metadata', sub: 'v2.json' },
        { rows: 'tFiles', set: [['a.parquet', '1M', 'S1, S2'], ['b.parquet', '1M', 'S1, S2'], { c: ['c.parquet', '1M', 'S2'], t: 'new' }], mark: [2] },
        { rows: 'tSnap', set: [['S1', 'append', 'a, b'], { c: ['S2', 'append', 'a, b, c'], t: 'new' }], mark: [1] }, { metric: 'snap', v: 'S2' }, { metric: 'acid', v: { en: 'yes' }, tone: 'ok' }] },
    { title: { en: 'Readers get a consistent snapshot' }, short: { en: 'Isolation' },
      say: { en: `Trino asks the catalog for the current metadata and reads exactly the files in that snapshot. A commit during the query doesn't affect it. Two concurrent writers use optimistic concurrency: if both build on the same version, one retries.` },
      do: [{ hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'tSnap', 'w', 'rT'] }, { label: 'cat', text: 'Catalog', sub: 'pointer → v2' }, { flow: 'rT', tone: 'read', label: 'current?' }, { flow: 'c', tone: 'read', label: 'v2', delay: 800 }, { flow: 'm', tone: 'read', delay: 1500 }, { state: 'trino', s: 'ok' }] },
    { title: { en: 'Updates, deletes and time travel' }, short: { en: 'Row changes' },
      say: { en: `Files are immutable, so a delete either rewrites the affected file, called copy on write, or writes a small delete file merged at read time, called merge on read. And because old snapshots still exist, you can query the table as of last week, or roll back a bad write.` },
      do: [{ hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'tSnap', 'w'] }, { label: 'cat', text: 'Catalog', sub: 'pointer → v3' },
        { rows: 'tSnap', set: [['S1', 'append', 'a, b'], { c: ['S2', 'append', 'a, b, c'], t: 'read' }, { c: ['S3', 'delete', 'a2, b, c'], t: 'new' }], mark: [2] }, { metric: 'snap', v: 'S3' }, { metric: 'tt', v: { en: 'yes' }, tone: 'ok' },
        { label: 'meta', text: 'metadata', sub: 'last week: FOR VERSION AS OF S2' }] },
    { title: { en: 'Deletion vectors: mark rows deleted, rewrite nothing' }, short: { en: 'Deletion vectors' },
      say: { en: `Iceberg version three, like Delta, adds deletion vectors. Deleting one customer's row writes a tiny bitmap of deleted positions instead of rewriting a million row file. Readers skip those rows, and compaction folds them in later.` },
      do: [{ rows: 'tSnap', set: [['S3', 'delete', 'a2, b, c'], { c: ['S4', 'delete (DV)', 'a2 + a2.dv, b, c'], t: 'new' }], mark: [1] },
        { rows: 'tFiles', set: [['a2.parquet', '0.99M', 'S3, S4'], { c: ['a2.dv (Puffin)', 'bitmap: 1 row', 'S4'], t: 'new' }, ['b.parquet', '1M', 'S3, S4'], ['c.parquet', '1M', 'S3, S4']], mark: [1] },
        { metric: 'snap', v: 'S4' }, { label: 'meta', text: 'metadata', sub: 'v3: deletion vector on a2.parquet' }, { label: 'cat', text: 'Catalog', sub: 'pointer → v4' }] },
    { title: { en: 'One table, many engines' }, short: { en: 'Open' },
      say: { en: `The biggest win is openness. Spark writes, Trino and Snowflake read, Flink streams in, all on one copy of the data through a shared catalog. No vendor owns your storage.` },
      do: [{ hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'tSnap', 'w', 'rT', 'snow', 'rS'] }, { flow: 'rS', tone: 'read' }, { flow: 'rT', tone: 'read', delay: 300 }, { state: 'snow', s: 'ok' }] },
    { title: { en: 'Housekeeping' }, short: { en: 'Maintenance' },
      say: { en: `Tables need maintenance. Expire old snapshots so their files can be deleted, which also matters for privacy deletes, because old snapshots still contain deleted rows. Compact small files, and remove orphan files left by failed writes.` },
      do: [{ hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'tSnap', 'w'] }, { rows: 'tSnap', set: [{ c: ['S1', 'expired', '—'], t: 'del' }, { c: ['S2', 'expired', '—'], t: 'del' }, ['S3', 'delete', 'a2, b, c'], ['S4', 'delete (DV)', 'a2 + a2.dv, b, c']] },
        { rows: 'tFiles', set: [{ c: ['a.parquet', '1M', 'deleted'], t: 'del' }, ['b.parquet', '1M', 'S3, S4'], ['c.parquet', '1M', 'S3, S4'], ['a2.parquet', '0.99M', 'S3, S4'], ['a2.dv (Puffin)', 'bitmap: 1 row', 'S4']], mark: [0] }, { metric: 'tt', v: { en: 'last 7 days' } }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Never build a serious lake on raw folders. Use an open table format, Iceberg or Delta, for atomic commits, updates and deletes, time travel and schema evolution. And schedule snapshot expiry and compaction from day one.` },
      do: [{ hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'w', 'rT'] }, { state: 'cat', s: 'ok' }, { flow: 'w' }, { flow: 'rT', tone: 'read', delay: 700 }] }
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

/* ============ 3. Inside a cloud warehouse ============ */
DE_LESSONS.push({
  id: 'mpp-warehouse', module: 'storage', order: 3, icon: 'layers', view: 'iso',
  title: { en: 'Inside a cloud warehouse' },
  level: 'Intermediate', minutes: 7, tags: ['snowflake', 'bigquery', 'separation of storage and compute', 'micro-partitions', 'scaling', 'result cache', 'concurrency'],
  metrics: [
    { id: 'etl', label: { en: 'ETL load time' }, v: '—' },
    { id: 'bi', label: { en: 'Dashboard speed' }, v: '—' },
    { id: 'pay', label: { en: 'You pay for' }, v: '—' }
  ],
  nodes: [
    { id: 'etl', gx: 0, gy: 0, label: 'dbt / ETL jobs', sub: 'month-end load', icon: 'gear', tone: 'proc' },
    { id: 'bi', gx: 0, gy: 2.2, label: 'Power BI users', sub: '300 finance users', icon: 'users', tone: 'user' },
    { id: 'old', gx: 2, gy: 1.1, label: 'One DB server', sub: 'storage + compute', icon: 'server', tone: 'store', size: 1.2 },
    { id: 'whE', gx: 2, gy: 0, label: 'ETL warehouse', sub: 'size L', icon: 'cube', tone: 'proc', hidden: true },
    { id: 'whB', gx: 2, gy: 2.2, label: 'BI warehouse', sub: 'size S × 1–4', icon: 'cube', tone: 'serve', hidden: true },
    { id: 'svc', gx: 3.8, gy: 1.1, label: 'Cloud services', sub: 'optimizer · metadata · cache', icon: 'dag', tone: 'stream', hidden: true },
    { id: 'st', gx: 5.6, gy: 1.1, label: 'Storage', sub: 'micro-partitions on S3', icon: 'bucket', tone: 'store', size: 1.2, hidden: true }
  ],
  edges: [
    { id: 'o1', from: 'etl', to: 'old', tone: 'write', route: 'yx' },
    { id: 'o2', from: 'bi', to: 'old', tone: 'read', route: 'yx' },
    { id: 'e1', from: 'etl', to: 'whE', tone: 'write', hidden: true },
    { id: 'e2', from: 'bi', to: 'whB', tone: 'read', hidden: true },
    { id: 'e3', from: 'whE', to: 'svc', tone: 'write', hidden: true },
    { id: 'e4', from: 'whB', to: 'svc', tone: 'read', hidden: true },
    { id: 'e5', from: 'svc', to: 'st', tone: 'base', hidden: true }
  ],
  tables: [
    { id: 'tL', dock: 'tr', w: 470, title: 'BigQuery on-demand: what gets billed', sub: 'orders table, about 2.4 TB, partitioned by day', cols: ['query', 'reads', 'billed'], hidden: true,
      rows: [['SELECT * … LIMIT 10', 'every column, every day', 'about 2.4 TB'], ['SELECT id, amount … LIMIT 10', '2 columns, every day', 'about 90 GB'], ["… WHERE day = '11-22' LIMIT 10", '2 columns, 1 day', 'about 120 MB']] }
  ],
  steps: [
    { title: { en: 'Month-end: everyone at once' }, short: { en: 'Contention' },
      say: { en: `It's month-end. The ETL jobs load a month of data, and at the same time three hundred finance users open their dashboards. On a classic database server, storage and compute are one box, so the heavy load and the dashboards fight for the same CPU. Everything is slow.` },
      do: [{ flow: 'o1', label: 'heavy load', count: 3, gap: 300 }, { flow: 'o2', count: 3, gap: 300, delay: 200 }, { state: 'old', s: 'err' }, { metric: 'etl', v: '3 h', tone: 'err' }, { metric: 'bi', v: '45 s', tone: 'err' }] },
    { title: { en: 'Separate storage and compute' }, short: { en: 'Separation' },
      say: { en: `Cloud warehouses like Snowflake separate them. The data is stored once, in cheap object storage. Compute comes as independent clusters, called virtual warehouses, that all read the same data.` },
      do: [{ hide: ['old', 'o1', 'o2'] }, { show: ['whE', 'whB', 'svc', 'st', 'e1', 'e2', 'e3', 'e4', 'e5'] }, { focus: ['st', 'whE', 'whB', 'e5', 'svc'] }] },
    { title: { en: 'No more fighting' }, short: { en: 'Isolation' },
      say: { en: `Now the ETL runs on its own large warehouse, and finance uses a separate BI warehouse. They share data but not CPU, so the month-end load no longer slows the dashboards.` },
      do: [{ hide: ['old', 'o1', 'o2'] }, { show: ['whE', 'whB', 'svc', 'st', 'e1', 'e2', 'e3', 'e4', 'e5'] }, { flow: 'e1', label: 'load', count: 3, gap: 300 }, { flow: 'e2', count: 3, gap: 300, delay: 200 }, { flow: 'e5', delay: 900 },
        { metric: 'etl', v: '40 min', tone: 'ok' }, { metric: 'bi', v: '2 s', tone: 'ok' }] },
    { title: { en: 'Micro-partitions and pruning' }, short: { en: 'Pruning' },
      say: { en: `Snowflake splits tables into small, compressed micro-partitions, and the cloud services layer keeps min and max values for every column in each one. A query for November reads only the micro-partitions that can contain November. That metadata layer is why queries skip most of the data.` },
      do: [{ hide: ['old', 'o1', 'o2'] }, { show: ['whE', 'whB', 'svc', 'st', 'e1', 'e2', 'e3', 'e4', 'e5'] }, { state: 'svc', s: 'hot' }, { flow: 'e4', tone: 'read' }, { flow: 'e5', tone: 'read', delay: 800 }, { label: 'st', text: 'Storage', sub: 'read 120 of 9,000 micro-partitions' }] },
    { title: { en: 'Scale up or scale out' }, short: { en: 'Scaling' },
      say: { en: `Two ways to grow. Scale up, a bigger warehouse, makes one heavy query faster. Scale out, a multi-cluster warehouse, adds more clusters when many users queue at once. Big ETL? Scale up. Three hundred users at nine a.m.? Scale out.` },
      do: [{ hide: ['old', 'o1', 'o2'] }, { show: ['whE', 'whB', 'svc', 'st', 'e1', 'e2', 'e3', 'e4', 'e5'] }, { label: 'whE', text: 'ETL warehouse', sub: 'L → XL (up)' }, { label: 'whB', text: 'BI warehouse', sub: 'S × 4 clusters (out)' }, { flow: 'e2', count: 4, gap: 200 }] },
    { title: { en: 'Pay only while running' }, short: { en: 'Billing' },
      say: { en: `Warehouses auto-suspend when idle and resume on the next query, and you pay per second while they run, with a 60-second minimum each time one resumes. The result cache returns an identical recent query instantly, for free. BigQuery takes this further: no clusters at all, you pay per terabyte scanned or for reserved slots.` },
      do: [{ hide: ['old', 'o1', 'o2'] }, { show: ['whE', 'whB', 'svc', 'st', 'e1', 'e2', 'e3', 'e4', 'e5'] }, { state: 'whE', s: 'warn' }, { label: 'whE', text: 'ETL warehouse', sub: 'suspended (idle)' }, { flow: 'e4', tone: 'ok', label: 'result cache hit' },
        { metric: 'pay', v: { en: 'per second (60 s minimum per resume) + storage' } }] },
    { title: { en: 'LIMIT 10 does not make a BigQuery query cheaper' }, short: { en: 'LIMIT trap' },
      say: { en: `An analyst previews a table with select star, limit ten, on BigQuery's on demand pricing. Limit only trims the output. Billing counts the bytes in every column read and every partition not pruned, so name two columns and filter by day.` },
      do: [{ show: ['tL'] }, { focus: ['tL', 'st'] },
        { rows: 'tL', set: [{ c: ['SELECT * … LIMIT 10', 'every column, every day', 'about 2.4 TB'], t: 'bad' }, ['SELECT id, amount … LIMIT 10', '2 columns, every day', 'about 90 GB'], { c: ["… WHERE day = '11-22' LIMIT 10", '2 columns, 1 day', 'about 120 MB'], t: 'new' }], mark: [0, 2] },
        { label: 'st', text: 'Storage', sub: 'billed: bytes of columns read in unpruned partitions' }, { metric: 'pay', v: { en: 'BigQuery on-demand: bytes scanned' } }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Separate workloads onto separate warehouses. Scale up for heavy queries, out for many users. Set auto-suspend short, let pruning work by filtering and clustering well, and remember: in the cloud, idle compute is wasted money.` },
      do: [{ hide: ['old', 'o1', 'o2'] }, { show: ['whE', 'whB', 'svc', 'st', 'e1', 'e2', 'e3', 'e4', 'e5'] }, { flow: 'e1' }, { flow: 'e2', delay: 200 }, { flow: 'e5', delay: 800 }, { hide: ['tL'] }, { label: 'st', text: 'Storage', sub: 'micro-partitions on S3' }] }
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

/* ============ 4. Replication and CAP ============ */
DE_LESSONS.push({
  id: 'replication-cap', module: 'storage', order: 4, icon: 'server', view: 'iso',
  title: { en: 'Replication, failover and CAP' },
  level: 'Advanced', minutes: 8, tags: ['replication', 'read replica', 'replication lag', 'failover', 'rpo', 'rto', 'cap', 'consistency'],
  metrics: [
    { id: 'lag', label: { en: 'Replica lag' }, v: '—' },
    { id: 'rpo', label: { en: 'Data loss (RPO)' }, v: '—' },
    { id: 'rto', label: { en: 'Downtime (RTO)' }, v: '—' }
  ],
  zones: [
    { id: 'z1', gx: 1.9, gy: 0.4, gw: 2.4, gh: 1.2, label: 'Data center A', tone: 'src' },
    { id: 'z2', gx: 1.9, gy: 2.2, gw: 2.4, gh: 1.2, label: 'Data center B', tone: 'proc', hidden: true }
  ],
  nodes: [
    { id: 'app', gx: 0, gy: 1.6, label: 'Wallet app', sub: 'reads + writes', icon: 'app', tone: 'user' },
    { id: 'pri', gx: 2, gy: 0.9, label: 'Primary', sub: 'accepts writes', icon: 'db', tone: 'store', size: 1.15 },
    { id: 'r1', gx: 3.6, gy: 0.9, label: 'Read replica', sub: 'same data center', icon: 'db', tone: 'serve', hidden: true },
    { id: 'r2', gx: 2, gy: 2.7, label: 'Standby replica', sub: 'other data center', icon: 'db', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'w', from: 'app', to: 'pri', tone: 'write', route: 'yx' },
    { id: 'rep1', from: 'pri', to: 'r1', tone: 'write', hidden: true, label: 'WAL' },
    { id: 'rep2', from: 'pri', to: 'r2', tone: 'write', hidden: true, label: 'WAL' },
    { id: 'rd', from: 'app', to: 'r1', tone: 'read', hidden: true, route: 'yx' },
    { id: 'fo', from: 'app', to: 'r2', tone: 'write', hidden: true, route: 'xy' }
  ],
  tables: [
    { id: 'tQ', dock: 'tr', w: 440, title: 'leaderless quorum', sub: 'Dynamo-style stores, Cassandra', cols: ['setting', 'value', 'means'], hidden: true,
      rows: [['n', '3', 'copies of each key'], ['w', '2', 'a write waits for 2 acks'], ['r', '2', 'a read asks 2 nodes'], ['w + r > n', '4 > 3', 'every read overlaps the latest write'], ['but', 'not linearizable', 'races can still return stale data']] }
  ],
  steps: [
    { title: { en: 'One database is one point of failure' }, short: { en: 'Single DB' },
      say: { en: `The wallet app writes to one database. If that server dies, payments stop. And as the app grows, every read and write competes on the same machine. Replication keeps copies of the data on other servers.` },
      do: [{ flow: 'w', count: 3, gap: 300 }, { focus: ['app', 'pri', 'w'] }] },
    { title: { en: 'Replicas copy the log' }, short: { en: 'Replication' },
      say: { en: `The primary accepts all writes and ships its write-ahead log to replicas, which replay it. One replica in the same data center serves reads, like transaction history screens, and one in another data center is a standby for disasters.` },
      do: [{ show: ['r1', 'r2', 'rep1', 'rep2', 'z2', 'rd'] }, { flow: 'w' }, { flow: 'rep1', label: 'WAL', delay: 700 }, { flow: 'rep2', label: 'WAL', delay: 700 }, { flow: 'rd', tone: 'read', delay: 400 }, { metric: 'lag', v: '40 ms', tone: 'ok' }] },
    { title: { en: 'Replication lag bites' }, short: { en: 'Lag' },
      say: { en: `Replication is usually asynchronous, so replicas are a little behind. At peak, the lag reaches two seconds. A customer tops up their wallet, the app reads the balance from the replica, and it still shows the old amount. They top up again. This is a classic real-world bug.` },
      do: [{ show: ['r1', 'r2', 'rep1', 'rep2', 'z2', 'rd'] }, { flow: 'w', label: 'top up 100' }, { flow: 'rd', tone: 'err', label: 'old balance', delay: 400 }, { flow: 'rep1', delay: 2000, dur: 1800 }, { state: 'r1', s: 'warn' }, { metric: 'lag', v: '2 s', tone: 'warn' }] },
    { title: { en: 'Fix: read your own writes' }, short: { en: 'Read-your-writes' },
      say: { en: `The fix is a rule called read your own writes: right after a user changes something, read their data from the primary for a short time, or wait until the replica has caught up to that write. Everything else can still use replicas.` },
      do: [{ show: ['r1', 'r2', 'rep1', 'rep2', 'z2', 'rd'] }, { state: 'r1', s: '' }, { flow: 'w', label: 'top up' }, { flow: 'w', label: 'read balance', tone: 'ok', delay: 700 }, { metric: 'lag', v: '2 s' }] },
    { title: { en: 'Failover: RPO and RTO' }, short: { en: 'Failover' },
      say: { en: `Now data center A loses power. The standby in B is promoted to primary and the app switches to it. Two numbers matter: RPO, how much recent data you can lose, and RTO, how long you're down. With async replication, the last second of payments may be lost.` },
      do: [{ show: ['r1', 'r2', 'rep1', 'rep2', 'z2', 'fo'] }, { state: 'pri', s: 'err' }, { state: 'r1', s: 'err' }, { label: 'r2', text: 'New primary', sub: 'promoted' }, { state: 'r2', s: 'ok' }, { flow: 'fo', label: 'writes now here', delay: 600 },
        { metric: 'rpo', v: { en: '≤ 1 s (async)' }, tone: 'warn' }, { metric: 'rto', v: { en: '30 s' }, tone: 'ok' }] },
    { title: { en: 'Sync replication: no loss, more latency' }, short: { en: 'Sync' },
      say: { en: `To lose nothing, make replication synchronous: a payment is confirmed only after the standby also has it. RPO becomes zero, but every write now waits for the round trip to the other data center. Banks often pay that price; a food app might not.` },
      do: [{ show: ['r1', 'r2', 'rep1', 'rep2', 'z2'] }, { flow: 'w' }, { flow: 'rep2', label: 'wait for ack', delay: 700 }, { metric: 'rpo', v: '0', tone: 'ok' }, { metric: 'lag', v: { en: '+8 ms per write' }, tone: 'warn' }] },
    { title: { en: 'CAP: when the network splits' }, short: { en: 'CAP' },
      say: { en: `The CAP theorem says: when the network between data centers breaks, a partition, you must choose. Stay consistent, by refusing writes on the side that can't reach the primary. Or stay available, by accepting writes on both sides and resolving conflicts later. A wallet should choose consistency: never let money be spent twice.` },
      do: [{ show: ['r1', 'r2', 'rep1', 'rep2', 'z2'] }, { flow: 'rep2', label: 'network down', tone: 'err' }, { state: 'r2', s: 'warn' }, { label: 'r2', text: 'Standby replica', sub: 'C: refuse writes · or A: accept, reconcile later' }] },
    { title: { en: 'Leaderless quorums: w + r > n, still not linearizable' }, short: { en: 'Quorum' },
      say: { en: `Leaderless stores like Cassandra have no primary. Each key lives on three nodes. Write to two, read from two, and every read reaches a node with the latest write. Races can still return stale data, so it isn't linearizable.` },
      do: [{ show: ['tQ'] }, { label: 'pri', text: 'Node 1', sub: 'replica · no leader' }, { label: 'r1', text: 'Node 2', sub: 'replica · no leader' }, { label: 'r2', text: 'Node 3', sub: 'replica · no leader' },
        { flow: 'w', label: 'write, w = 2' }, { flow: 'rep1', label: 'ack', delay: 600 }, { state: 'r2', s: '' },
        { rows: 'tQ', set: [['n', '3', 'copies of each key'], { c: ['w', '2', 'a write waits for 2 acks'], t: 'hot' }, { c: ['r', '2', 'a read asks 2 nodes'], t: 'hot' }, { c: ['w + r > n', '4 > 3', 'every read overlaps the latest write'], t: 'new' }, { c: ['but', 'not linearizable', 'races can still return stale data'], t: 'bad' }], mark: [3, 4] }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Replicate for availability and read scale. Expect replica lag, and read your own writes from the primary. Decide RPO and RTO with the business, and choose sync or async from them. Under a network partition, money needs consistency; feeds and likes can choose availability.` },
      do: [{ show: ['r1', 'r2', 'rep1', 'rep2', 'z2', 'rd'] }, { flow: 'w' }, { flow: 'rep1', delay: 600 }, { flow: 'rep2', delay: 600 }, { flow: 'rd', tone: 'read', delay: 300 },
        { hide: ['tQ'] }, { label: 'pri', text: 'Primary', sub: 'accepts writes' }, { label: 'r1', text: 'Read replica', sub: 'same data center' }, { label: 'r2', text: 'Standby replica', sub: 'other data center' }] }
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

/* ============ 5. Cost optimization ============ */
DE_LESSONS.push({
  id: 'cost-optimization', module: 'storage', order: 5, icon: 'chart', view: 'iso',
  title: { en: 'Cost optimization (FinOps for data)' },
  level: 'Intermediate', minutes: 7, tags: ['finops', 'cost', 'auto suspend', 'storage tiers', 'lifecycle', 'tagging', 'budget'],
  metrics: [
    { id: 'bill', label: { en: 'Monthly bill' }, v: '252,000 SAR' },
    { id: 'saved', label: { en: 'Saved' }, v: '0' }
  ],
  nodes: [
    { id: 'bill', gx: 0, gy: 1, label: 'Cloud bill', sub: '+40% this month', icon: 'chart', tone: 'user', size: 1.1 },
    { id: 'wh', gx: 2, gy: 0, label: 'Warehouse compute', sub: '68% of the bill', icon: 'cube', tone: 'proc', size: 1.1 },
    { id: 'st', gx: 2, gy: 2, label: 'Storage', sub: '22% of the bill', icon: 'bucket', tone: 'store' },
    { id: 'dash', gx: 4, gy: -0.6, label: 'Exec dashboard', sub: 'refresh every 5 min', icon: 'chart', tone: 'serve', hidden: true },
    { id: 'idle', gx: 4, gy: 0.7, label: 'Dev warehouse', sub: 'running all weekend', icon: 'server', tone: 'serve', hidden: true },
    { id: 'old', gx: 4, gy: 2, label: 'Raw logs 2023', sub: 'never read', icon: 'folder', tone: 'store', hidden: true }
  ],
  edges: [
    { id: 'b1', from: 'bill', to: 'wh', tone: 'err', route: 'yx' },
    { id: 'b2', from: 'bill', to: 'st', tone: 'warn', route: 'yx' },
    { id: 'd', from: 'dash', to: 'wh', tone: 'read', hidden: true, route: 'xy' },
    { id: 'i', from: 'idle', to: 'wh', tone: 'muted', hidden: true },
    { id: 'o', from: 'old', to: 'st', tone: 'muted', hidden: true }
  ],
  tables: [
    { id: 'tC', dock: 'tr', w: 420, title: 'cost by tag (this month)', cols: ['team / job', 'SAR'], rows: [], empty: 'untagged: 100%' }
  ],
  steps: [
    { title: { en: 'The bill jumps 40%' }, short: { en: 'The bill' },
      say: { en: `The data platform's cloud bill jumped forty percent this month, to two hundred fifty two thousand riyals, and finance asks why. Nobody knows. The first problem in cloud cost isn't price, it's visibility.` },
      do: [{ flow: 'b1', tone: 'err', count: 2 }, { flow: 'b2', tone: 'warn', delay: 300 }, { state: 'bill', s: 'err' }] },
    { title: { en: 'Tag and attribute everything' }, short: { en: 'Visibility' },
      say: { en: `Step one: tag every warehouse, job and bucket with a team and purpose, and use the platform's query history to attribute cost per query. Now you can see it: one executive dashboard and one development warehouse explain most of the jump.` },
      do: [{ show: ['dash', 'idle', 'old', 'd', 'i', 'o'] }, { rows: 'tC', set: [{ c: ['exec_dashboard refresh', '61,000'], t: 'bad' }, { c: ['dev warehouse (idle)', '38,000'], t: 'bad' }, ['nightly dbt build', '44,000'], ['raw log storage', '29,000'], ['other', '80,000']], mark: [0, 1] }] },
    { title: { en: 'Stop paying for idle' }, short: { en: 'Idle' },
      say: { en: `The development warehouse had auto-suspend switched off and ran all weekend doing nothing. Set auto-suspend to one minute on every warehouse, and add a budget alert. That alone saves thirty eight thousand riyals a month.` },
      do: [{ show: ['dash', 'idle', 'old', 'd', 'i', 'o'] }, { state: 'idle', s: 'ok' }, { label: 'idle', text: 'Dev warehouse', sub: 'auto-suspend 60 s' }, { metric: 'saved', v: '38,000 SAR', tone: 'ok' }] },
    { title: { en: 'Fix the expensive query' }, short: { en: 'Query' },
      say: { en: `The executive dashboard refreshes every five minutes, and each refresh scans the full orders table with select star. But the data only changes hourly. Refresh hourly, select only needed columns, and read from a small pre-aggregated table instead. Same dashboard, a fraction of the cost.` },
      do: [{ show: ['dash', 'idle', 'old', 'd', 'i', 'o'] }, { state: 'idle', s: 'ok' }, { flow: 'd', tone: 'ok', label: 'hourly · agg table' }, { state: 'dash', s: 'ok' }, { label: 'dash', text: 'Exec dashboard', sub: 'hourly, aggregated: −55,000 SAR' }, { metric: 'saved', v: '93,000 SAR', tone: 'ok' }] },
    { title: { en: 'Storage: tiers and lifecycle' }, short: { en: 'Storage' },
      say: { en: `Raw logs from twenty twenty three are never read but sit in the hottest storage tier. Lifecycle rules move data to cool after thirty days and archive after a year, and delete what you're not required to keep. Also shorten time-travel retention on big staging tables.` },
      do: [{ show: ['dash', 'idle', 'old', 'd', 'i', 'o'] }, { state: 'idle', s: 'ok' }, { state: 'dash', s: 'ok' }, { state: 'old', s: 'ok' }, { label: 'old', text: 'Raw logs 2023', sub: 'cool after 30 days · archive after 1 year' }, { flow: 'o', tone: 'ok', label: 'hot → archive' }, { metric: 'saved', v: '115,000 SAR', tone: 'ok' }] },
    { title: { en: 'Make it a habit' }, short: { en: 'Habit' },
      say: { en: `Cost isn't a one-time cleanup. Review the top ten most expensive queries every week, give each team a budget with alerts, right-size warehouses, and once usage is steady, buy committed capacity for a discount. The bill is now back under one hundred forty thousand.` },
      do: [{ show: ['dash', 'idle', 'old', 'd', 'i', 'o'] }, { state: 'idle', s: 'ok' }, { state: 'dash', s: 'ok' }, { state: 'old', s: 'ok' }, { state: 'bill', s: 'ok' }, { metric: 'bill', v: '137,000 SAR', tone: 'ok' }, { metric: 'saved', v: '115,000 SAR', tone: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `You can't cut what you can't see: tag everything and attribute cost to teams and queries. Then suspend idle compute, fix the few expensive queries, tier and expire storage, and review costs every week like any other metric.` },
      do: [{ show: ['dash', 'idle', 'old', 'd', 'i', 'o'] }, { state: 'bill', s: 'ok' }, { metric: 'bill', v: '137,000 SAR', tone: 'ok' }, { flow: 'b1', tone: 'ok' }] }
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
