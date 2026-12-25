window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 01 · Foundations (part 1). Lessons on the board, English narration.
   Running example across the module: a food delivery app in Riyadh (orders, drivers, payments). */

/* ============ The data engineering lifecycle ============ */
DE_LESSONS.push({
  id: 'de-lifecycle', module: 'foundations', order: 1, icon: 'layers', view: 'board',
  title: { en: 'What a data engineer does' },
  level: 'Beginner', minutes: 2, tags: ['lifecycle', 'ingestion', 'serving', 'undercurrents', 'overview'],
  steps: [
    { title: { en: 'One tap, three pieces of data' }, short: { en: 'One order' } },
    { title: { en: 'The same trip, every time' }, short: { en: 'The trip' } },
    { title: { en: 'Copy it out' }, short: { en: 'Ingestion' } },
    { title: { en: 'Keep the raw copy' }, short: { en: 'Raw copy' } },
    { title: { en: 'Clean and match' }, short: { en: 'Transform' } },
    { title: { en: 'People use it' }, short: { en: 'Serving' } },
    { title: { en: 'A quiet failure' }, short: { en: 'It breaks' } },
    { title: { en: 'Work under every step' }, short: { en: 'Undercurrents' } },
    { title: { en: 'Start from the question' }, short: { en: 'The whole line' } }
  ],
  deep: [
    { h: 'The five stages', body: `<table><tr><th>Stage</th><th>Question it answers</th><th>Typical tools</th></tr>
      <tr><td>Generation</td><td>Where is data created, and who owns it?</td><td>App databases, SaaS (Salesforce, SAP), event trackers, IoT</td></tr>
      <tr><td>Ingestion</td><td>How and how often do we move it?</td><td>Debezium (CDC), Kafka, Fivetran / Airbyte, custom API pullers</td></tr>
      <tr><td>Storage</td><td>Where does it live, in what format, at what cost?</td><td>S3 / ADLS / GCS, Iceberg / Delta, Snowflake, BigQuery</td></tr>
      <tr><td>Transformation</td><td>How do we make it correct and useful?</td><td>dbt, Spark, SQL, Flink</td></tr>
      <tr><td>Serving</td><td>Who uses it, and how?</td><td>BI (Power BI, Tableau), ML feature stores, reverse ETL, APIs</td></tr></table>` },
    { h: 'The undercurrents', body: `<ul><li><b>Security:</b> least privilege, encryption, masking PII.</li><li><b>Data management:</b> catalog, lineage, ownership, retention.</li><li><b>DataOps:</b> version control, CI, tests, monitoring, incident response.</li><li><b>Orchestration:</b> scheduling and dependencies (Airflow, Dagster).</li><li><b>Architecture:</b> choosing patterns that fit cost, latency and scale.</li><li><b>Software engineering:</b> clean, tested, reviewed code.</li></ul>
      <p class="callout">This framing comes from <i>Fundamentals of Data Engineering</i> (Reis &amp; Housley). It's a common way to structure answers in interviews.</p>` },
    { h: 'When to use which ingestion method', body: `<table><tr><th>Business need</th><th>Freshness</th><th>Method</th><th>Real tools</th></tr>
      <tr><td>Daily finance report, monthly board pack</td><td>Hours to a day</td><td>Scheduled batch pull or export</td><td>Airflow + SQL extract, Fivetran / Airbyte</td></tr>
      <tr><td>Ops dashboard of today's orders, keeping the warehouse in sync with the app</td><td>Seconds to minutes</td><td>CDC from the database log</td><td>Debezium, Fivetran CDC, AWS DMS</td></tr>
      <tr><td>Live driver map, fraud checks</td><td>Seconds or less</td><td>Event stream</td><td>Kafka, Kinesis, Pub/Sub</td></tr>
      <tr><td>A SaaS or partner system you can't reach directly</td><td>Whatever the API allows</td><td>API pull with a watermark</td><td>Custom puller, Airbyte connector</td></tr></table>
      <p>Pick the slowest method the business can live with: faster pipelines cost more to run and break in more ways.</p>` },
    { h: 'Two decisions interviewers probe', body: `<table><tr><th>Decision</th><th>What to say</th><th>Example</th></tr>
      <tr><td>Reversible vs irreversible</td><td>Move fast on choices you can undo cheaply (two-way doors); slow down on the ones you can't (one-way doors). Reis and Housley frame architecture around this.</td><td>Swapping a BI tool is reversible. Picking the storage format and catalog for petabytes, or a vendor contract, is close to irreversible.</td></tr>
      <tr><td>Build vs buy</td><td>Compare total cost of ownership, not the licence price: engineer time to build, run, upgrade and be on call, plus the cost of lock-in.</td><td>A managed connector for Salesforce usually beats custom code. A niche partner API with no connector is a build.</td></tr></table>
      <p class="callout">The six undercurrents, each with its interview question, are in the Interview tab.</p>` }
  ],
  quiz: [
    { q: 'The payments team renamed a column and your dashboard shows yesterday\'s numbers. Which undercurrent should have caught it?', a: ['Storage', 'DataOps: tests, monitoring and alerts', 'Serving', 'Generation'], c: 1, why: 'Schema and freshness checks with alerting catch silent failures before consumers do.' },
    { q: 'Where should you start when designing a new pipeline?', a: ['The fastest tool', 'The source schema', 'The business question and its consumer', 'The storage format'], c: 2, why: 'Work backwards from what the consumer needs: freshness, grain and definitions.' },
    { q: 'Why keep raw data unchanged?', a: ['It is smaller', 'You can replay and fix any later bug', 'Dashboards read it', 'It is required by Kafka'], c: 1, why: 'Immutable raw data lets you rebuild everything downstream after fixing logic.' },
    { q: 'How many undercurrents does the Reis and Housley lifecycle name?', a: ['Two', 'Four', 'Six', 'Ten'], c: 2, why: 'Security, data management, DataOps, data architecture, orchestration and software engineering.' },
    { q: 'Which choice deserves the most up-front care?', a: ['The dashboard colour scheme', 'Which BI tool to trial', 'The storage format and catalog for petabytes of data', 'The name of a staging table'], c: 2, why: 'It is close to irreversible: changing it later means migrating everything. Reversible choices can be made fast.' }
  ],
  rules: ['<b>Think in the full lifecycle:</b> generation, ingestion, storage, transformation, serving, with six undercurrents underneath.','<b>Start from the consumer\'s question</b> and work backwards.', '<b>You don\'t own the sources:</b> expect them to change; detect it.', '<b>Keep raw data immutable.</b>', '<b>Move fast on reversible choices;</b> slow down on one-way doors like storage formats.'],
  interview: 'I think in the data engineering lifecycle: generation, ingestion, storage, transformation and serving, with six undercurrents underneath: security, data management, DataOps, architecture, orchestration and software engineering. I start from the consumer\'s question, keep raw data immutable, and add checks so source changes are caught before they reach a dashboard.'
});

