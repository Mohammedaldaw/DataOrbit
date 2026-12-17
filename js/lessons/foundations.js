window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 01 · Foundations (part 1). Isometric lessons, English narration.
   Running example across the module: a food delivery app in Riyadh (orders, drivers, payments). */

/* ============ 1. The data engineering lifecycle ============ */
DE_LESSONS.push({
  id: 'de-lifecycle', module: 'foundations', order: 1, icon: 'layers', view: 'iso',
  title: { en: 'The data engineering lifecycle' },
  level: 'Beginner', minutes: 6, tags: ['lifecycle', 'ingestion', 'serving', 'undercurrents', 'overview'],
  metrics: [
    { id: 'orders', label: { en: 'Orders today' }, v: '128,400' },
    { id: 'fresh', label: { en: 'Data freshness' }, v: '—' },
    { id: 'trust', label: { en: 'Dashboard' }, v: '—' }
  ],
  nodes: [
    { id: 'db', gx: 0, gy: 0, label: 'Orders DB', sub: 'Postgres', icon: 'db', tone: 'src', info: { en: 'The app writes every order here. Owned by the app team, not you.' } },
    { id: 'gps', gx: 0, gy: 1, label: 'Driver GPS', sub: 'every 4 s', icon: 'stream', tone: 'src', info: { en: 'Each driver phone sends its location every few seconds.' } },
    { id: 'pay', gx: 0, gy: 2, label: 'Payments API', sub: 'gateway', icon: 'api', tone: 'src', info: { en: 'A third-party payment provider. You read it through its API.' } },
    { id: 'ing', gx: 2, gy: 1, label: 'Ingestion', sub: 'CDC · Kafka · API', icon: 'queue', tone: 'stream', hidden: true, info: { en: 'Moves data out of the sources: change data capture, event streams and scheduled API pulls.' } },
    { id: 'store', gx: 3.5, gy: 1, label: 'Storage', sub: 'lake + warehouse', icon: 'bucket', tone: 'store', size: 1.2, hidden: true, info: { en: 'Raw copies land in cheap object storage; modeled tables live in the warehouse.' } },
    { id: 'tr', gx: 5, gy: 1, label: 'Transformation', sub: 'dbt · Spark', icon: 'gear', tone: 'proc', hidden: true, info: { en: 'Cleans, deduplicates, joins and applies business rules.' } },
    { id: 'dash', gx: 6.6, gy: 0, label: 'Dashboards', sub: 'orders by city', icon: 'chart', tone: 'serve', hidden: true },
    { id: 'ml', gx: 6.6, gy: 1, label: 'ETA model', sub: 'ML features', icon: 'bot', tone: 'serve', hidden: true },
    { id: 'rev', gx: 6.6, gy: 2, label: 'CRM', sub: 'reverse ETL', icon: 'users', tone: 'serve', hidden: true },
    { id: 'ops', gx: 3.5, gy: 2.8, label: 'Undercurrents', sub: 'six: security · data mgmt · DataOps · orchestration · architecture · software eng', icon: 'shield', tone: 'proc', hidden: true, info: { en: 'Six undercurrents run under every stage, not after it.' } }
  ],
  edges: [
    { id: 'e1', from: 'db', to: 'ing', tone: 'write', hidden: true },
    { id: 'e2', from: 'gps', to: 'ing', tone: 'write', hidden: true },
    { id: 'e3', from: 'pay', to: 'ing', tone: 'write', hidden: true },
    { id: 'e4', from: 'ing', to: 'store', tone: 'write', hidden: true },
    { id: 'e5', from: 'store', to: 'tr', tone: 'write', hidden: true },
    { id: 'e6', from: 'tr', to: 'dash', tone: 'read', hidden: true },
    { id: 'e7', from: 'tr', to: 'ml', tone: 'read', hidden: true },
    { id: 'e8', from: 'tr', to: 'rev', tone: 'read', hidden: true }
  ],
  tables: [
    { id: 'tRaw', dock: 'tr', title: 'raw order event', sub: 'as it arrives', cols: ['field', 'value'], rows: [['order_id', '88231'], ['status', 'delivered'], ['amount', '"74.50"'], ['city', 'riyadh '], ['ts', '2026-11-22T19:04:11Z']], hidden: true },
    { id: 'tGold', dock: 'br', title: 'gold.daily_orders', sub: 'what the business sees', cols: ['day', 'city', 'orders', 'revenue SAR'], rows: [], hidden: true }
  ],
  steps: [
    { title: { en: 'A food delivery app' }, short: { en: 'The app' },
      say: { en: `Let's take an example you use every week: a food delivery app in Riyadh. Every order produces data: a row in the database, a GPS ping from the driver every few seconds, and a payment. Your job as a data engineer is to turn this raw data into something the business trusts and uses.` },
      do: [{ focus: ['db', 'gps', 'pay'] }] },
    { title: { en: 'Generation: the source systems' }, short: { en: 'Generation' },
      say: { en: `Stage one is generation: the systems that create data. Remember, you don't own them. The app team owns the orders database and can rename a column tomorrow without telling you. So always get to know a source, and its owners, before you pull from it.` },
      do: [{ state: 'db', s: 'hot' }, { note: 'db', text: { en: 'You read from it. You never control it.' } }] },
    { title: { en: 'Ingestion: move it out' }, short: { en: 'Ingestion' },
      say: { en: `Next is ingestion, moving data out of the sources. We read the orders database's changes with CDC, GPS pings stream into Kafka in real time, and we pull payments from the API every hour. This is where you decide: do I need it in seconds, or is every hour enough?` },
      do: [{ state: 'db', s: '' }, { show: ['ing', 'e1', 'e2', 'e3'] }, { flow: 'e1', label: 'CDC', count: 2 }, { flow: 'e2', label: 'GPS', count: 3, gap: 300, delay: 200 }, { flow: 'e3', label: 'hourly', delay: 500 }, { metric: 'fresh', v: { en: 'seconds to 1 h' } }] },
    { title: { en: 'Storage: keep the raw truth' }, short: { en: 'Storage' },
      say: { en: `Storage. Everything lands first as a raw copy in the data lake: cheap, and it handles any size. Look at the raw event: the amount is text and the city has a trailing space. We keep it exactly like that. The golden rule: never edit raw data, because it's what you go back to when something goes wrong.` },
      do: [{ show: ['store', 'e4', 'tRaw'] }, { flow: 'e4', label: 'land raw', count: 3, gap: 350 }, { focus: ['store', 'tRaw', 'e4'] }] },
    { title: { en: 'Transformation: make it trustworthy' }, short: { en: 'Transform' },
      say: { en: `Transformation is where the magic happens. We clean, remove duplicates, join each order to its payment, and build a fact table. This is also where you write the business definition: an order counts as completed only if it was delivered and actually charged.` },
      do: [{ show: ['tr', 'e5'] }, { flow: 'e5', label: 'clean + join', count: 2 }, { state: 'tr', s: 'hot' }, { label: 'tr', text: 'Transformation', sub: 'completed = delivered AND paid' }] },
    { title: { en: 'Serving: where your value shows' }, short: { en: 'Serving' },
      say: { en: `Serving is the last stage, and it's where your value shows. The dashboard shows orders by city, the ETA model learns from real delivery times, and reverse ETL sends customers who stopped ordering to the CRM, so marketing can send them a coupon.` },
      do: [{ state: 'tr', s: '' }, { show: ['dash', 'ml', 'rev', 'e6', 'e7', 'e8', 'tGold'] }, { flow: 'e6', tone: 'read', count: 2 }, { flow: 'e7', tone: 'read', delay: 300 }, { flow: 'e8', tone: 'read', delay: 600, label: 'churn list' },
        { rows: 'tGold', set: [['11-22', 'Riyadh', '61,204', '3.9M'], ['11-22', 'Jeddah', '38,770', '2.4M'], ['11-22', 'Dammam', '14,102', '0.9M']], mark: [0, 1, 2] }, { metric: 'trust', v: { en: 'up to date' }, tone: 'ok' }] },
    { title: { en: 'A very common bad day' }, short: { en: 'It breaks' },
      say: { en: `Now a situation that happens all the time. The payments team renames a field from amount to total amount. The transformation fails, and the dashboard silently keeps showing yesterday's numbers. That's why we need quality checks and alerts that catch the problem before your manager does.` },
      do: [{ show: ['dash', 'ml', 'rev', 'e6', 'e7', 'e8'] }, { state: 'pay', s: 'warn' }, { state: 'tr', s: 'err' }, { state: 'dash', s: 'warn' }, { flow: 'e3', label: 'total_amount?', tone: 'err' }, { metric: 'trust', v: { en: 'stale!' }, tone: 'err' },
        { note: 'tr', text: { en: 'column "amount" not found' } }] },
    { title: { en: 'The undercurrents' }, short: { en: 'Undercurrents' },
      say: { en: `Under every stage run the undercurrents. Security, like masking customers' phone numbers. Orchestration, like Airflow running steps in the right order. DataOps, meaning tests, monitoring and alerts. And data management: a catalog and lineage, so anyone knows where a number came from.` },
      do: [{ state: 'pay', s: '' }, { state: 'tr', s: 'ok' }, { state: 'dash', s: 'ok' }, { metric: 'trust', v: { en: 'monitored' }, tone: 'ok' }, { show: ['ops'] }, { focus: ['ops', 'tr', 'dash'] }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Think in the full lifecycle: generation, ingestion, storage, transformation, serving. And always start from the end. What question does the business need answered? Then work backwards and build the road to it.` },
      do: [{ flow: 'e4', count: 2 }, { flow: 'e5', delay: 600 }, { flow: 'e6', tone: 'read', delay: 1200 }] }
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

/* ============ 2. OLTP vs OLAP ============ */
DE_LESSONS.push({
  id: 'oltp-olap', module: 'foundations', order: 2, icon: 'db', view: 'iso',
  title: { en: 'OLTP vs OLAP' },
  level: 'Beginner', minutes: 6, tags: ['transactions', 'warehouse', 'analytics', 'postgres', 'snowflake', 'bigquery', 'clickhouse'],
  metrics: [
    { id: 'wl', label: { en: 'Workload' }, v: '—' },
    { id: 'rows', label: { en: 'Rows per query' }, v: '—' },
    { id: 'lat', label: { en: 'Latency' }, v: '—' },
    { id: 'risk', label: { en: 'Risk to checkout' }, v: '—' }
  ],
  nodes: [
    { id: 'users', gx: 0, gy: 1, label: 'Customers', sub: '3,000 orders/min', icon: 'users', tone: 'user' },
    { id: 'api', gx: 1.6, gy: 1, label: 'Order API', sub: 'checkout', icon: 'api', tone: 'src' },
    { id: 'pg', gx: 3.2, gy: 1, label: 'Postgres', sub: 'OLTP · row store', icon: 'db', tone: 'store', size: 1.1, info: { en: 'Optimized for many small, safe reads and writes of single rows.' } },
    { id: 'etl', gx: 3.2, gy: 2.6, label: 'Incremental load', sub: 'every 15 min', icon: 'gear', tone: 'proc', hidden: true },
    { id: 'wh', gx: 4.8, gy: 2.6, label: 'Warehouse', sub: 'OLAP · columns', icon: 'layers', tone: 'serve', size: 1.15, hidden: true, info: { en: 'Optimized for scanning and aggregating huge numbers of rows.' } },
    { id: 'bi', gx: 6.4, gy: 2.6, label: 'Finance', sub: 'monthly revenue', icon: 'chart', tone: 'user', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'users', to: 'api', tone: 'write' },
    { id: 'e2', from: 'api', to: 'pg', tone: 'write' },
    { id: 'e3', from: 'pg', to: 'etl', tone: 'write', hidden: true },
    { id: 'e4', from: 'etl', to: 'wh', tone: 'write', hidden: true },
    { id: 'e5', from: 'wh', to: 'bi', tone: 'read', hidden: true },
    { id: 'eX', from: 'api', to: 'wh', tone: 'write', route: 'direct', dashed: true, hidden: true }
  ],
  tables: [
    { id: 'tO', dock: 'tr', title: 'orders', sub: '1 row = 1 order', cols: ['id', 'customer', 'status', 'SAR'], rows: [['88231', 'C-17', 'paid', '74.50'], ['88232', 'C-04', 'paid', '52.00']] },
    { id: 'tA', dock: 'br', title: 'revenue_by_month', sub: '3 years', cols: ['month', 'revenue SAR'], rows: [], empty: '…', hidden: true }
  ],
  steps: [
    { title: { en: 'Two very different jobs' }, short: { en: 'Two jobs' },
      say: { en: `Every company's databases do two very different jobs. One keeps the business running minute by minute: taking orders. The other helps the business understand itself: reports and analysis. Let's see why they end up on different systems.` },
      do: [{ focus: ['users', 'api', 'pg', 'e1', 'e2', 'tO'] }] },
    { title: { en: 'OLTP: many tiny writes' }, short: { en: 'OLTP' },
      say: { en: `OLTP means Online Transaction Processing. At dinner time, three thousand customers check out every minute. Each request touches one or two rows: insert this order, update that status. It must finish in a few milliseconds and must never be lost.` },
      do: [{ flow: 'e1', label: 'checkout', count: 3, gap: 300 }, { flow: 'e2', label: 'INSERT', count: 3, gap: 300, delay: 700 },
        { rows: 'tO', set: [['88231', 'C-17', 'paid', '74.50'], ['88232', 'C-04', 'paid', '52.00'], { c: ['88233', 'C-22', 'new', '118.00'], t: 'new' }], mark: [2] },
        { metric: 'wl', v: 'OLTP' }, { metric: 'rows', v: '1' }, { metric: 'lat', v: '3 ms', tone: 'ok' }, { metric: 'risk', v: { en: 'low' }, tone: 'ok' }] },
    { title: { en: 'Row storage and ACID' }, short: { en: 'Row store' },
      say: { en: `Postgres stores each row together on disk, so reading or writing one whole order is a single quick lookup. ACID transactions guarantee the order and its payment are saved together, or not at all. And the schema is normalized, so each fact lives in exactly one place.` },
      do: [{ focus: ['pg', 'tO'] }, { note: 'pg', text: { en: 'whole row together → fast single-order reads and writes' } },
        { rows: 'tO', set: [['88231', 'C-17', 'paid', '74.50'], { c: ['88232', 'C-04', 'delivered', '52.00'], t: 'hot' }, ['88233', 'C-22', 'new', '118.00']], mark: [1] }] },
    { title: { en: 'Then finance asks a question' }, short: { en: 'The question' },
      say: { en: `Now finance asks: what was revenue per month over the last three years? That question touches about fifty million orders, but only two columns: the date and the amount.` },
      do: [{ show: ['tA'] }, { focus: ['tA'] }, { metric: 'rows', v: { en: '50M orders · 2 columns' }, tone: 'warn' }] },
    { title: { en: 'Why not ask Postgres directly?' }, short: { en: 'Scan pain' },
      say: { en: `Running that on the production database is dangerous. A row store must read every column of every row just to use two. The scan competes with live checkouts, and at dinner time the app slows down for everyone. This is exactly why we separate the workloads.` },
      do: [{ flow: 'e2', label: 'FULL SCAN 50M', tone: 'err', reverse: true, dur: 2400 }, { state: 'pg', s: 'err' },
        { metric: 'rows', v: '50,000,000', tone: 'err' }, { metric: 'lat', v: '95 s', tone: 'err' }, { metric: 'risk', v: { en: 'checkout slows' }, tone: 'err' }] },
    { title: { en: 'Copy into a warehouse' }, short: { en: 'Load OLAP' },
      say: { en: `So we copy new rows out every fifteen minutes into a warehouse built for analytics, like Snowflake, BigQuery or ClickHouse. This is OLAP: Online Analytical Processing. The app database goes back to serving customers.` },
      do: [{ show: ['etl', 'wh', 'e3', 'e4'] }, { flow: 'e3', label: 'new rows', count: 2 }, { flow: 'e4', label: 'load', count: 2, delay: 1100 }, { metric: 'risk', v: { en: 'none' }, tone: 'ok' }, { metric: 'wl', v: 'OLTP + OLAP' }] },
    { title: { en: 'Columns answer in a second' }, short: { en: 'Fast read' },
      say: { en: `The warehouse stores data by column, compresses it and scans in parallel on many machines. It reads only date and amount, so three years of revenue comes back in about a second, without touching production.` },
      do: [{ show: ['bi', 'e5'] }, { flow: 'e5', label: 'SUM(amount)', tone: 'read', count: 2 }, { state: 'wh', s: 'ok' },
        { rows: 'tA', set: [['2026-08', '41.2M'], ['2026-09', '44.0M'], ['2026-10', '49.1M'], ['2026-11', '52.6M']], mark: [0, 1, 2, 3] },
        { metric: 'wl', v: 'OLAP' }, { metric: 'rows', v: { en: '50M · 2 cols' }, tone: 'ok' }, { metric: 'lat', v: '1.1 s', tone: 'ok' }] },
    { title: { en: 'The warehouse can\'t take orders' }, short: { en: 'Flip side' },
      say: { en: `Then why not send checkout straight to the warehouse too? Each single insert there takes about half a second, and thousands a minute would queue up. Warehouses are built to load big batches, not one order at a time.` },
      do: [{ show: ['eX'] }, { focus: ['api', 'wh', 'eX'] }, { flow: 'eX', label: 'INSERT 1 order', tone: 'err', count: 3, gap: 250 }, { state: 'wh', s: 'warn' },
        { metric: 'wl', v: { en: 'OLTP on a warehouse' }, tone: 'err' }, { metric: 'rows', v: '1' }, { metric: 'lat', v: { en: 'about 0.5 s per insert' }, tone: 'err' }, { metric: 'risk', v: { en: 'checkout queues' }, tone: 'err' }] },
    { title: { en: 'The third shape: time-series' }, short: { en: 'Time-series' },
      say: { en: `There's a third shape worth knowing: time-series. The driver GPS pings are append-only and stamped with a time, and almost every query asks about a time range, like the last ten minutes. Engines like ClickHouse or TimescaleDB partition and sort by time for that.` },
      do: [{ hide: ['eX'] }, { state: 'wh', s: 'ok' }, { focus: ['wh'] }, { label: 'wh', text: 'Warehouse', sub: 'GPS pings: partitioned by time' },
        { metric: 'wl', v: 'time-series' }, { metric: 'rows', v: { en: 'last 10 min' } }, { metric: 'lat', v: '—' }, { metric: 'risk', v: { en: 'none' }, tone: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Know your workload first. Many small writes: OLTP, a row store. Few huge reads: OLAP, a column store. Append-only by time: time-series. Normalize where you write, denormalize where you read, and never run heavy analytics on production.` },
      do: [{ state: 'pg', s: 'ok' }, { flow: 'e2', count: 2 }, { flow: 'e5', tone: 'read', delay: 500 }] }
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

/* ============ 3. Row vs columnar storage ============ */
DE_LESSONS.push({
  id: 'row-vs-column', module: 'foundations', order: 3, icon: 'table', view: 'iso',
  title: { en: 'Row vs columnar storage' },
  level: 'Beginner', minutes: 7, tags: ['parquet', 'compression', 'encoding', 'columnar'],
  metrics: [
    { id: 'bytes', label: { en: 'Bytes read' }, v: '—' },
    { id: 'size', label: { en: 'Size on disk' }, v: '—' },
    { id: 'time', label: { en: 'Query time' }, v: '—' }
  ],
  nodes: [
    { id: 'app', gx: 0, gy: 0, label: 'Checkout app', sub: 'one order at a time', icon: 'app', tone: 'src', size: 1.05 },
    { id: 'q', gx: 3, gy: 0, label: 'Finance query', sub: "SUM(amount) WHERE city='Riyadh'", icon: 'search', tone: 'user', size: 1.05 },
    { id: 'row', gx: 0, gy: 1.8, label: 'Row store', sub: 'Postgres pages', icon: 'db', tone: 'store', size: 1.1 },
    { id: 'col', gx: 3, gy: 1.8, label: 'Column store', sub: 'Parquet files', icon: 'layers', tone: 'serve', size: 1.1 }
  ],
  edges: [
    { id: 'eW', from: 'app', to: 'row', tone: 'write' },
    { id: 'eR', from: 'q', to: 'row', tone: 'read', route: 'direct' },
    { id: 'eC', from: 'q', to: 'col', tone: 'read' },
    { id: 'eW2', from: 'app', to: 'col', tone: 'write', route: 'direct', hidden: true },
    { id: 'eCopy', from: 'row', to: 'col', tone: 'write', dashed: true, label: 'copy changes', hidden: true }
  ],
  tables: [
    { id: 'tR', dock: 'tr', w: 380, title: 'row layout', sub: 'pages hold whole rows', cols: ['page', 'id | customer | city | SAR | notes'],
      rows: [['p1', '1 | Sara | Riyadh | 74 | "no onions"'], ['p1', '2 | Omar | Jeddah | 52 | "ring bell"'], ['p2', '3 | Lina | Riyadh | 118 | ""'], ['p2', '4 | Fahad | Dammam | 39 | "gate 3"'], ['p3', '5 | Noura | Riyadh | 66 | "call me"']] },
    { id: 'tC', dock: 'br', w: 380, title: 'column layout', sub: 'one file per column', cols: ['column', 'values'],
      rows: [['id', '1, 2, 3, 4, 5'], ['customer', 'Sara, Omar, Lina, Fahad, Noura'], ['city', 'Riyadh, Jeddah, Riyadh, Dammam, Riyadh'], ['SAR', '74, 52, 118, 39, 66'], ['notes', '"no onions", "ring bell", …']] },
    { id: 'tB', dock: 'tr', w: 380, title: 'amount column, by row group', sub: 'the real table: 3 million orders', cols: ['group', 'orders', 'min', 'max', 'amount > 1000?'], hidden: true,
      rows: [['1', '1 million', '12', '300', '—'], ['2', '1 million', '8', '600', '—'], ['3', '1 million', '25', '4,200', '—']] },
    { id: 'tP', dock: 'tr', w: 380, title: 'inside orders.parquet', sub: '3 million orders', cols: ['part', 'holds'], hidden: true,
      rows: [['PAR1', 'magic bytes: start of file'], ['row group 1', '1 million orders'], ['  column chunk: city', 'pages of dictionary-encoded values'], ['  column chunk: SAR', 'pages of numbers'], ['row groups 2, 3', 'same shape'], ['footer', 'schema + min/max per row group, written last'], ['PAR1', 'magic bytes: end of file']] }
  ],
  steps: [
    { title: { en: 'Two teams, one table' }, short: { en: 'The job' },
      say: { en: `One orders table serves two teams. Checkout saves one order at a time, and that's instant. Every morning finance asks for Riyadh's total sales, and the same database takes thirty eight seconds to answer.` },
      do: [{ focus: ['app', 'q'] }, { flow: 'eW', label: 'INSERT 1 order', tone: 'write', count: 2 }, { flow: 'eR', label: 'scan every page', tone: 'err', count: 3, gap: 300 },
        { state: 'row', s: 'warn' }, { metric: 'time', v: '38 s', tone: 'err' }] },
    { title: { en: 'Same orders, two layouts' }, short: { en: 'Layouts' },
      say: { en: `The same five orders can sit on disk two ways. A row store keeps each order whole, all five fields side by side on one page. A column store puts each column in its own file.` },
      do: [{ focus: ['tR', 'tC'] },
        { rows: 'tR', set: [{ c: ['p1', '1 | Sara | Riyadh | 74 | "no onions"'], t: 'hot' }, ['p1', '2 | Omar | Jeddah | 52 | "ring bell"'], ['p2', '3 | Lina | Riyadh | 118 | ""'], ['p2', '4 | Fahad | Dammam | 39 | "gate 3"'], ['p3', '5 | Noura | Riyadh | 66 | "call me"']], mark: [0] },
        { rows: 'tC', set: [['id', '1, 2, 3, 4, 5'], ['customer', 'Sara, Omar, Lina, Fahad, Noura'], { c: ['city', 'Riyadh, Jeddah, Riyadh, Dammam, Riyadh'], t: 'hot' }, ['SAR', '74, 52, 118, 39, 66'], ['notes', '"no onions", "ring bell", …']], mark: [2] }] },
    { title: { en: 'Finance needs two columns' }, short: { en: 'The query' },
      say: { en: `Finance only needs two of the five columns, city and amount. Customer names and delivery notes like no onions play no part. Notes is free text, the widest column by far.` },
      do: [{ focus: ['q'] }, { label: 'q', text: 'Finance query', sub: 'needs 2 of 5 columns: city, SAR' },
        { rows: 'tR', set: [['p1', '1 | Sara | Riyadh | 74 | "no onions"'], ['p1', '2 | Omar | Jeddah | 52 | "ring bell"'], ['p2', '3 | Lina | Riyadh | 118 | ""'], ['p2', '4 | Fahad | Dammam | 39 | "gate 3"'], ['p3', '5 | Noura | Riyadh | 66 | "call me"']] },
        { rows: 'tC', set: [{ c: ['id', '1, 2, 3, 4, 5'], t: 'old' }, { c: ['customer', 'Sara, Omar, Lina, Fahad, Noura'], t: 'old' }, { c: ['city', 'Riyadh, Jeddah, Riyadh, Dammam, Riyadh'], t: 'hot' }, { c: ['SAR', '74, 52, 118, 39, 66'], t: 'hot' }, { c: ['notes', '"no onions", "ring bell", …'], t: 'old' }], mark: [2, 3] }] },
    { title: { en: 'Row store reads everything' }, short: { en: 'Reads all' },
      say: { en: `The row store can't read half a row. To get city and amount it loads every page, including names and long notes it will throw away. On a real table with forty columns, most of what it reads is wasted.` },
      do: [{ flow: 'eR', label: 'read all pages', tone: 'err', count: 3, gap: 300 }, { state: 'row', s: 'warn' },
        { rows: 'tR', set: [{ c: ['p1', '1 | Sara | Riyadh | 74 | "no onions"'], t: 'read' }, { c: ['p1', '2 | Omar | Jeddah | 52 | "ring bell"'], t: 'read' }, { c: ['p2', '3 | Lina | Riyadh | 118 | ""'], t: 'read' }, { c: ['p2', '4 | Fahad | Dammam | 39 | "gate 3"'], t: 'read' }, { c: ['p3', '5 | Noura | Riyadh | 66 | "call me"'], t: 'read' }], mark: [0, 1, 2, 3, 4] },
        { metric: 'bytes', v: '100%', tone: 'err' }, { metric: 'time', v: '38 s', tone: 'err' }] },
    { title: { en: 'Column store opens two files' }, short: { en: 'Reads 2' },
      say: { en: `The column store opens only the city file and the amount file. Names and notes are never touched. On wide tables that alone cuts the bytes read by ninety percent or more.` },
      do: [{ flow: 'eC', label: 'city + amount', tone: 'read', count: 2 }, { state: 'col', s: 'ok' },
        { rows: 'tC', set: [{ c: ['id', '1, 2, 3, 4, 5'], t: 'old' }, { c: ['customer', 'Sara, Omar, Lina, Fahad, Noura'], t: 'old' }, { c: ['city', 'Riyadh, Jeddah, Riyadh, Dammam, Riyadh'], t: 'read' }, { c: ['SAR', '74, 52, 118, 39, 66'], t: 'read' }, { c: ['notes', '"no onions", "ring bell", …'], t: 'old' }], mark: [2, 3] },
        { metric: 'bytes', v: '~6%', tone: 'ok' }, { metric: 'time', v: '0.7 s', tone: 'ok' }] },
    { title: { en: 'Similar values compress well' }, short: { en: 'Compression' },
      say: { en: `Values in one column look alike, so they compress very well. The city column uses dictionary encoding: store Riyadh once as the number zero, then keep small numbers. If the data is sorted, run-length encoding can store Riyadh times three, instead of three copies.` },
      do: [{ focus: ['tC', 'col'] }, { rows: 'tC', set: [['id', 'delta: 1,+1,+1,+1,+1'], ['customer', 'Sara, Omar, Lina, Fahad, Noura'], { c: ['city', '{0:Riyadh,1:Jeddah,2:Dammam} 0,1,0,2,0'], t: 'hot' }, ['SAR', '74, 52, 118, 39, 66'], ['notes', 'zstd compressed']], mark: [0, 2, 4] },
        { metric: 'size', v: { en: '÷6 smaller' }, tone: 'ok' }] },
    { title: { en: 'A Parquet file: row groups, chunks, pages, footer' }, short: { en: 'Anatomy' },
      say: { en: `Open a Parquet file and it has a shape. Rows are cut into row groups, each holding one chunk per column, split into pages. The footer, with every group's statistics, is written last, and readers open it first.` },
      do: [{ hide: ['tR', 'tC'] }, { show: ['tP'] }, { focus: ['tP', 'col'] }, { label: 'col', text: 'Column store', sub: 'orders.parquet: 3 row groups' },
        { rows: 'tP', set: [['PAR1', 'magic bytes: start of file'], { c: ['row group 1', '1 million orders'], t: 'hot' }, { c: ['  column chunk: city', 'pages of dictionary-encoded values'], t: 'read' }, { c: ['  column chunk: SAR', 'pages of numbers'], t: 'read' }, ['row groups 2, 3', 'same shape'], { c: ['footer', 'schema + min/max per row group, written last'], t: 'new' }, ['PAR1', 'magic bytes: end of file']], mark: [1, 5] }] },
    { title: { en: 'Min and max let it skip row groups' }, short: { en: 'Skipping' },
      say: { en: `Each row group holds a million orders, and the footer records its smallest and largest amount. Finance now wants orders above a thousand. Groups one and two max out at three hundred and six hundred, so they're skipped.` },
      do: [{ hide: ['tR', 'tP', 'tC'] }, { show: ['tB'] }, { label: 'q', text: 'Finance query', sub: 'WHERE amount > 1000' }, { focus: ['tB', 'col'] },
        { rows: 'tB', set: [{ c: ['1', '1 million', '12', '300', 'no: skip'], t: 'del' }, { c: ['2', '1 million', '8', '600', 'no: skip'], t: 'del' }, { c: ['3', '1 million', '25', '4,200', 'maybe: read'], t: 'read' }], mark: [0, 1] },
        { flow: 'eC', label: 'reads group 3 only', tone: 'read', count: 1 }, { label: 'col', text: 'Column store', sub: 'opens 1 of 3 row groups' }] },
    { title: { en: 'Saving one order favors rows' }, short: { en: 'Flip side' },
      say: { en: `Flip the job. Checkout saves one new order. The row store adds it to one page. The column store must append to all five column files for that one order, so warehouses load new rows in batches.` },
      do: [{ hide: ['tB', 'eR'] }, { show: ['tR', 'tC', 'eW2'] }, { label: 'q', text: 'Finance query', sub: "SUM(amount) WHERE city='Riyadh'" }, { focus: ['app', 'row', 'col'] },
        { flow: 'eW', label: 'INSERT 1 order', tone: 'write', count: 1 }, { label: 'row', text: 'Row store', sub: '1 order → 1 page' }, { state: 'row', s: 'ok' },
        { flow: 'eW2', label: 'INSERT 1 order', tone: 'err', count: 3, gap: 200 }, { label: 'col', text: 'Column store', sub: '1 order → 5 files' }, { state: 'col', s: 'warn' },
        { rows: 'tR', set: [{ c: ['p1–p2', 'orders 1 to 4, untouched'], t: 'old' }, ['p3', '5 | Noura | Riyadh | 66 | "call me"'], { c: ['p3', '6 | Huda | Jeddah | 45 | "extra sauce"'], t: 'new' }], mark: [2] },
        { rows: 'tC', set: [{ c: ['id', '…, 5, 6'], t: 'new' }, { c: ['customer', '…, Noura, Huda'], t: 'new' }, { c: ['city', '…, Riyadh, Jeddah'], t: 'new' }, { c: ['SAR', '…, 66, 45'], t: 'new' }, { c: ['notes', '…, "call me", "extra sauce"'], t: 'new' }], mark: [0, 1, 2, 3, 4] },
        { metric: 'bytes', v: '—' }, { metric: 'time', v: '—' }] },
    { title: { en: 'Real teams run both' }, short: { en: 'Both' },
      say: { en: `Real companies run both. Orders, payments and logins live in a row store like Postgres, read and written one record at a time. A pipeline copies changes into BigQuery or Snowflake, where finance scans millions of rows.` },
      do: [{ show: ['eCopy'] }, { state: 'row', s: 'ok' }, { state: 'col', s: 'ok' }, { label: 'row', text: 'Row store', sub: 'Postgres, MySQL: the app' },
        { label: 'col', text: 'Column store', sub: 'BigQuery, Snowflake, Parquet: analytics' }, { flow: 'eCopy', label: 'copy changes', tone: 'write', count: 2 }, { focus: ['row', 'col'] }] },
    { title: { en: 'Ask who reads the table' }, short: { en: 'Rule' },
      say: { en: `For every new table we ask who reads it, and how. Lookups by key go to the row store. Scans over a few columns go to Parquet, sorted by the column we filter on most, and we never select star.` },
      do: [{ focus: ['q', 'col'] }, { label: 'q', text: 'Finance query', sub: 'SELECT city, SUM(amount)' }, { flow: 'eC', label: 'city + amount', tone: 'read', count: 2 }] }
  ],
  deep: [
    { h: 'File formats', body: `<table><tr><th>Format</th><th>Layout</th><th>Use it for</th></tr><tr><td>CSV / JSON</td><td>Row, text</td><td>Exchanging small files; untyped and slow to scan.</td></tr><tr><td>Avro</td><td>Row, binary + schema</td><td>Kafka messages, row-by-row writes, schema evolution.</td></tr><tr><td>Parquet</td><td>Columnar, binary</td><td>The default for lakes and analytics.</td></tr><tr><td>ORC</td><td>Columnar, binary</td><td>Similar to Parquet; older Hive setups.</td></tr></table>` },
    { h: 'Inside a Parquet file', body: `<pre><code>file.parquet
 ├─ row group 1 (~128 MB)
 │   ├─ column chunk: id      (min=1  max=500k)
 │   ├─ column chunk: city    (dictionary encoded)
 │   └─ column chunk: amount  (min=3  max=9,800)
 ├─ row group 2 …
 └─ footer: schema + statistics</code></pre><p>Readers check the footer first, then skip row groups and columns they don't need. Skipping only works when values are clustered: if orders above 1,000 SAR are spread across every row group, every group's max is above 1,000 and nothing is skipped. That's why we sort (or cluster) by the column we filter on most before writing.</p>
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

/* ============ 4. Normalization ============ */
DE_LESSONS.push({
  id: 'normalization', module: 'foundations', order: 4, icon: 'key', view: 'iso',
  title: { en: 'Normalization (1NF → BCNF)' },
  level: 'Beginner', minutes: 8, tags: ['1nf', '2nf', '3nf', 'bcnf', 'functional dependency', 'anomaly', 'keys', 'denormalization'],
  metrics: [
    { id: 'copies', label: { en: 'Copies of the phone' }, v: '—' },
    { id: 'upd', label: { en: 'Rows to update' }, v: '—' },
    { id: 'cons', label: { en: 'Consistent?' }, v: '—' }
  ],
  nodes: [
    { id: 'cust', gx: 0, gy: 1, label: 'Customer', sub: 'changes phone', icon: 'user', tone: 'user' },
    { id: 'flat', gx: 1.8, gy: 1, label: 'orders (flat)', sub: 'everything in one table', icon: 'table', tone: 'store', size: 1.1 },
    { id: 'driver', gx: 1.8, gy: 2.6, label: 'Driver app', sub: 'calls the customer', icon: 'app', tone: 'src' },
    { id: 'tCust', gx: 3.8, gy: 0, label: 'customers', sub: 'PK customer_id', icon: 'table', tone: 'serve', hidden: true },
    { id: 'tOrd', gx: 3.8, gy: 1, label: 'orders', sub: 'FK customer_id', icon: 'table', tone: 'serve', hidden: true },
    { id: 'tItems', gx: 3.8, gy: 2, label: 'order_items', sub: 'PK (order, item)', icon: 'table', tone: 'serve', hidden: true },
    { id: 'tMenu', gx: 5.6, gy: 2, label: 'menu', sub: 'PK item_id · name, price', icon: 'table', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'cust', to: 'flat', tone: 'write' },
    { id: 'e2', from: 'flat', to: 'driver', tone: 'read' },
    { id: 'eC', from: 'tOrd', to: 'tCust', tone: 'muted', dashed: true, hidden: true },
    { id: 'eI', from: 'tItems', to: 'tOrd', tone: 'muted', dashed: true, hidden: true },
    { id: 'eM', from: 'tItems', to: 'tMenu', tone: 'muted', dashed: true, hidden: true }
  ],
  tables: [
    { id: 'tF', dock: 'tr', w: 470, title: 'orders (one flat table)', cols: ['order', 'customer', 'phone', 'items'],
      rows: [['101', 'Sara', '050 111 2233', '2× shawarma, 1× pepsi'], ['102', 'Sara', '050 111 2233', '1× burger'], ['103', 'Omar', '055 900 1100', '1× kabsa'], ['104', 'Sara', '050 111 2233', '3× falafel']] },
    { id: 'tN', dock: 'br', w: 360, title: 'customers', sub: 'after 3NF', cols: ['customer_id', 'name', 'phone'], rows: [['C1', 'Sara', '050 111 2233'], ['C2', 'Omar', '055 900 1100']], hidden: true },
    { id: 'tI', dock: 'br', w: 360, title: 'order_items', sub: 'one row per item', cols: ['order', 'item', 'qty'], rows: [['101', 'shawarma', '2'], ['101', 'pepsi', '1'], ['102', 'burger', '1']], hidden: true },
    { id: 'tZ', dock: 'br', w: 400, title: 'driver_zones', sub: 'each dispatcher runs one zone', cols: ['driver', 'zone', 'dispatcher'], hidden: true,
      rows: [['Ali', 'North', 'Khalid'], ['Saad', 'North', 'Khalid'], ['Ali', 'East', 'Majed'], ['Turki', 'East', 'Majed']] }
  ],
  steps: [
    { title: { en: 'A spreadsheet-style table' }, short: { en: 'Flat table' },
      say: { en: `Many systems start like this: one big table with everything in it. Each order repeats the customer's name and phone number, and the items are crammed into one cell as a list. It looks convenient. Watch what happens.` },
      do: [{ focus: ['flat', 'tF'] }, { metric: 'copies', v: '3', tone: 'warn' }] },
    { title: { en: 'Update anomaly' }, short: { en: 'Update' },
      say: { en: `Sara changes her phone number. It's stored three times, so three rows must change. One update is missed. Tonight a driver calls the old number, can't reach her, and the food goes cold. This is an update anomaly, and it happens in real apps.` },
      do: [{ flow: 'e1', label: 'new phone' }, { flow: 'e2', label: 'calls old number', tone: 'err', delay: 1200 }, { state: 'driver', s: 'err' },
        { rows: 'tF', set: [{ c: ['101', 'Sara', '053 777 4455', '2× shawarma, 1× pepsi'], t: 'hot' }, { c: ['102', 'Sara', '053 777 4455', '1× burger'], t: 'hot' }, ['103', 'Omar', '055 900 1100', '1× kabsa'], { c: ['104', 'Sara', '050 111 2233', '3× falafel'], t: 'bad' }], mark: [0, 1, 3] },
        { metric: 'upd', v: '3', tone: 'warn' }, { metric: 'cons', v: { en: 'NO' }, tone: 'err' }] },
    { title: { en: 'Insert and delete anomalies' }, short: { en: 'Insert/delete' },
      say: { en: `Two more problems. You can't save a new customer until they order, because every row is an order. That's an insert anomaly. And if Omar's only order is deleted, you lose his phone number completely. That's a delete anomaly.` },
      do: [{ state: 'driver', s: '' }, { rows: 'tF', set: [['101', 'Sara', '050 111 2233', '2× shawarma, 1× pepsi'], ['102', 'Sara', '050 111 2233', '1× burger'], { c: ['103', 'Omar', '055 900 1100', '1× kabsa'], t: 'del' }, ['104', 'Sara', '050 111 2233', '3× falafel']], mark: [2] }, { metric: 'cons', v: { en: 'facts lost' }, tone: 'err' }] },
    { title: { en: '1NF: one value per cell' }, short: { en: '1NF' },
      say: { en: `First normal form: every cell holds one value, and every row is unique. "Two shawarma, one pepsi" breaks it. You can't even answer how many pepsis we sold. So order lines move to their own table, one row per item.` },
      do: [{ show: ['tItems', 'eI'] }, { focus: ['tItems', 'flat', 'tF', 'tI'] }, { show: ['tI'] }] },
    { title: { en: '2NF: depend on the whole key' }, short: { en: '2NF' },
      say: { en: `Second normal form is about composite keys. In order items, the key is order plus item. The item's name and menu price depend only on the item, not on the order, so they belong in a menu table.` },
      do: [{ focus: ['tItems', 'tMenu', 'tI'] }, { show: ['tMenu', 'eM'] },
        { rows: 'tI', set: [{ c: ['101', 'item 7', '2'], t: 'hot' }, { c: ['101', 'item 3', '1'], t: 'hot' }, { c: ['102', 'item 9', '1'], t: 'hot' }], mark: [0, 1, 2] },
        { label: 'tMenu', text: 'menu', sub: 'item 7 = shawarma, 18 SAR' }] },
    { title: { en: '3NF: nothing but the key' }, short: { en: '3NF' },
      say: { en: `Third normal form: a non-key column must not depend on another non-key column. The phone describes the customer, not the order. So customer details move to a customers table, and orders keep only a customer id that points to it.` },
      do: [{ show: ['tCust', 'tOrd', 'eC', 'tN', 'tItems', 'eI'] }, { focus: ['tCust', 'tOrd', 'tItems', 'eC', 'eI', 'tN'] }, { metric: 'copies', v: '1', tone: 'ok' }, { hide: ['tI'] }] },
    { title: { en: 'BCNF: every column that decides another is a key' }, short: { en: 'BCNF' },
      say: { en: `One trap survives third normal form. Each dispatcher runs one zone, so dispatcher decides zone, but it isn't a key. Boyce Codd normal form requires every deciding column to be a key, so dispatchers move to their own table.` },
      do: [{ hide: ['tN', 'tF'] }, { show: ['tZ'] }, { focus: ['tZ'] },
        { rows: 'tZ', set: [{ c: ['Ali', 'North', 'Khalid'], t: 'hot' }, { c: ['Saad', 'North', 'Khalid'], t: 'hot' }, ['Ali', 'East', 'Majed'], ['Turki', 'East', 'Majed'], { c: ['fix: dispatchers(dispatcher, zone)', '', '+ driver_dispatcher(driver, dispatcher)'], t: 'new' }], mark: [0, 1, 4] },
        { metric: 'upd', v: { en: '2 if Khalid changes zone' }, tone: 'warn' }, { metric: 'cons', v: { en: 'at risk' }, tone: 'warn' }] },
    { title: { en: 'Now it is one update' }, short: { en: 'One update' },
      say: { en: `Sara changes her number again. This time we update exactly one row in customers. Every order points to her by id, so the driver app instantly sees the right number. The data can't contradict itself anymore.` },
      do: [{ show: ['tCust', 'tOrd', 'eC', 'tN', 'tItems', 'eI'] }, { rows: 'tN', set: [{ c: ['C1', 'Sara', '053 777 4455'], t: 'new' }, ['C2', 'Omar', '055 900 1100']], mark: [0] },
        { flow: 'eC', tone: 'ok', label: 'C1' }, { state: 'driver', s: 'ok' }, { metric: 'upd', v: '1', tone: 'ok' }, { metric: 'cons', v: { en: 'YES' }, tone: 'ok' }, { hide: ['tZ'] }, { metric: 'copies', v: '1', tone: 'ok' }] },
    { title: { en: 'The price: joins' }, short: { en: 'Joins' },
      say: { en: `The cost is joins. To show one order with the customer's phone and item names, we now join three or four tables. That's fine for an app reading a few rows, but expensive for analytics over millions. That's why warehouses denormalize again, on purpose.` },
      do: [{ show: ['tCust', 'tOrd', 'eC', 'tItems', 'eI'] }, { flow: 'eC', tone: 'read' }, { flow: 'eI', tone: 'read', delay: 400 }, { label: 'tOrd', text: 'orders', sub: 'show 1 order = join 4 tables' }, { flow: 'eM', tone: 'read', delay: 800 }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `The key, the whole key, and nothing but the key. Normalize to third normal form where you write, so every fact lives in one place. Denormalize on purpose where you read, and rebuild those wide tables from the normalized source.` },
      do: [{ show: ['tCust', 'tOrd', 'eC', 'tItems', 'eI'] }, { state: 'tCust', s: 'ok' }, { state: 'tOrd', s: 'ok' }, { state: 'tItems', s: 'ok' }] }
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

/* ============ 5. Indexes ============ */
DE_LESSONS.push({
  id: 'indexes', module: 'foundations', order: 5, icon: 'search', view: 'iso',
  title: { en: 'Indexes: how a database finds a row' },
  level: 'Intermediate', minutes: 10, tags: ['b-tree', 'index', 'explain', 'composite index', 'clustered index', 'covering index', 'partial index', 'seq scan', 'performance'],
  metrics: [
    { id: 'read', label: { en: 'Pages read' }, v: '—' },
    { id: 'lat', label: { en: 'Latency' }, v: '—' },
    { id: 'wcost', label: { en: 'Write cost' }, v: '1×' }
  ],
  nodes: [
    { id: 'agent', gx: 0, gy: 1, label: 'Support agent', sub: '"where is order 88231?"', icon: 'user', tone: 'user', size: 1.05 },
    { id: 'pg', gx: 1.8, gy: 1, label: 'Postgres', sub: 'planner', icon: 'db', tone: 'store' },
    { id: 'heap', gx: 3.8, gy: 1.9, label: 'orders table', sub: '50M rows (heap)', icon: 'table', tone: 'store', size: 1.2 },
    { id: 'root', gx: 3.2, gy: -0.2, label: 'B-tree root', sub: '1 … 50M', icon: 'dag', tone: 'proc', hidden: true },
    { id: 'branch', gx: 4.4, gy: -0.2, label: 'branch', sub: '80k … 90k', icon: 'dag', tone: 'proc', hidden: true },
    { id: 'leaf', gx: 5.6, gy: -0.2, label: 'leaf', sub: '88231 → page 9142', icon: 'key', tone: 'proc', hidden: true },
    { id: 'sec', gx: 1.8, gy: 2.8, label: 'phone index', sub: 'secondary B-tree', icon: 'key', tone: 'stream', hidden: true }
  ],
  edges: [
    { id: 'q', from: 'agent', to: 'pg', tone: 'read' },
    { id: 'scan', from: 'pg', to: 'heap', tone: 'read' },
    { id: 'i1', from: 'pg', to: 'root', tone: 'read', hidden: true },
    { id: 'i2', from: 'root', to: 'branch', tone: 'read', hidden: true },
    { id: 'i3', from: 'branch', to: 'leaf', tone: 'read', hidden: true },
    { id: 'i4', from: 'leaf', to: 'heap', tone: 'ok', hidden: true },
    { id: 's1', from: 'pg', to: 'sec', tone: 'read', hidden: true },
    { id: 's2', from: 'sec', to: 'root', tone: 'read', hidden: true, route: 'direct', dashed: true },
    { id: 's3', from: 'sec', to: 'heap', tone: 'ok', hidden: true }
  ],
  tables: [
    { id: 'tPlan', dock: 'br', w: 440, title: 'EXPLAIN', sub: 'what the database will do', cols: ['plan'], rows: [], empty: '…' },
    { id: 'tLay', dock: 'tr', w: 470, title: 'where the row lives', sub: 'by engine', cols: ['engine', 'table stored as', 'secondary index stores'], hidden: true,
      rows: [['SQL Server', 'clustered index, or a heap', 'clustered key (RID on a heap)'], ['MySQL InnoDB', 'always the primary key tree', 'the primary key value'], ['PostgreSQL', 'always a heap', 'TID: page + slot'], ['Oracle', 'heap (IOT = clustered)', 'ROWID']] }
  ],
  steps: [
    { title: { en: 'Find one order among 50 million' }, short: { en: 'The problem' },
      say: { en: `A customer calls support: where is order eight eight two three one? The agent's screen runs a query for one row, in a table of fifty million orders. The question is how the database finds it.` },
      do: [{ flow: 'q', label: 'WHERE id = 88231' }, { focus: ['agent', 'pg', 'heap', 'q'] }] },
    { title: { en: 'No index: read everything' }, short: { en: 'Seq scan' },
      say: { en: `Without an index, the database has one option: a sequential scan. It reads all fifty million rows and checks each one, about twelve seconds.` },
      do: [{ flow: 'scan', label: 'Seq Scan 50M', tone: 'err', count: 3, gap: 280 }, { state: 'heap', s: 'err' },
        { rows: 'tPlan', set: [{ c: ['Seq Scan on orders (rows=50,000,000)'], t: 'bad' }, ['  Filter: id = 88231']], mark: [0] }, { metric: 'read', v: '50M rows', tone: 'err' }, { metric: 'lat', v: '12 s', tone: 'err' }] },
    { title: { en: 'A B-tree is a sorted tree' }, short: { en: 'B-tree' },
      say: { en: `A B-tree index keeps the ids sorted in a tree. The root says which branch holds the range, the branch narrows it down, and the leaf holds the exact id with a pointer to the row.` },
      do: [{ state: 'heap', s: '' }, { show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { focus: ['root', 'branch', 'leaf', 'i2', 'i3'] }] },
    { title: { en: 'Four reads instead of 50 million' }, short: { en: 'Index seek' },
      say: { en: `The query walks down the tree: root, branch, leaf, then one jump to the row. About four reads instead of fifty million, two milliseconds.` },
      do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { flow: 'i1', dur: 700 }, { flow: 'i2', delay: 700, dur: 700 }, { flow: 'i3', delay: 1400, dur: 700 }, { flow: 'i4', delay: 2100, dur: 900, tone: 'ok', label: 'page 9142' },
        { rows: 'tPlan', set: [{ c: ['Index Scan using orders_pkey (rows=1)'], t: 'new' }, ['  Index Cond: id = 88231']], mark: [0] }, { metric: 'read', v: '4', tone: 'ok' }, { metric: 'lat', v: '2 ms', tone: 'ok' }, { state: 'heap', s: 'ok' }] },
    { title: { en: 'Composite index: the first column leads' }, short: { en: 'Composite' },
      say: { en: `The busiest screen shows a customer's last ten orders. An index on customer, then time, jumps to the customer and reads the newest ten. A search by date alone barely helps.` },
      do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { label: 'leaf', text: 'leaf', sub: '(C-17, newest → oldest)' }, { flow: 'i1', dur: 600 }, { flow: 'i2', delay: 600, dur: 600 }, { flow: 'i3', delay: 1200, dur: 600 }, { flow: 'i4', delay: 1800, tone: 'ok', label: 'last 10' },
        { rows: 'tPlan', set: [['INDEX (customer_id, created_at DESC)'], { c: ['✓ WHERE customer_id = 17 ORDER BY created_at DESC'], t: 'new' }, { c: ['✗ WHERE created_at > today: sorted by customer first'], t: 'bad' }, ['  skip scan only pays off when few customers exist']] }] },
    { title: { en: 'In InnoDB the table is the index' }, short: { en: 'Clustered' },
      say: { en: `In MySQL InnoDB and SQL Server, the rows sit inside the primary key tree, so the leaf is the whole order. That's a clustered index. A table gets only one, because rows can sort only one way.` },
      do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4', 'tLay'] }, { label: 'leaf', text: 'leaf', sub: '88231 → the whole row (InnoDB)' }, { label: 'heap', text: 'orders table', sub: 'InnoDB: the PK tree · Postgres: a heap' },
        { focus: ['leaf', 'heap', 'tLay'] }, { flow: 'i4', tone: 'ok', label: 'row is here' },
        { rows: 'tLay', set: [{ c: ['SQL Server', 'clustered index, or a heap', 'clustered key (RID on a heap)'], t: 'hot' }, { c: ['MySQL InnoDB', 'always the primary key tree', 'the primary key value'], t: 'hot' }, ['PostgreSQL', 'always a heap', 'TID: page + slot'], ['Oracle', 'heap (IOT = clustered)', 'ROWID']], mark: [0, 1] }, { hide: ['tPlan'] }] },
    { title: { en: 'A secondary index points back to the row' }, short: { en: 'Secondary' },
      say: { en: `Support also searches by phone. That secondary index can't hold the whole row, so it points back. InnoDB stores the primary key, then walks the primary tree again, about seven reads. Postgres stores the page and slot, about four.` },
      do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4', 'tPlan', 'sec', 's1', 's2', 's3'] }, { label: 'agent', text: 'Support agent', sub: '"order for 055 111 2233?"' }, { focus: ['sec', 's1', 's2', 's3', 'tPlan'] },
        { flow: 's1', label: "WHERE phone = '0551112233'" }, { flow: 's2', label: 'InnoDB: PK 88231, walk again', delay: 800 }, { flow: 's3', label: 'Postgres: (9142, 7)', tone: 'ok', delay: 1600 },
        { hide: ['tLay'] },
        { rows: 'tPlan', set: [['InnoDB: phone index → PK 88231 → PK tree → row'], { c: ['  about 3 + 4 = 7 page reads'], t: 'hot' }, ['Postgres: phone index → (page 9142, slot 7) → heap'], { c: ['  about 3 + 1 = 4 page reads'], t: 'new' }] },
        { metric: 'read', v: 'about 7 · about 4' }] },
    { title: { en: 'A covering index never touches the table' }, short: { en: 'Covering' },
      say: { en: `The last orders screen shows time, status and amount. Add status and amount to the index as included columns, and the leaf holds everything the screen needs. The table is never read. Postgres calls it an index only scan.` },
      do: [{ hide: ['sec', 's1', 's2', 's3', 'tLay', 'i4'] }, { label: 'agent', text: 'Support agent', sub: 'last 10 orders: time, status, SAR' }, { label: 'leaf', text: 'leaf', sub: '(C-17, time) + status, amount' }, { label: 'heap', text: 'orders table', sub: 'not read' },
        { flow: 'i1', dur: 600 }, { flow: 'i2', delay: 600, dur: 600 }, { flow: 'i3', delay: 1200, dur: 600, tone: 'ok', label: 'answer is in the leaf' }, { state: 'heap', s: '' }, { focus: ['root', 'branch', 'leaf', 'tPlan'] },
        { rows: 'tPlan', set: [['INDEX (customer_id, created_at DESC)'], ['  INCLUDE (status, amount)'], { c: ['Index Only Scan (rows=10)'], t: 'new' }, ['  Heap Fetches: 0 (pages marked all-visible by VACUUM)']], mark: [2] },
        { metric: 'read', v: '3', tone: 'ok' }] },
    { title: { en: 'Three traps make the planner skip the index' }, short: { en: 'Ignored' },
      say: { en: `Some queries skip the index. Wrap the column in a function, like lower of the email, or put a wildcard first, and the tree is no help. On status, where most rows match, a full read is cheaper.` },
      do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { state: 'pg', s: '' }, { flow: 'scan', label: 'Seq Scan', tone: 'err' },
        { rows: 'tPlan', set: [{ c: ["✗ WHERE LOWER(email) = 'x'"], t: 'bad' }, { c: ["✗ WHERE phone LIKE '%55'"], t: 'bad' }, { c: ["✗ WHERE status = 'delivered' (90% of rows)"], t: 'bad' }, { c: ['the planner decides from statistics: keep them fresh (ANALYZE)'], t: 'new' }] },
        { label: 'agent', text: 'Support agent', sub: '"where is order 88231?"' }, { label: 'leaf', text: 'leaf', sub: '88231 → page 9142' }, { label: 'heap', text: 'orders table', sub: '50M rows (heap)' }, { metric: 'read', v: '50M rows', tone: 'err' }, { metric: 'lat', v: '12 s', tone: 'err' }] },
    { title: { en: 'Index the expression, or only the rows you need' }, short: { en: 'Partial' },
      say: { en: `Two traps have a direct fix. Index the expression itself, lower of email, and that lookup uses the tree again. Or index only the rows you query: about forty thousand pending orders out of fifty million, so the partial index stays tiny.` },
      do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { label: 'root', text: 'B-tree root', sub: 'pending orders only' },
        { rows: 'tPlan', set: [{ c: ['CREATE INDEX ON customers (LOWER(email))'], t: 'new' }, ["✓ WHERE LOWER(email) = 'x' → Index Scan"], { c: ["CREATE INDEX ON orders (created_at) WHERE status = 'pending'"], t: 'new' }, ['✓ about 40,000 entries, not 50,000,000']], mark: [0, 2] },
        { flow: 'i1', dur: 600 }, { flow: 'i2', delay: 600, dur: 600 }, { flow: 'i3', delay: 1200, dur: 600 }, { flow: 'i4', delay: 1800, tone: 'ok' }, { metric: 'read', v: '4', tone: 'ok' }, { metric: 'lat', v: '2 ms', tone: 'ok' }] },
    { title: { en: 'Every index costs writes' }, short: { en: 'Write cost' },
      say: { en: `Indexes have a price. Every new order is also written into every index, so with eight indexes each checkout does nine writes. The indexes can outgrow the table, so we add one only for a real, frequent query.` },
      do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { flow: 'scan', label: 'INSERT', tone: 'write' }, { flow: 'i1', label: '+ index', tone: 'write', delay: 300 }, { metric: 'wcost', v: '9×', tone: 'warn' }, { state: 'pg', s: 'warn' }, { label: 'pg', text: 'Postgres', sub: '8 indexes on orders' },
        { label: 'root', text: 'B-tree root', sub: '1 … 50M' }] },
    { title: { en: 'Explain before, explain after' }, short: { en: 'Habit' },
      say: { en: `When a query is slow, we run explain first, then index the columns it filters on, with exact matches before the range column. And we run explain again afterwards to prove the index is used.` },
      do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { state: 'pg', s: '' }, { label: 'pg', text: 'Postgres', sub: 'planner' }, { flow: 'i1', dur: 600 }, { flow: 'i2', delay: 600, dur: 600 }, { flow: 'i3', delay: 1200, dur: 600 }, { flow: 'i4', delay: 1800, tone: 'ok' },
        { rows: 'tPlan', set: [['EXPLAIN ANALYZE before: Seq Scan, 12 s'], { c: ['CREATE INDEX on the filter columns'], t: 'new' }, { c: ['EXPLAIN ANALYZE after: Index Scan, 2 ms'], t: 'new' }], mark: [1, 2] }, { metric: 'read', v: '4', tone: 'ok' }, { metric: 'lat', v: '2 ms', tone: 'ok' }] }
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