/* ============ OLTP vs OLAP ============ */
DE_LESSONS.push({
  id: 'oltp-olap', module: 'foundations', order: 2, icon: 'db', view: 'board',
  title: { en: 'App database vs analytics database (OLTP vs OLAP)' },
  level: 'Beginner', minutes: 2, tags: ['transactions', 'warehouse', 'analytics', 'postgres', 'snowflake', 'bigquery', 'clickhouse'],
  steps: [
    { title: { en: 'Checkout gets slow' }, short: { en: 'The problem' } },
    { title: { en: 'One checkout, small and fast' }, short: { en: 'A checkout' } },
    { title: { en: 'OLTP: many tiny writes' }, short: { en: 'OLTP' } },
    { title: { en: 'The report reads a lot' }, short: { en: 'A report' } },
    { title: { en: 'OLAP: one huge read' }, short: { en: 'OLAP' } },
    { title: { en: 'One database, one line' }, short: { en: 'The clash' } },
    { title: { en: 'A place of its own' }, short: { en: 'The fix' } },
    { title: { en: 'Only two columns' }, short: { en: 'Fast report' } },
    { title: { en: 'Why not only the warehouse?' }, short: { en: 'Flip side' } },
    { title: { en: 'What does the work look like?' }, short: { en: 'Which one' } },
    { title: { en: 'Connect them with a pipeline' }, short: { en: 'Both' } }
  ],
  deep: [
    { h: 'Side by side', body: `<table><tr><th></th><th>OLTP</th><th>OLAP</th></tr>
      <tr><td>Purpose</td><td>Run the business (checkout, bookings, transfers)</td><td>Understand it (reports, finance, ML)</td></tr>
      <tr><td>Query shape</td><td>Point reads/writes on 1–10 rows by key</td><td>Scans and aggregations over millions–billions of rows</td></tr>
      <tr><td>Storage</td><td>Row store + B-tree indexes</td><td>Column store, compressed, massively parallel</td></tr>
      <tr><td>Schema</td><td>Normalized (3NF)</td><td>Denormalized (star schema, wide tables)</td></tr>
      <tr><td>Examples</td><td>Postgres, MySQL, SQL Server, Oracle</td><td>Snowflake, BigQuery, Redshift, ClickHouse, Databricks SQL</td></tr></table>` },
    { h: 'Common follow-ups', body: `<ul><li><b>"Why not a read replica?"</b> It protects the primary, but it's still a row store and normalized; long scans lag replication. Fine for small reporting only.</li>
      <li><b>"What is HTAP?"</b> One system doing both (TiDB, SingleStore, AlloyDB). Useful, but most companies still separate at scale.</li>
      <li><b>"How fresh is the warehouse?"</b> Batch: minutes to hours. Seconds need CDC into streaming.</li>
      <li><b>"Why not run the app on the warehouse?"</b> Warehouses commit in large batches: a single-row insert costs hundreds of milliseconds, and concurrent small writes are throttled or queued. They also don't enforce primary or foreign keys the way an OLTP database does.</li></ul>` },
    { h: 'When to use which', body: `<table><tr><th>Business job</th><th>Pick</th><th>Why</th></tr>
      <tr><td>Checkout, bookings, bank transfers, user profiles</td><td>OLTP (Postgres, MySQL)</td><td>Millisecond writes on single rows, ACID, constraints</td></tr>
      <tr><td>Finance reports, BI dashboards, ad-hoc analysis, ML training sets</td><td>OLAP warehouse (Snowflake, BigQuery, Redshift)</td><td>Scans and aggregates billions of rows without touching production</td></tr>
      <tr><td>A user-facing analytics page with sub-second queries at high concurrency</td><td>Real-time OLAP (ClickHouse, Pinot, Druid)</td><td>Column store tuned for many fast small aggregations</td></tr>
      <tr><td>Driver GPS, sensor readings, metrics</td><td>Time-series (TimescaleDB, ClickHouse)</td><td>Append-only, queried by time range</td></tr>
      <tr><td>A small startup with one database and light reporting</td><td>A Postgres read replica</td><td>Good enough until reports slow down or get big; then add a warehouse</td></tr></table>` },
    { h: 'HTAP in practice, and its limits', body: `<p>HTAP keeps a row layout and a column layout of the same data inside one engine. <b>SQL Server</b> is the concrete example: a table can keep its B-tree rowstore for the app and add a columnstore index for analytics on the same live rows. <b>TiDB</b> replicates rows into its columnar TiFlash engine; <b>SingleStore</b> mixes both table types.</p>
      <ul><li><b>Good for:</b> analytics on live operational data from that one system, with seconds of freshness and no pipeline.</li><li><b>Not a warehouse replacement:</b> it doesn't integrate twenty other sources, keep years of modeled history, or give analysts their own compute. Most companies still copy data out at scale.</li></ul>` },
    { h: 'What makes a time-series engine different', body: `<table><tr><th>Technique</th><th>What it does</th><th>Example</th></tr>
      <tr><td>Time partitioning (chunks)</td><td>Rows are stored in chunks by time range, so "last 10 minutes" opens one chunk</td><td>TimescaleDB hypertables, ClickHouse partitions by day</td></tr>
      <tr><td>Retention by dropping chunks</td><td>Deleting last year's data drops whole chunks instead of deleting billions of rows one by one</td><td>A 90-day retention policy on GPS pings</td></tr>
      <tr><td>Downsampling</td><td>Keep raw points briefly and per-minute averages for longer</td><td>TimescaleDB continuous aggregates, ClickHouse materialized views</td></tr>
      <tr><td>Time-series compression</td><td>Store the difference between consecutive timestamps (delta-of-delta) and XOR consecutive values</td><td>Facebook's Gorilla paper (VLDB 2015); used by Prometheus and InfluxDB</td></tr></table>` }
  ],
  quiz: [
    { q: 'A ride-hailing app saves every booking and needs each write under 10 ms. Which workload?', a: ['OLAP', 'OLTP', 'Batch ETL', 'Time-series only'], c: 1, why: 'Many small, latency-sensitive writes to single rows is OLTP.' },
    { q: 'Why does a column store answer "SUM(amount) by month" faster?', a: ['More indexes', 'It reads only needed columns and compresses them', 'It is always in memory', 'It skips GROUP BY'], c: 1, why: 'Reading 2 columns instead of all, compressed and in parallel.' },
    { q: 'Where should data be normalized?', a: ['In the warehouse', 'In dashboards', 'In the OLTP database where writes happen', 'Nowhere'], c: 2, why: 'Normalize where you write, denormalize where you read.' },
    { q: 'A team wants analytics on live orders with seconds of freshness and no pipeline, from one database. What fits?', a: ['A nightly batch to the warehouse', 'An HTAP engine, such as SQL Server with a columnstore index', 'A read replica with no indexes', 'CSV exports'], c: 1, why: 'HTAP keeps a column layout of the same live rows; it still doesn\'t replace a multi-source warehouse.' },
    { q: 'Why does a time-series engine make "delete data older than 90 days" cheap?', a: ['It never deletes', 'It drops whole time chunks instead of deleting rows one by one', 'It compresses old rows to zero bytes', 'It moves them to Kafka'], c: 1, why: 'Data is stored in chunks by time, so retention is a metadata drop.' }
  ],
  rules: ['<b>Know your workload first.</b> Many small writes → OLTP; few huge reads → OLAP; append-only by time → time-series.', '<b>Row store for transactions, column store for analytics.</b>', '<b>Normalize where you write, denormalize where you read.</b>', '<b>Never run heavy analytics on production:</b> use a replica, CDC into a warehouse, or HTAP.'],
  interview: 'OLTP handles many small, fast, correct writes on a normalized row store; OLAP handles few huge reads on a denormalized, compressed column store. I keep them separate so analytics never slows the product, and load the warehouse incrementally or with CDC.'
});

/* ============ Row vs columnar storage ============ */
DE_LESSONS.push({
  id: 'row-vs-column', module: 'foundations', order: 3, icon: 'table', view: 'board',
  title: { en: 'Saving by row vs by column' },
  level: 'Beginner', minutes: 3, tags: ['parquet', 'compression', 'encoding', 'columnar'],
  steps: [
    { title: { en: 'Two million orders' }, short: { en: 'The problem' } },
    { title: { en: 'One order, one row' }, short: { en: 'One row' } },
    { title: { en: 'Row store: order after order' }, short: { en: 'Row store' } },
    { title: { en: 'One question reads everything' }, short: { en: 'Reads all' } },
    { title: { en: 'Column store: column by column' }, short: { en: 'Column store' } },
    { title: { en: 'How much did Riyadh sell?' }, short: { en: 'Reads two' } },
    { title: { en: 'About a hundred times less' }, short: { en: 'Skips the rest' } },
    { title: { en: 'Columns for everything?' }, short: { en: 'Flip side' } },
    { title: { en: 'OLTP: one order at a time' }, short: { en: 'OLTP' } },
    { title: { en: 'OLAP: one big question' }, short: { en: 'OLAP' } },
    { title: { en: 'A pipeline in between' }, short: { en: 'Pipeline' } },
    { title: { en: 'You build the middle' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'File formats', body: `<table><tr><th>Format</th><th>Layout</th><th>Use it for</th></tr><tr><td>CSV / JSON</td><td>Row, text</td><td>Exchanging small files; untyped and slow to scan.</td></tr><tr><td>Avro</td><td>Row, binary + schema</td><td>Kafka messages, row-by-row writes, schema evolution.</td></tr><tr><td>Parquet</td><td>Columnar, binary</td><td>The default for lakes and analytics.</td></tr><tr><td>ORC</td><td>Columnar, binary</td><td>Similar to Parquet; older Hive setups.</td></tr></table>` },
    { h: 'Inside a Parquet file', body: `<pre><code>file.parquet
 ├─ row group 1 (~128 MB)
 │   ├─ column chunk: id      (min=1  max=500k)
 │   ├─ column chunk: city    (dictionary encoded)
 │   └─ column chunk: amount  (min=3  max=9,800)
 ├─ row group 2 …
 └─ footer: schema + statistics</code></pre><p>Readers check the footer first, then skip row groups and columns they don't need. Skipping only works when values are clustered: if orders above $300 are spread across every row group, every group's max is above $300 and nothing is skipped. That's why we sort (or cluster) by the column we filter on most before writing.</p>
      <p>The footer is written after the data so a writer can stream the file in one pass, which is also why you can't append to a closed Parquet file. After min/max, readers can skip further with the optional page index (per-page min/max) and bloom filters (good for "is this id here?" on high-cardinality columns).</p>` },
    { h: 'Encodings and codecs', body: `<table><tr><th>Encoding</th><th>Best for</th></tr>
      <tr><td>PLAIN</td><td>The fallback: values one after another</td></tr>
      <tr><td>RLE_DICTIONARY</td><td>Repeated values like city (PLAIN_DICTIONARY is the deprecated name). Writers fall back to plain when the dictionary grows too big.</td></tr>
      <tr><td>RLE / bit-packing hybrid</td><td>Runs of equal values; also used for definition and repetition levels</td></tr>
      <tr><td>DELTA_BINARY_PACKED</td><td>Sorted or slowly increasing integers such as ids and timestamps</td></tr>
      <tr><td>DELTA_BYTE_ARRAY</td><td>Strings sharing prefixes</td></tr>
      <tr><td>BYTE_STREAM_SPLIT</td><td>Floating-point data before compression</td></tr></table>
      <p><b>Codecs</b> compress each page after encoding: Snappy and LZ4 are fast, ZSTD balances speed and size, GZIP is dense and slow. Splittability depends on the container, not the codec: a gzipped CSV must be read from the start by one worker, while gzip inside Parquet is fine because every page is compressed on its own.</p>` },
    { h: 'Schema evolution: Avro vs Protobuf', body: `<table><tr><th></th><th>Avro</th><th>Protobuf</th></tr>
      <tr><td>Fields matched by</td><td>Name (reader schema vs writer schema)</td><td>Field tag number</td></tr>
      <tr><td>Add a field safely</td><td>Give it a default; a reader field missing from old data takes the default, or the read fails</td><td>Use a new tag number; old readers ignore unknown tags</td></tr>
      <tr><td>Never do</td><td>Rename without an alias, or add a field with no default</td><td>Reuse or change a tag number</td></tr></table>
      <p>A Schema Registry enforces a compatibility mode per topic: <b>BACKWARD</b> (new readers can read old data), <b>FORWARD</b> (old readers can read new data) or <b>FULL</b> (both). Avro container files are splittable thanks to sync markers between blocks.</p>` },
    { h: 'When to use which', body: `<table><tr><th>Business job</th><th>Access pattern</th><th>Pick</th><th>Real systems</th></tr>
<tr><td>Checkout, payments, logins, the driver app</td><td>Read or write one record by key; many small transactions per second</td><td>Row store</td><td>Postgres, MySQL, SQL Server, Oracle</td></tr>
<tr><td>Finance dashboards, BI reports, ML training data</td><td>Scan millions of rows, use a few columns, aggregate</td><td>Column store</td><td>BigQuery, Snowflake, Redshift, ClickHouse, Parquet in Iceberg or Delta</td></tr>
<tr><td>Events into Kafka, change logs</td><td>Append one whole record at a time, read whole records</td><td>Row format</td><td>Avro or Protobuf messages</td></tr>
<tr><td>Live fraud checks that also need aggregates</td><td>Fresh single rows and fast scans on the same data</td><td>Both: a row store plus a columnar copy (CDC), or an HTAP database</td><td>Postgres + warehouse via CDC; TiDB with TiFlash; SingleStore</td></tr></table>
<p><b>The usual company setup:</b> the app writes to a row store; a pipeline (batch or CDC) copies changes into a columnar warehouse or lake; analysts never query the production database.</p>` },
    { h: 'Interview answer', body: `<p>"A row store keeps each record together, so reading or writing one order by key touches one page, which is what OLTP apps need. A column store keeps each column together, so analytics read only the columns they use, compress them well, and skip blocks using min/max statistics. The cost is single-row writes, so we keep the app on a row store like Postgres and copy data into a columnar warehouse or Parquet lake for analysis."</p>` }
  ],
  quiz: [
    { q: 'Checkout writes 500 orders a second and looks orders up by id. Which layout?', a: ['Column store', 'Row store', 'CSV files in a lake', 'It makes no difference'], c: 1, why: 'Single-record reads and writes by key touch one page in a row store, but every column file in a column store.' },
    { q: 'A finance dashboard sums 3 columns over 2 billion orders every hour. Which layout?', a: ['Row store', 'Column store', 'JSON files', 'A Kafka topic'], c: 1, why: 'It scans many rows but few columns: a column store reads only those 3 columns and skips row groups.' },
    { q: 'Row groups have min/max stats, but a filter on amount > 1000 still reads every group. Most likely why?', a: ['Stats are disabled by default', 'The data isn\'t sorted or clustered by amount, so every group contains a big order', 'Parquet ignores numeric filters', 'The file is too small'], c: 1, why: 'Skipping needs clustered values; sort or cluster by the filter column before writing.' },
    { q: 'A table has 60 columns; a query uses 3. Roughly how much does a column store read vs a row store?', a: ['The same', 'About 5%', 'About 50%', 'More'], c: 1, why: '3/60 ≈ 5%, and compression shrinks it further.' },
    { q: 'Why is run-length encoding better on sorted data?', a: ['Sorting removes nulls', 'Equal values sit together, forming long runs', 'Sorted data is smaller in RAM', 'It isn\'t'], c: 1, why: 'RLE stores value × count; sorting groups equal values.' },
    { q: 'Best format for a lake table analysts query?', a: ['CSV', 'JSON', 'Parquet', 'XML'], c: 2, why: 'Columnar, compressed, typed, with statistics.' },
    { q: 'Why can\'t you append rows to a finished Parquet file?', a: ['Parquet is read-only by licence', 'The footer with the metadata is written last, so the file is closed', 'Columns are encrypted', 'Row groups must be equal size'], c: 1, why: 'Table formats like Iceberg and Delta add new files and track them instead.' },
    { q: 'Which Avro change stays backward compatible?', a: ['Renaming a field with no alias', 'Adding a field with a default value', 'Changing a field from string to int', 'Adding a field with no default'], c: 1, why: 'Readers on the new schema fill the default for old records.' }
  ],
  rules: ['<b>Ask who reads the table:</b> lookups by key → row store; scans over few columns → column store.', '<b>Keep the app on a row store</b> (Postgres) and copy changes to a columnar warehouse or lake; don\'t run analytics on production.', '<b>Store lake data as Parquet</b> (inside Iceberg or Delta).', '<b>Name your columns;</b> avoid SELECT * on big tables.', '<b>Sort or cluster by the column you filter on most</b>, so min/max skipping works.'],
  interview: 'Row stores keep each record together, so one-record reads and writes by key are cheap: that is OLTP, the app. Column stores read only the needed columns, compress similar values, and skip row groups using min/max statistics: that is analytics. Single-row updates are expensive in a column store, so companies keep the app on Postgres and copy data into a columnar warehouse.'
});

/* ============ Normalization ============ */
DE_LESSONS.push({
  id: 'normalization', module: 'foundations', order: 5, icon: 'key', view: 'board',
  title: { en: 'Save each fact once (normalization)' },
  level: 'Beginner', minutes: 2, tags: ['1nf', '2nf', '3nf', 'bcnf', 'functional dependency', 'anomaly', 'keys', 'denormalization'],
  steps: [
    { title: { en: 'One table of food orders' }, short: { en: 'One table' } },
    { title: { en: 'Change it in three places' }, short: { en: 'The problem' } },
    { title: { en: 'Keep it in one place' }, short: { en: 'One place' } },
    { title: { en: 'Change it once' }, short: { en: 'One change' } },
    { title: { en: 'Each fact in one place' }, short: { en: 'The idea' } },
    { title: { en: 'First: one value in each box' }, short: { en: '1NF' } },
    { title: { en: 'Second: the price moves out' }, short: { en: '2NF' } },
    { title: { en: 'Third: the phone moved already' }, short: { en: '3NF' } },
    { title: { en: 'Every fact has one home' }, short: { en: 'Together' } }
  ],
  deep: [
    { h: 'The normal forms', body: `<table><tr><th>Form</th><th>Rule</th><th>Typical fix</th></tr><tr><td>1NF</td><td>Atomic values, no repeating groups, unique rows.</td><td>Split lists into child rows.</td></tr><tr><td>2NF</td><td>No non-key column depends on part of a composite key.</td><td>Move it to a table keyed by that part.</td></tr><tr><td>3NF</td><td>No non-key column depends on another non-key column.</td><td>Move "facts about facts" to their own table.</td></tr><tr><td>BCNF</td><td>Every determinant is a candidate key.</td><td>Move the determinant and what it decides to its own table: dispatchers(dispatcher, zone).</td></tr></table><p class="callout">Memory hook: the key (1NF), the whole key (2NF), nothing but the key (3NF).</p>` },
    { h: 'Functional dependencies, the formal basis', body: `<p>A <b>functional dependency</b> X → Y means each value of X has exactly one value of Y: customer_id → phone, dispatcher → zone. A <b>candidate key</b> is a minimal set of columns that determines every other column.</p>
      <ul><li><b>2NF</b> forbids a non-key column depending on part of a composite key.</li><li><b>3NF</b> forbids a non-key column depending on another non-key column (a transitive dependency), but allows X → Y when Y is part of some candidate key.</li><li><b>BCNF</b> drops that exception: for every X → Y, X must be a superkey.</li></ul>
      <p><b>3NF but not BCNF</b> needs overlapping candidate keys. In driver_zones the keys are (driver, zone) and (driver, dispatcher); dispatcher → zone holds and zone is part of a key, so 3NF passes, but dispatcher is not a key, so BCNF fails. If Khalid moves to the East zone, every one of his rows must change. The textbook version is (student, course, instructor) where each instructor teaches one course.</p>` },
    { h: 'Keys', body: `<ul><li><b>Primary key:</b> uniquely identifies a row.</li><li><b>Foreign key:</b> points to a primary key in another table.</li><li><b>Natural key:</b> real-world id (phone, email) — can change.</li><li><b>Surrogate key:</b> generated id; stable; heavily used in warehouses.</li><li><b>Composite key:</b> several columns together, like (order_id, item_id).</li></ul>` },
    { h: 'When to normalize, and when not', body: `<table><tr><th>Where</th><th>Pick</th><th>Why</th></tr>
      <tr><td>The app's database: orders, customers, payments</td><td>3NF</td><td>Many small writes; one fact in one place means no contradictions</td></tr>
      <tr><td>Warehouse marts that analysts and BI query</td><td>Denormalized: star schema or wide tables</td><td>Few writes, huge reads; fewer joins means faster, simpler queries</td></tr>
      <tr><td>Event logs, Kafka messages, API payloads</td><td>Denormalized snapshots</td><td>An event records what was true at that moment; it should never change later</td></tr>
      <tr><td>Optional attributes that differ per product (size, spice level)</td><td>A JSON column next to normalized keys</td><td>Avoids dozens of mostly-empty columns; still query the keys relationally</td></tr></table>
      <p>Denormalized tables are rebuilt from the normalized source by a pipeline, never edited by hand, so the duplication can't drift.</p>` }
  ],
  quiz: [
    { q: 'A column stores "2× shawarma, 1× pepsi". Which normal form does it break?', a: ['1NF', '2NF', '3NF', 'None'], c: 0, why: 'A list in one cell is not atomic.' },
    { q: 'orders(order_id, customer_id, customer_phone): what breaks 3NF?', a: ['order_id', 'customer_phone depends on customer_id', 'The foreign key', 'Nothing'], c: 1, why: 'The phone is a fact about the customer (transitive dependency).' },
    { q: 'Main cost of normalization?', a: ['More disk', 'Update anomalies', 'More joins when reading', 'No indexes'], c: 2, why: 'Removing duplication means reads must join tables.' },
    { q: 'driver_zones(driver, zone, dispatcher): each dispatcher runs one zone. Which form does it break?', a: ['1NF', '2NF', '3NF', 'BCNF only'], c: 3, why: 'dispatcher → zone, and dispatcher is not a key. zone is part of a candidate key, so 3NF still passes.' },
    { q: 'Is a star schema normalized?', a: ['Yes, to 3NF', 'No: its dimensions are denormalized on purpose', 'Only the fact table is denormalized', 'It depends on the BI tool'], c: 1, why: 'Dimensions repeat attributes such as city and region to cut joins for analysts.' }
  ],
  rules: ['<b>The key, the whole key, nothing but the key.</b>', '<b>Normalize where you write</b> to prevent update/insert/delete anomalies.', '<b>Denormalize where you read</b>, rebuilt from the normalized source.', '<b>Prefer surrogate keys in the warehouse.</b>'],
  interview: 'Normalization stores each fact once so updates can\'t create contradictions: atomic values (1NF), full dependency on the key (2NF), no transitive dependencies (3NF). I normalize the OLTP source and denormalize deliberately in the warehouse.'
});

/* ============ Indexes ============ */
DE_LESSONS.push({
  id: 'indexes', module: 'foundations', order: 6, icon: 'search', view: 'board',
  title: { en: 'How a database finds a row fast (indexes)' },
  level: 'Intermediate', minutes: 2, tags: ['b-tree', 'index', 'explain', 'composite index', 'clustered index', 'covering index', 'partial index', 'seq scan', 'performance'],
  steps: [
    { title: { en: 'One order in fifty million' }, short: { en: 'The problem' } },
    { title: { en: 'Check every row' }, short: { en: 'Full scan' } },
    { title: { en: 'A sorted list' }, short: { en: 'The index' } },
    { title: { en: 'Signs on top' }, short: { en: 'B-tree' } },
    { title: { en: 'Find order 882' }, short: { en: 'Four steps' } },
    { title: { en: 'Customer first, then time' }, short: { en: 'Two columns' } },
    { title: { en: 'Time alone does not help' }, short: { en: 'Order matters' } },
    { title: { en: 'Why not index every column?' }, short: { en: 'The cost' } },
    { title: { en: 'When to add one' }, short: { en: 'When to use' } },
    { title: { en: 'Ask for the plan' }, short: { en: 'Check it' } }
  ],
  deep: [
    { h: 'Clustered vs heap, engine by engine', body: `<table><tr><th>Engine</th><th>Table stored as</th><th>Secondary index stores</th><th>What it means for you</th></tr>
      <tr><td>SQL Server</td><td>A clustered index (optional) or a heap</td><td>The clustered key, or a RID on a heap</td><td>One clustered index per table; a PRIMARY KEY becomes clustered by default. Changing a clustering key rewrites every nonclustered index entry.</td></tr>
      <tr><td>MySQL InnoDB</td><td>Always clustered on the primary key (else the first NOT NULL UNIQUE index, else a hidden 6-byte row id)</td><td>The primary key value</td><td>A secondary lookup walks two trees. Keep primary keys short and sequential: random UUIDv4 keys split pages and bloat every secondary index (UUIDv7 or auto-increment avoid it).</td></tr>
      <tr><td>PostgreSQL</td><td>Always a heap</td><td>A TID (page, slot)</td><td><code>CLUSTER</code> reorders the table once and is not maintained afterwards.</td></tr>
      <tr><td>Oracle</td><td>A heap by default; an index-organized table (IOT) is the clustered equivalent</td><td>A ROWID</td><td>Offers persistent bitmap indexes for warehouse-style filters.</td></tr></table>` },
    { h: 'Index types compared', body: `<table><tr><th>Type</th><th>Good for</th><th>Not for</th></tr>
      <tr><td>B-tree</td><td>Equality, ranges, sorting, prefix LIKE 'abc%'. The default everywhere.</td><td>Leading wildcards, functions on the column</td></tr>
      <tr><td>Hash</td><td>Equality only</td><td>Ranges and sorting</td></tr>
      <tr><td>Bitmap (Oracle, persistent)</td><td>Low-cardinality columns combined with AND/OR in a warehouse</td><td>OLTP tables with concurrent writes. Postgres has no bitmap index type; it builds bitmaps at query time (Bitmap Heap Scan).</td></tr>
      <tr><td>GIN (Postgres)</td><td>jsonb, arrays, full-text search</td><td>Index-only scans (GIN never supports them)</td></tr>
      <tr><td>GiST / SP-GiST (Postgres)</td><td>Geometry, ranges, nearest-neighbour</td><td>Plain equality on scalars</td></tr>
      <tr><td>BRIN (Postgres)</td><td>Huge append-only tables whose order matches the column (time); a tiny index</td><td>Columns with no natural order on disk</td></tr></table>` },
    { h: 'Composite indexes and skip scan', body: `<p>An index on (a, b, c) serves filters on a; a and b; a, b and c. Put equality columns first and the range or sort column last. A filter on b alone normally can't seek. A <b>skip scan</b> (Oracle, MySQL 8.0.13+, PostgreSQL 18+) jumps through each distinct value of a, so it helps only when a has few distinct values.</p>` },
    { h: 'Why the planner ignores an index', body: `<ul><li>A function or cast on the column: <code>WHERE YEAR(d) = 2026</code>. Rewrite as a range, or add an expression index.</li><li>A leading wildcard: <code>LIKE '%55'</code> (Postgres trigram GIN indexes can help here).</li><li>Low selectivity: the filter matches a large share of rows, so a scan is cheaper.</li><li>Stale statistics: the planner misjudges row counts; run ANALYZE.</li><li>The composite index's first column is missing from the filter.</li><li>A small table: one or two pages are cheaper to read whole.</li></ul>` },
    { h: 'Write cost in detail', body: `<ul><li>Every INSERT and DELETE touches every index; an UPDATE touches the indexes on changed columns.</li><li>Postgres HOT updates skip index writes only when no indexed column changes and the page has free space.</li><li>For a large bulk load, drop secondary indexes, load, then rebuild them.</li></ul>` },
    { h: 'B-tree vs LSM-tree', body: `<table><tr><th></th><th>B-tree</th><th>LSM-tree</th></tr><tr><td>Write path</td><td>Update the page in place (plus WAL)</td><td>Append to a WAL and an in-memory memtable; flush sorted SSTable files; merge them later (compaction)</td></tr><tr><td>Read path</td><td>One walk down the tree</td><td>Check the memtable, then several levels of files; bloom filters skip most</td></tr><tr><td>Strength</td><td>Fast, predictable reads</td><td>Very high write throughput</td></tr><tr><td>Systems</td><td>Postgres, MySQL, SQL Server, Oracle</td><td>Cassandra, RocksDB, ScyllaDB, HBase</td></tr></table>` },
    { h: 'Reading a plan', body: `<pre><code>EXPLAIN ANALYZE
SELECT created_at, status, amount FROM orders WHERE customer_id = 17
ORDER BY created_at DESC LIMIT 10;

Limit (actual time=0.04..0.06 rows=10)
  -> Index Only Scan using orders_cust_created_incl on orders (rows=10)
       Index Cond: (customer_id = 17)
       Heap Fetches: 0</code></pre><p>Look for <code>Seq Scan</code> on big tables, estimated vs actual rows far apart, high Heap Fetches on an index-only scan, and sorts spilling to disk.</p>` },
    { h: 'In the warehouse', body: `<p>Column stores like Snowflake and BigQuery mostly don't use B-tree indexes. They skip data with partitioning, clustering and min/max pruning per micro-partition or file. ClickHouse uses a sparse primary index on its ORDER BY key. To "index" a data lake: partition, cluster or Z-order, and rely on Parquet statistics and bloom filters.</p>` },
    { h: 'When to add an index, and when not', body: `<table><tr><th>Situation</th><th>Decision</th></tr>
      <tr><td>Support looks up an order by id; the app shows a customer's last orders</td><td>Index it: frequent, selective lookups on an OLTP table</td></tr>
      <tr><td>A screen reads the same few columns thousands of times a minute</td><td>A covering index with INCLUDE, so the table is never read</td></tr>
      <tr><td>A foreign key you join or delete by (order_items.order_id)</td><td>Index it: Postgres doesn't create these automatically</td></tr>
      <tr><td>Queries always target a small slice (pending orders)</td><td>A partial index on that slice</td></tr>
      <tr><td>A filter on a column where most rows match (status = 'delivered')</td><td>Don't: a full scan is cheaper than millions of index hops</td></tr>
      <tr><td>A write-heavy table (GPS pings, logs) read only by time range</td><td>A tiny BRIN index or time partitions, not several B-trees</td></tr>
      <tr><td>A once-a-month report</td><td>Usually don't: the index costs every write, all month, for one query</td></tr>
      <tr><td>Analytics in Snowflake, BigQuery or Parquet</td><td>No B-trees: partition and cluster by the filter column instead</td></tr></table>` }
  ],
  quiz: [
    { q: 'Index on (customer_id, created_at). Which query can use it best?', a: ['WHERE created_at > today', 'WHERE customer_id = 17 ORDER BY created_at DESC', 'WHERE amount > 100', 'WHERE LOWER(name) = \'sara\''], c: 1, why: 'Leftmost column first, then the sort column: exactly the index order.' },
    { q: 'Why can too many indexes hurt?', a: ['They slow reads', 'Every insert must also update each index', 'They break transactions', 'They disable EXPLAIN'], c: 1, why: 'Write amplification and disk usage grow with each index.' },
    { q: 'WHERE phone LIKE \'%55\' on a B-tree indexed phone column usually…', a: ['Uses the index', 'Does a full scan', 'Fails', 'Uses a hash index'], c: 1, why: 'A leading wildcard can\'t use the B-tree\'s sort order.' },
    { q: 'Why can a table have only one clustered index?', a: ['A licensing limit', 'The rows can be physically sorted only one way', 'Clustered indexes are too big', 'It can have many'], c: 1, why: 'A clustered index is the table itself, stored in key order.' },
    { q: 'In MySQL InnoDB, what does a secondary index leaf store?', a: ['The whole row', 'The primary key value', 'A disk address', 'Nothing'], c: 1, why: 'So a secondary lookup walks the secondary tree, then the primary key tree. Keep primary keys short.' },
    { q: 'A query reads customer_id, created_at, status. What makes it an index-only scan?', a: ['A hash index on status', 'An index on (customer_id, created_at) INCLUDE (status)', 'ANALYZE', 'A bigger server'], c: 1, why: 'Every column the query needs is in the index leaf, so the table is never read.' },
    { q: 'WHERE LOWER(email) = \'x\' ignores the index on email. Fix?', a: ['A hash index', 'An expression index on LOWER(email)', 'Drop the index', 'A partial index on email'], c: 1, why: 'Index the exact expression the query filters on.' }
  ],
  rules: ['<b>Index what you filter and join on most.</b>', '<b>Composite index: equality columns first, then range or sort.</b>', '<b>Cover hot queries:</b> INCLUDE the columns they read.', '<b>InnoDB: keep the primary key short and sequential;</b> every secondary index stores it.', '<b>Don\'t wrap indexed columns in functions;</b> index the expression instead.', '<b>Every index costs writes and disk:</b> keep them few.', '<b>Check with EXPLAIN ANALYZE, before and after.</b>'],
  interview: 'A B-tree index keeps keys sorted, so a lookup takes a handful of page reads instead of a full scan. In InnoDB and SQL Server the table itself is the clustered primary key tree and secondary indexes point back through the key, while Postgres keeps a heap and every index stores a row pointer; covering indexes with INCLUDE skip the table entirely. I index frequent filters with equality columns first, avoid functions and leading wildcards or index the expression, keep indexes few because each one costs writes, and prove every change with EXPLAIN ANALYZE.'
});
