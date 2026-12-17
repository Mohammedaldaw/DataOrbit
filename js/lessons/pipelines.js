window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 03 · Pipelines. Isometric lessons, English. */

/* ============ 1. ETL vs ELT ============ */
DE_LESSONS.push({
  id: 'etl-elt', module: 'pipelines', order: 1, icon: 'gear', view: 'iso',
  title: { en: 'ETL vs ELT' },
  level: 'Beginner', minutes: 6, tags: ['dbt', 'fivetran', 'airbyte', 'transform', 'warehouse'],
  metrics: [
    { id: 'pat', label: { en: 'Pattern' }, v: '—' },
    { id: 'raw', label: { en: 'Raw data kept' }, v: '—' },
    { id: 'newq', label: { en: 'A new question costs' }, v: '—' }
  ],
  zones: [{ id: 'zW', gx: 3.4, gy: 0, gw: 2.6, gh: 2.4, label: 'Cloud warehouse', tone: 'serve' }],
  nodes: [
    { id: 's1', gx: 0, gy: 0, label: 'Orders DB', sub: 'Postgres', icon: 'db', tone: 'src' },
    { id: 's2', gx: 0, gy: 1, label: 'HR system', sub: 'SAP · drivers', icon: 'api', tone: 'src' },
    { id: 's3', gx: 0, gy: 2, label: 'Menu files', sub: 'CSV from restaurants', icon: 'file', tone: 'src' },
    { id: 'mid', gx: 1.8, gy: 1, label: 'ETL server', sub: 'transform first', icon: 'gear', tone: 'proc' },
    { id: 'raw', gx: 3.4, gy: 0.2, label: 'raw schema', sub: 'exact copies', icon: 'bucket', tone: 'store', hidden: true },
    { id: 'dbt', gx: 3.4, gy: 1.8, label: 'dbt models', sub: 'SQL in the warehouse', icon: 'dag', tone: 'proc', hidden: true },
    { id: 'mart', gx: 5.4, gy: 1, label: 'marts', sub: 'clean tables', icon: 'table', tone: 'serve' }
  ],
  edges: [
    { id: 'a1', from: 's1', to: 'mid', tone: 'write' },
    { id: 'a2', from: 's2', to: 'mid', tone: 'write' },
    { id: 'a3', from: 's3', to: 'mid', tone: 'write' },
    { id: 'eEtl', from: 'mid', to: 'mart', tone: 'write', label: 'final rows only' },
    { id: 'eRaw', from: 'mid', to: 'raw', tone: 'write', hidden: true },
    { id: 'eDbt', from: 'raw', to: 'dbt', tone: 'write', hidden: true },
    { id: 'eMart', from: 'dbt', to: 'mart', tone: 'write', hidden: true }
  ],
  tables: [
    { id: 'tW', dock: 'tr', w: 450, title: 'nightly incremental load of orders', cols: ['step', 'what happens'], hidden: true,
      rows: [['read', "updated_at >= last watermark − 1 h"], ['why the hour', 'late commits and tied timestamps'], ['dedupe', 'keep the latest row per order_id'], ['save watermark', 'only after the load commits'], ['blind spot', 'hard deletes: need CDC or a full compare']] }
  ],
  steps: [
    { title: { en: 'Data lives everywhere' }, short: { en: 'Sources' },
      say: { en: `The delivery company's data is spread out: orders in Postgres, driver contracts in an HR system, menus arriving as CSV files from restaurants. To analyze them together you must extract, transform and load. The only question is the order of those steps.` },
      do: [{ focus: ['s1', 's2', 's3'] }] },
    { title: { en: 'ETL: transform on the way' }, short: { en: 'ETL' },
      say: { en: `In classic ETL, a separate server extracts from every source, transforms the data on its own compute, joining, cleaning and aggregating, and only then loads the final rows into the warehouse.` },
      do: [{ flow: 'a1', label: 'extract', count: 2 }, { flow: 'a2', count: 2, delay: 200 }, { flow: 'a3', count: 2, delay: 400 }, { state: 'mid', s: 'hot' }, { flow: 'eEtl', label: 'final rows', delay: 1500 }, { metric: 'pat', v: 'ETL' }] },
    { title: { en: 'The raw detail is gone' }, short: { en: 'Lost detail' },
      say: { en: `The catch: only results are loaded, and the raw detail is thrown away. When operations later asks a question that needs a column you dropped, like the driver's vehicle type, you must change the pipeline and re-extract from the sources.` },
      do: [{ state: 'mid', s: '' }, { flow: 'eEtl', label: 'final rows' }, { metric: 'raw', v: { en: 'no' }, tone: 'err' }, { metric: 'newq', v: { en: 're-extract' }, tone: 'err' }] },
    { title: { en: 'ELT: load raw first' }, short: { en: 'ELT' },
      say: { en: `Cloud warehouses made storage cheap and compute elastic, so ELT flips the order. Tools like Fivetran or Airbyte just extract and load exact copies into a raw schema. No business logic on the way in.` },
      do: [{ hide: ['eEtl'] }, { show: ['raw', 'dbt', 'eRaw', 'eDbt', 'eMart'] }, { label: 'mid', text: 'Fivetran / Airbyte', sub: 'extract + load only' },
        { flow: 'a1', count: 2 }, { flow: 'a2', count: 2, delay: 200 }, { flow: 'a3', count: 2, delay: 400 }, { flow: 'eRaw', label: 'raw copy', delay: 1300 }, { metric: 'pat', v: 'ELT' }, { metric: 'raw', v: { en: 'yes' }, tone: 'ok' }] },
    { title: { en: 'Transform with SQL inside' }, short: { en: 'Transform' },
      say: { en: `Then the transformation runs inside the warehouse as SQL, usually with dbt: version-controlled select statements, with tests, built in dependency order. Analysts who know SQL can contribute too.` },
      do: [{ hide: ['eEtl'] }, { show: ['raw', 'dbt', 'eRaw', 'eDbt', 'eMart'] }, { label: 'mid', text: 'Fivetran / Airbyte', sub: 'extract + load only' }, { flow: 'eDbt', label: 'SELECT …', count: 2 }, { flow: 'eMart', label: 'build', delay: 1100 }, { state: 'dbt', s: 'hot' }] },
    { title: { en: 'A new question is cheap' }, short: { en: 'Cheap change' },
      say: { en: `Now the vehicle-type question is easy: the raw data is already there, so you write one new model and rebuild. Bugs in logic can be fixed and replayed over all history, with no re-extraction.` },
      do: [{ hide: ['eEtl'] }, { show: ['raw', 'dbt', 'eRaw', 'eDbt', 'eMart'] }, { label: 'mid', text: 'Fivetran / Airbyte', sub: 'extract + load only' }, { state: 'dbt', s: 'ok' }, { metric: 'newq', v: { en: 'one new model' }, tone: 'ok' }, { label: 'raw', text: 'raw schema', sub: 'full history: replay any time' }] },
    { title: { en: 'Incremental loads: a watermark with overlap' }, short: { en: 'Watermark' },
      say: { en: `Landing raw nightly doesn't mean copying everything. We pull rows updated since the last watermark, starting an hour early to catch late commits, and dedupe on order id. The watermark moves only after the load commits. Hard deletes stay invisible.` },
      do: [{ show: ['tW'] }, { focus: ['s1', 'raw', 'tW'] },
        { rows: 'tW', set: [{ c: ['read', "updated_at >= last watermark − 1 h"], t: 'hot' }, ['why the hour', 'late commits and tied timestamps'], { c: ['dedupe', 'keep the latest row per order_id'], t: 'new' }, { c: ['save watermark', 'only after the load commits'], t: 'new' }, { c: ['blind spot', 'hard deletes: need CDC or a full compare'], t: 'bad' }], mark: [0, 2, 3, 4] },
        { label: 'raw', text: 'raw schema', sub: 'new and changed rows only, deduped' }, { flow: 'a1', label: 'updated since 01:00' }] },
    { title: { en: 'The cost of ELT' }, short: { en: 'Trade-offs' },
      say: { en: `ELT has costs. Raw personal data, like national ID numbers in the HR system, now lands in the warehouse, so you need strict access and masking there, or you drop it before loading. And sloppy SQL can burn warehouse money. Most real platforms mix both: light filtering on the way in, heavy transformation inside.` },
      do: [{ hide: ['eEtl'] }, { show: ['raw', 'dbt', 'eRaw', 'eDbt', 'eMart'] }, { label: 'mid', text: 'Fivetran / Airbyte', sub: 'extract + load only' }, { state: 'raw', s: 'warn' }, { label: 'raw', text: 'raw schema', sub: 'national IDs land raw: mask or drop' }, { hide: ['tW'] }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Default to ELT on a cloud warehouse or lakehouse: land raw, transform with tested SQL. Transform or mask before loading only when data must not enter the platform, or is too large to land raw.` },
      do: [{ hide: ['eEtl'] }, { show: ['raw', 'dbt', 'eRaw', 'eDbt', 'eMart'] }, { label: 'mid', text: 'Fivetran / Airbyte', sub: 'extract + load only' }, { flow: 'eRaw' }, { flow: 'eDbt', delay: 600 }, { flow: 'eMart', delay: 1200 }, { state: 'mart', s: 'ok' }] }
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
    { h: 'Incremental loads and their traps', body: `<ul><li><b>Use <code>&gt;=</code> plus dedupe, not <code>&gt;</code>:</b> rows sharing the last timestamp, or transactions that commit late with an older timestamp, are skipped by a strict filter. dbt's own incremental example looks back three days.</li>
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

/* ============ 2. Ingesting from APIs ============ */
DE_LESSONS.push({
  id: 'api-ingestion', module: 'pipelines', order: 2, icon: 'api', view: 'iso',
  title: { en: 'Ingesting from APIs' },
  level: 'Intermediate', minutes: 7, tags: ['rest api', 'pagination', 'rate limit', 'watermark', 'incremental', 'retry', 'secrets'],
  metrics: [
    { id: 'calls', label: { en: 'API calls per run' }, v: '—' },
    { id: 'rows', label: { en: 'Rows pulled' }, v: '—' },
    { id: 'status', label: { en: 'Run status' }, v: '—' }
  ],
  nodes: [
    { id: 'sch', gx: 0, gy: 0, label: 'Scheduler', sub: 'every hour', icon: 'clock', tone: 'user' },
    { id: 'job', gx: 1.8, gy: 1, label: 'Ingestion job', sub: 'Python', icon: 'gear', tone: 'proc', size: 1.1 },
    { id: 'api', gx: 3.8, gy: 1, label: 'Payments API', sub: 'REST · 100 per page', icon: 'api', tone: 'src', size: 1.1 },
    { id: 'state', gx: 0, gy: 2, label: 'State store', sub: 'last watermark', icon: 'key', tone: 'store', hidden: true },
    { id: 'lake', gx: 1.8, gy: 2.8, label: 'Lake: raw/payments/', sub: 'JSON as received', icon: 'bucket', tone: 'store', hidden: true },
    { id: 'vault', gx: 3.8, gy: -0.6, label: 'Secrets manager', sub: 'API token', icon: 'lock', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'go', from: 'sch', to: 'job', tone: 'base', route: 'yx' },
    { id: 'req', from: 'job', to: 'api', tone: 'read', both: true },
    { id: 'st', from: 'state', to: 'job', tone: 'read', hidden: true, route: 'yx' },
    { id: 'land', from: 'job', to: 'lake', tone: 'write', hidden: true },
    { id: 'sec', from: 'vault', to: 'job', tone: 'ok', hidden: true, route: 'yx' }
  ],
  tables: [
    { id: 'tLog', dock: 'tr', w: 430, title: 'request log', cols: ['request', 'response'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'Many sources only offer an API' }, short: { en: 'The API' },
      say: { en: `The payment provider doesn't give you database access. It gives you a REST API that returns payments as JSON, a hundred per page. Every hour, an ingestion job must pull new payments into the lake. Let's build it the way it survives real life.` },
      do: [{ flow: 'go', tone: 'base' }, { focus: ['job', 'api', 'req'] }] },
    { title: { en: 'Full pulls don\'t scale' }, short: { en: 'Full pull' },
      say: { en: `The naive job asks for all payments, every hour. On day one that's fine. After a year it's four million payments, forty thousand calls per run, and the provider starts blocking you. Pulling everything every time doesn't scale.` },
      do: [{ flow: 'req', label: 'GET /payments', count: 4, gap: 220, tone: 'err' }, { state: 'api', s: 'err' }, { metric: 'calls', v: '40,000', tone: 'err' }, { metric: 'rows', v: '4,000,000', tone: 'err' }] },
    { title: { en: 'Incremental with a watermark' }, short: { en: 'Watermark' },
      say: { en: `Instead, store a watermark: the latest updated-at value you've already pulled. Each run asks only for payments updated since that time, then saves the new watermark after a successful load. Forty thousand calls become five.` },
      do: [{ state: 'api', s: '' }, { show: ['state', 'st'] }, { flow: 'st', label: '11-22 18:00', tone: 'read' }, { flow: 'req', label: '?updated_since=18:00', delay: 900 },
        { rows: 'tLog', set: [{ c: ['GET ?updated_since=18:00', '200 · 100 rows'], t: 'new' }], mark: [0] }, { metric: 'calls', v: '5', tone: 'ok' }, { metric: 'rows', v: '470', tone: 'ok' }] },
    { title: { en: 'Pagination' }, short: { en: 'Pages' },
      say: { en: `Four hundred seventy payments don't fit in one response. The API returns a hundred and a next-page cursor. The job keeps calling with that cursor until there's no next page. Prefer cursors over page numbers: if new rows arrive while you page, numbered pages skip or repeat rows.` },
      do: [{ show: ['state', 'st'] }, { flow: 'req', label: 'cursor=abc', count: 5, gap: 380 },
        { rows: 'tLog', set: [['page 1', '100 rows · next=abc'], ['page 2 (abc)', '100 rows · next=def'], ['page 3 (def)', '100 rows · next=ghi'], ['page 4 (ghi)', '100 rows · next=jkl'], { c: ['page 5 (jkl)', '70 rows · next=null ✓'], t: 'new' }], mark: [4] }] },
    { title: { en: 'Rate limits and retries' }, short: { en: 'Rate limits' },
      say: { en: `Page three comes back with status four twenty nine: too many requests. A good job doesn't crash. It waits, using the retry-after header or exponential backoff, and tries again. Five hundred errors get retried too, but four hundred one means your token is wrong, and retrying won't help.` },
      do: [{ show: ['state', 'st'] }, { flow: 'req', label: '429 Too Many Requests', tone: 'err', reverse: true }, { state: 'job', s: 'warn' }, { metric: 'status', v: { en: 'waiting 30 s' }, tone: 'warn' },
        { rows: 'tLog', set: [['page 3', '429 · Retry-After: 30'], { c: ['wait 30 s, retry page 3', '200 · 100 rows'], t: 'new' }, { c: ['5xx, no Retry-After', 'wait random(0, 2ⁿ s): full jitter'], t: 'hot' }, ['401 Unauthorized', 'stop + alert (no retry)']], mark: [1, 2] }] },
    { title: { en: 'Late updates: overlap and dedupe' }, short: { en: 'Overlap' },
      say: { en: `Real APIs are messy: a refund can update a payment from yesterday, and records can appear a few minutes after their timestamp. So each run looks back an extra hour before the watermark, and downstream we keep only the latest version of each payment id. Overlap plus dedupe means nothing is missed and nothing is double counted.` },
      do: [{ show: ['state', 'st'] }, { state: 'job', s: '' }, { flow: 'st', label: '18:00 − 1 h', tone: 'read' }, { metric: 'status', v: { en: 'ok' }, tone: 'ok' },
        { rows: 'tLog', set: [['window', '17:00 → now (1 h overlap)'], { c: ['payment P-9 seen twice', 'keep latest by updated_at'], t: 'hot' }] }] },
    { title: { en: 'Land raw, keep secrets out of code' }, short: { en: 'Land + secrets' },
      say: { en: `Land each response as raw JSON, exactly as received, in a folder partitioned by ingestion time. If the provider adds a field, nothing breaks, and you can always reprocess. And the API token lives in a secrets manager, never in the code or in Git.` },
      do: [{ show: ['state', 'st', 'lake', 'land', 'vault', 'sec'] }, { flow: 'sec', tone: 'ok', label: 'token' }, { flow: 'land', label: 'ingested_at=2026-11-22/19', count: 2, delay: 800 }, { state: 'lake', s: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Pull incrementally with a watermark you save only after success. Follow cursors, respect rate limits with backoff, retry only errors that can succeed. Overlap the window and dedupe on the id. Land raw JSON, and keep tokens in a secrets manager.` },
      do: [{ show: ['state', 'st', 'lake', 'land', 'vault', 'sec'] }, { flow: 'req', count: 2 }, { flow: 'land', delay: 900 }] }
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

/* ============ 3. Change data capture ============ */
DE_LESSONS.push({
  id: 'cdc', module: 'pipelines', order: 3, icon: 'log', view: 'iso',
  title: { en: 'Change data capture (CDC)' },
  level: 'Intermediate', minutes: 8, tags: ['debezium', 'wal', 'binlog', 'kafka', 'replication slot', 'outbox', 'merge'],
  metrics: [
    { id: 'meth', label: { en: 'Method' }, v: '—' },
    { id: 'del', label: { en: 'Deletes captured' }, v: '—' },
    { id: 'lag', label: { en: 'Freshness' }, v: '—' },
    { id: 'load', label: { en: 'Load on source' }, v: '—' }
  ],
  nodes: [
    { id: 'app', gx: 0, gy: 0.4, label: 'Order service', sub: 'writes rows', icon: 'app', tone: 'user' },
    { id: 'pg', gx: 1.7, gy: 0.4, label: 'Postgres', sub: 'source of truth', icon: 'db', tone: 'store', size: 1.1 },
    { id: 'poll', gx: 3.4, gy: -0.7, label: 'Nightly query', sub: 'updated_at > last', icon: 'clock', tone: 'proc' },
    { id: 'wal', gx: 1.7, gy: 2, label: 'WAL', sub: 'write-ahead log', icon: 'log', tone: 'store', hidden: true },
    { id: 'dbz', gx: 3.4, gy: 2, label: 'Debezium', sub: 'Kafka Connect', icon: 'gear', tone: 'proc', hidden: true },
    { id: 'kafka', gx: 5.1, gy: 2, label: 'Kafka topic', sub: 'db.orders', icon: 'queue', tone: 'stream', hidden: true },
    { id: 'sink', gx: 6.8, gy: 2, label: 'Lakehouse table', sub: 'MERGE by id', icon: 'layers', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'app', to: 'pg', tone: 'write' },
    { id: 'eP', from: 'pg', to: 'poll', tone: 'read', route: 'yx' },
    { id: 'eW', from: 'pg', to: 'wal', tone: 'write', hidden: true },
    { id: 'eD', from: 'wal', to: 'dbz', tone: 'write', hidden: true, label: 'logical decoding' },
    { id: 'eK', from: 'dbz', to: 'kafka', tone: 'write', hidden: true },
    { id: 'eS', from: 'kafka', to: 'sink', tone: 'write', hidden: true }
  ],
  tables: [
    { id: 'tEv', dock: 'tr', w: 440, title: 'change events', sub: 'in log order', cols: ['lsn', 'op', 'id', 'before → after'], rows: [], empty: 'no events yet', hidden: true }
  ],
  steps: [
    { title: { en: 'Keep a copy in sync' }, short: { en: 'Goal' },
      say: { en: `We want the analytics platform to hold an up-to-date copy of the orders table. Orders are inserted, updated as they move through statuses, and sometimes deleted, all day long. How do we capture every change without hurting the production database?` },
      do: [{ flow: 'e1', label: 'INSERT' }, { flow: 'e1', label: 'UPDATE', delay: 500 }, { flow: 'e1', label: 'DELETE', delay: 1000, tone: 'err' }] },
    { title: { en: 'Option 1: query by timestamp' }, short: { en: 'Polling' },
      say: { en: `The simple approach: every night, select rows whose updated-at is newer than last time. It works, it's easy, but it has three blind spots.` },
      do: [{ flow: 'eP', tone: 'read', label: 'changed rows', reverse: true, dur: 1800 }, { metric: 'meth', v: { en: 'query-based' } }, { metric: 'lag', v: '24 h', tone: 'warn' }, { metric: 'load', v: { en: 'scans' }, tone: 'warn' }] },
    { title: { en: 'Blind spots of polling' }, short: { en: 'Blind spots' },
      say: { en: `First, a deleted row is simply gone, so the query never sees it. Second, if an order changes four times between runs, you only see the last state, so you can't measure how long each status took. Third, it trusts every developer to always update updated-at.` },
      do: [{ state: 'poll', s: 'err' }, { metric: 'del', v: { en: 'missed' }, tone: 'err' }, { label: 'poll', text: 'Nightly query', sub: 'deletes invisible · in-between states lost' }] },
    { title: { en: 'Every database keeps a log' }, short: { en: 'The log' },
      say: { en: `Every serious database writes each change to a transaction log before applying it. In Postgres it's the write-ahead log, in MySQL the binlog. That log already contains every insert, update and delete, in commit order.` },
      do: [{ state: 'poll', s: '' }, { hide: ['poll', 'eP'] }, { show: ['wal', 'eW'] }, { flow: 'e1', label: 'UPDATE' }, { flow: 'eW', label: 'log record', delay: 900 }] },
    { title: { en: 'Log-based CDC with Debezium' }, short: { en: 'Debezium' },
      say: { en: `Log-based CDC reads that log the way a replica would. Debezium turns each log record into a change event with the operation, the row before, and the row after. Deletes are captured, every intermediate status is captured, and the source barely notices.` },
      do: [{ hide: ['poll', 'eP'] }, { show: ['wal', 'eW', 'dbz', 'eD', 'tEv'] }, { flow: 'eD', label: 'decode', count: 3 },
        { rows: 'tEv', set: [{ c: ['0/1A0', 'c', '101', '∅ → placed'], t: 'new' }, { c: ['0/1B4', 'u', '101', 'placed → picked_up'], t: 'hot' }, { c: ['0/1C8', 'd', '102', 'placed → ∅'], t: 'bad' }], mark: [0, 1, 2] },
        { metric: 'meth', v: { en: 'log-based' } }, { metric: 'del', v: { en: 'captured' }, tone: 'ok' }, { metric: 'load', v: { en: 'minimal' }, tone: 'ok' }] },
    { title: { en: 'Ordered events in Kafka' }, short: { en: 'Kafka' },
      say: { en: `Events go to a Kafka topic, keyed by order id. The same key always lands in the same partition, so all changes to order one oh one are consumed in exactly the order they happened.` },
      do: [{ hide: ['poll', 'eP'] }, { show: ['wal', 'eW', 'dbz', 'eD', 'tEv', 'kafka', 'eK'] }, { flow: 'eK', label: 'key=101', count: 2 }, { flow: 'eK', label: 'key=102', delay: 800, tone: 'err' }, { metric: 'lag', v: { en: 'seconds' }, tone: 'ok' }] },
    { title: { en: 'A delete becomes an event plus a tombstone' }, short: { en: 'Tombstone' },
      say: { en: `Deletes need one more message. Debezium sends the delete event, then a tombstone with the same key and an empty value. When Kafka compacts the topic, that tombstone lets it drop every older message for order one oh two.` },
      do: [{ hide: ['poll', 'eP'] }, { show: ['wal', 'eW', 'dbz', 'eD', 'tEv', 'kafka', 'eK'] },
        { rows: 'tEv', set: [['0/1A0', 'c', '101', '∅ → placed'], ['0/1B4', 'u', '101', 'placed → picked_up'], { c: ['0/1C8', 'd', '102', 'placed → ∅'], t: 'bad' }, { c: ['—', 'tombstone', '102', 'key 102, value null'], t: 'hot' }], mark: [2, 3] },
        { flow: 'eK', label: 'key=102 · value=null', tone: 'err' }, { label: 'kafka', text: 'Kafka topic', sub: 'compaction drops all of key 102' }] },
    { title: { en: 'Apply changes with MERGE' }, short: { en: 'Apply' },
      say: { en: `A sink job applies the events to a lakehouse table with MERGE: insert if new, update if it exists, delete when the operation is d. The raw events can also be kept as an append-only history in bronze.` },
      do: [{ hide: ['poll', 'eP'] }, { show: ['wal', 'eW', 'dbz', 'eD', 'tEv', 'kafka', 'eK', 'sink', 'eS'] }, { flow: 'eS', label: 'MERGE', count: 3 }, { state: 'sink', s: 'ok' }, { label: 'kafka', text: 'Kafka topic', sub: 'db.orders' }] },
    { title: { en: 'Snapshot first, and watch the slot' }, short: { en: 'Operations' },
      say: { en: `On day one the log doesn't have old history, so Debezium first takes a consistent snapshot, then streams from the exact log position where it ended. And watch out: if the connector stops, Postgres keeps the log for it, and the database disk can fill up. Monitor replication slot lag.` },
      do: [{ hide: ['poll', 'eP'] }, { show: ['wal', 'eW', 'dbz', 'eD', 'tEv', 'kafka', 'eK', 'sink', 'eS'] }, { state: 'dbz', s: 'err' }, { state: 'wal', s: 'warn' }, { label: 'wal', text: 'WAL', sub: 'connector down: log piles up, disk fills' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Use log-based CDC when you need deletes, every intermediate change, or low latency, without loading the source. Query-based pulls are fine for small tables that only grow. Key events by primary key, make the sink idempotent, and monitor slot lag.` },
      do: [{ hide: ['poll', 'eP'] }, { show: ['wal', 'eW', 'dbz', 'eD', 'tEv', 'kafka', 'eK', 'sink', 'eS'] }, { flow: 'eD' }, { flow: 'eK', delay: 600 }, { flow: 'eS', delay: 1200 }] }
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

/* ============ 4. Medallion ============ */
DE_LESSONS.push({
  id: 'medallion', module: 'pipelines', order: 4, icon: 'layers', view: 'iso',
  title: { en: 'Medallion architecture' },
  level: 'Intermediate', minutes: 8, tags: ['bronze', 'silver', 'gold', 'lakehouse', 'pdpl', 'gdpr', 'replay', 'quarantine'],
  metrics: [
    { id: 'layer', label: { en: 'Layer' }, v: '—' },
    { id: 'rows', label: { en: 'Rows' }, v: '—' },
    { id: 'quar', label: { en: 'Quarantined' }, v: '0' }
  ],
  zones: [
    { id: 'zB', gx: 2, gy: 0, gw: 1, gh: 2.4, label: 'Bronze', tone: 'bronze' },
    { id: 'zS', gx: 3.6, gy: 0, gw: 1, gh: 3.2, label: 'Silver', tone: 'silver', hidden: true },
    { id: 'zG', gx: 5.2, gy: 0, gw: 1, gh: 2.4, label: 'Gold', tone: 'gold', hidden: true }
  ],
  nodes: [
    { id: 's1', gx: 0, gy: 0, label: 'Orders (CDC)', sub: 'events', icon: 'db', tone: 'src' },
    { id: 's2', gx: 0, gy: 1, label: 'App clicks', sub: 'Kafka', icon: 'stream', tone: 'src' },
    { id: 's3', gx: 0, gy: 2, label: 'Partner CSV', sub: 'daily file', icon: 'file', tone: 'src' },
    { id: 'nB', gx: 2, gy: 1, label: 'orders_raw', sub: 'append-only', icon: 'bucket', tone: 'store', size: 1.1 },
    { id: 'nS', gx: 3.6, gy: 1, label: 'orders', sub: 'clean · current', icon: 'filter', tone: 'proc', size: 1.1, hidden: true },
    { id: 'nQ', gx: 3.6, gy: 2.4, label: 'quarantine', sub: 'bad rows + reason', icon: 'alert', tone: 'stream', hidden: true },
    { id: 'nG', gx: 5.2, gy: 1, label: 'daily_revenue', sub: 'for finance', icon: 'chart', tone: 'serve', size: 1.1, hidden: true },
    { id: 'bi', gx: 6.9, gy: 1, label: 'Dashboards · ML', sub: 'consumers', icon: 'users', tone: 'user', hidden: true }
  ],
  edges: [
    { id: 'i1', from: 's1', to: 'nB', tone: 'write' },
    { id: 'i2', from: 's2', to: 'nB', tone: 'write' },
    { id: 'i3', from: 's3', to: 'nB', tone: 'write' },
    { id: 'bs', from: 'nB', to: 'nS', tone: 'write', hidden: true },
    { id: 'bq', from: 'nB', to: 'nQ', tone: 'err', hidden: true },
    { id: 'sg', from: 'nS', to: 'nG', tone: 'write', hidden: true },
    { id: 'gb', from: 'nG', to: 'bi', tone: 'read', hidden: true }
  ],
  tables: [
    { id: 'tB', dock: 'tr', title: 'bronze.orders_raw', cols: ['op', 'id', 'status', 'amt'], rows: [], empty: 'nothing landed yet' },
    { id: 'tS', dock: 'br', title: 'silver.orders', cols: ['id', 'status', 'amount'], rows: [], hidden: true }
  ],
  steps: [
    { title: { en: 'Three layers of trust' }, short: { en: 'Layers' },
      say: { en: `The medallion architecture organizes a lakehouse into three layers: bronze, silver and gold. Each one is more refined and more trusted than the one before, and data only flows forward.` },
      do: [{ focus: ['nB', 's1', 's2', 's3', 'zB'] }] },
    { title: { en: 'Bronze: land everything as is' }, short: { en: 'Bronze' },
      say: { en: `Bronze stores data exactly as it arrived: CDC events, click JSON, partner files. Nothing is fixed. We only add metadata like load time and source file. Duplicates and bad values stay, on purpose.` },
      do: [{ flow: 'i1', count: 3, gap: 300 }, { flow: 'i2', count: 2, delay: 200 }, { flow: 'i3', delay: 400 },
        { rows: 'tB', set: [['c', '101', 'placed', '74'], ['u', '101', 'delivered', '74'], ['u', '101', 'delivered', '74'], ['c', '102', 'placed', '52'], ['d', '102', '', ''], ['c', '103', 'placed', 'abc']], mark: [0, 1, 2, 3, 4, 5] },
        { metric: 'layer', v: 'Bronze' }, { metric: 'rows', v: { en: '6 events' } }] },
    { title: { en: 'Raw is sacred' }, short: { en: 'Append-only' },
      say: { en: `Bronze is append-only and never edited. That's its superpower: if a bug is found later, or a new question appears, you replay everything from bronze. If you can replay it, you can fix anything.` },
      do: [{ state: 'nB', s: 'ok' }, { label: 'nB', text: 'orders_raw', sub: 'append-only: never UPDATE, replay from it' }] },
    { title: { en: 'Silver: never trust the source' }, short: { en: 'Clean' },
      say: { en: `Silver cleans: it casts types, standardizes, removes duplicate events and validates. The order with amount A B C fails validation, so it goes to quarantine with the reason, instead of silently breaking a report.` },
      do: [{ show: ['zS', 'nS', 'bs', 'nQ', 'bq'] }, { flow: 'bs', label: 'validate + dedupe', count: 2 }, { flow: 'bq', label: "amount 'abc'", tone: 'err', delay: 900 },
        { rows: 'tB', set: [['c', '101', 'placed', '74'], ['u', '101', 'delivered', '74'], { c: ['u', '101', 'delivered', '74'], t: 'old' }, ['c', '102', 'placed', '52'], ['d', '102', '', ''], { c: ['c', '103', 'placed', 'abc'], t: 'bad' }] },
        { metric: 'layer', v: 'Silver' }, { metric: 'quar', v: '1', tone: 'warn' }] },
    { title: { en: 'Silver: events become current state' }, short: { en: 'Current state' },
      say: { en: `Bronze has many events per order. Silver turns them into one row per order: the latest event per id wins, and deletes remove the row. Order one oh one is delivered, and one oh two is gone.` },
      do: [{ show: ['zS', 'nS', 'bs', 'nQ', 'bq', 'tS'] }, { rows: 'tS', set: [{ c: ['101', 'delivered', '74.00'], t: 'new' }], mark: [0] }, { metric: 'rows', v: { en: '1 order' } },
        { label: 'nS', text: 'orders', sub: 'latest event per id wins · deletes remove' }] },
    { title: { en: 'Gold: answer business questions' }, short: { en: 'Gold' },
      say: { en: `Gold holds business-ready tables: star schemas, aggregates, ML features, named in business language. Daily revenue for finance. Dashboards and models read gold. And if no person or dashboard uses a gold table, it should not exist.` },
      do: [{ show: ['zS', 'nS', 'bs', 'nQ', 'bq', 'tS', 'zG', 'nG', 'sg', 'bi', 'gb'] }, { flow: 'sg', label: 'aggregate', count: 2 }, { flow: 'gb', tone: 'read', delay: 900, count: 2 }, { metric: 'layer', v: 'Gold' }, { metric: 'rows', v: { en: '1 row / day' } }] },
    { title: { en: 'Bug found? Replay' }, short: { en: 'Replay' },
      say: { en: `Suppose silver had a bug and counted cancelled orders as revenue for a whole month. Fix the logic, rebuild silver and gold from bronze for that month, and the numbers are exactly right again.` },
      do: [{ show: ['zS', 'nS', 'bs', 'nQ', 'bq', 'tS', 'zG', 'nG', 'sg', 'bi', 'gb'] }, { state: 'nS', s: 'err' }, { flow: 'bs', label: 'replay Nov', count: 3, dur: 1200 }, { flow: 'sg', label: 'rebuild', delay: 1600 }, { state: 'nG', s: 'ok' }] },
    { title: { en: 'The one exception: privacy deletes' }, short: { en: 'PDPL' },
      say: { en: `There's one exception to never editing bronze: privacy laws, like the Saudi PDPL and GDPR. When a customer asks to be deleted, their personal data must go from every layer, bronze included. Either delete and rewrite the files, or use crypto-shredding: encrypt each person's data with their own key, and destroy the key.` },
      do: [{ show: ['zS', 'nS', 'bs', 'nQ', 'bq', 'tS', 'zG', 'nG', 'sg', 'bi', 'gb'] }, { state: 'nB', s: 'warn' }, { label: 'nB', text: 'orders_raw', sub: 'privacy delete: rewrite files or destroy key' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Bronze is raw and sacred. Silver never trusts the source: validate, deduplicate, quarantine. Gold answers business questions and every gold table has a consumer. Data flows forward only, and privacy deletes reach every layer.` },
      do: [{ show: ['zS', 'nS', 'bs', 'nQ', 'bq', 'tS', 'zG', 'nG', 'sg', 'bi', 'gb'] }, { state: 'nB', s: 'ok' }, { state: 'nS', s: 'ok' }, { state: 'nG', s: 'ok' }, { flow: 'bs' }, { flow: 'sg', delay: 700 }, { flow: 'gb', tone: 'read', delay: 1400 }] }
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

/* ============ 5. Idempotency and backfills ============ */
DE_LESSONS.push({
  id: 'idempotency', module: 'pipelines', order: 5, icon: 'check', view: 'iso',
  title: { en: 'Idempotency and backfills' },
  level: 'Intermediate', minutes: 6, tags: ['retry', 'overwrite', 'merge', 'partition', 'backfill', 'logical date', 'exactly once'],
  metrics: [
    { id: 'runs', label: { en: 'Runs for 11-22' }, v: '0' },
    { id: 'rev', label: { en: 'Revenue 11-22' }, v: '—' },
    { id: 'ok', label: { en: 'Correct?' }, v: '—' }
  ],
  nodes: [
    { id: 'sch', gx: 0, gy: 1, label: 'Scheduler', sub: 'daily 02:00', icon: 'clock', tone: 'user' },
    { id: 'job', gx: 1.8, gy: 1, label: 'daily_sales', sub: 'run_date = 11-22', icon: 'gear', tone: 'proc', size: 1.1 },
    { id: 'src', gx: 1.8, gy: 2.6, label: 'silver.orders', sub: 'source', icon: 'db', tone: 'store' },
    { id: 'tgt', gx: 3.8, gy: 1, label: 'fact_daily_sales', sub: 'partitioned by day', icon: 'table', tone: 'serve', size: 1.1 }
  ],
  edges: [
    { id: 'e1', from: 'sch', to: 'job', tone: 'base', label: 'trigger' },
    { id: 'e2', from: 'src', to: 'job', tone: 'read' },
    { id: 'e3', from: 'job', to: 'tgt', tone: 'write' }
  ],
  tables: [
    { id: 'tT', dock: 'tr', title: 'fact_daily_sales', cols: ['day', 'order', 'SAR'], rows: [['11-21', '0991', '70'], ['11-21', '0992', '40']] }
  ],
  steps: [
    { title: { en: 'Jobs fail and get retried' }, short: { en: 'Retries' },
      say: { en: `Every pipeline eventually fails halfway: a network blip, a killed container, a timeout. The scheduler retries it. The question is whether the retry makes things right, or quietly makes them worse.` },
      do: [{ flow: 'e1', label: 'run 11-22', tone: 'read' }, { label: 'src', text: 'silver.orders', sub: '11-22: 3 orders, 300 SAR' }] },
    { title: { en: 'A naive job appends' }, short: { en: 'Append' },
      say: { en: `Our naive job reads yesterday's orders and appends them with insert. The first run writes two of three rows, then the container is killed.` },
      do: [{ flow: 'e2', tone: 'read', count: 2 }, { flow: 'e3', count: 2, delay: 800 }, { state: 'job', s: 'err' },
        { rows: 'tT', set: [['11-21', '0991', '70'], ['11-21', '0992', '40'], { c: ['11-22', '1001', '120'], t: 'new' }, { c: ['11-22', '1002', '80'], t: 'new' }], mark: [2, 3] },
        { metric: 'runs', v: { en: '1 (failed)' }, tone: 'err' }, { metric: 'rev', v: '200', tone: 'warn' }] },
    { title: { en: 'The retry duplicates data' }, short: { en: 'Duplicates' },
      say: { en: `The scheduler retries, and the job appends all three rows again. Orders one thousand and one and one thousand and two now appear twice, and revenue is inflated. No error anywhere. The dashboard is simply wrong.` },
      do: [{ state: 'job', s: '' }, { flow: 'e1', label: 'retry', tone: 'read' }, { flow: 'e3', count: 3, delay: 600 },
        { rows: 'tT', set: [['11-21', '0991', '70'], ['11-21', '0992', '40'], { c: ['11-22', '1001', '120'], t: 'bad' }, { c: ['11-22', '1002', '80'], t: 'bad' }, ['11-22', '1001', '120'], ['11-22', '1002', '80'], ['11-22', '1003', '100']], mark: [4, 5, 6] },
        { metric: 'runs', v: '2' }, { metric: 'rev', v: '500', tone: 'err' }, { metric: 'ok', v: { en: 'NO' }, tone: 'err' }] },
    { title: { en: 'Idempotent: safe to repeat' }, short: { en: 'Definition' },
      say: { en: `An idempotent pipeline gives the same result whether it runs once or ten times. The trick: each run owns a clear slice of the output, and replaces that whole slice instead of adding to it.` },
      do: [{ focus: ['job', 'tgt', 'tT'] }, { label: 'job', text: 'daily_sales', sub: 'run twice = run once' }] },
    { title: { en: 'Pattern 1: overwrite the partition' }, short: { en: 'Overwrite' },
      say: { en: `The simplest pattern: each run owns one day. It deletes that day and inserts the fresh result in one transaction, or overwrites just that partition. Run it twice, and the day is replaced twice with the same three rows.` },
      do: [{ flow: 'e2', tone: 'read', count: 3 }, { flow: 'e3', label: 'overwrite 11-22', delay: 900 },
        { rows: 'tT', set: [['11-21', '0991', '70'], ['11-21', '0992', '40'], { c: ['11-22', '1001', '120'], t: 'new' }, { c: ['11-22', '1002', '80'], t: 'new' }, { c: ['11-22', '1003', '100'], t: 'new' }], mark: [2, 3, 4] },
        { metric: 'rev', v: '300', tone: 'ok' }, { metric: 'ok', v: { en: 'YES' }, tone: 'ok' }] },
    { title: { en: 'Spark: static overwrite can wipe the whole table' }, short: { en: 'Overwrite mode' },
      say: { en: `In Spark, one setting decides how much an overwrite replaces. In static mode, writing just the twenty second can wipe the twenty first and every other day. With dynamic partition overwrite, only days in the new data are replaced.` },
      do: [{ rows: 'tT', set: [{ c: ['11-21', '0991', '70'], t: 'del' }, { c: ['11-21', '0992', '40'], t: 'del' }, ['11-22', '1001', '120'], ['11-22', '1002', '80'], ['11-22', '1003', '100'], { c: ['dynamic mode', 'replaces 11-22 only', '11-21 kept'], t: 'new' }], mark: [0, 1, 5] },
        { label: 'tgt', text: 'fact_daily_sales', sub: 'static overwrite: every day wiped' }, { state: 'tgt', s: 'err' }, { metric: 'ok', v: { en: '11-21 lost (static)' }, tone: 'err' }] },
    { title: { en: 'Pattern 2: MERGE on a key' }, short: { en: 'MERGE' },
      say: { en: `When output isn't neatly partitioned, MERGE, or upsert, on a unique key like order id. Existing rows are updated, new rows inserted. Replaying the same input leaves the table unchanged.` },
      do: [{ flow: 'e3', label: 'MERGE ON order_id', count: 2 }, { metric: 'runs', v: '3' }, { metric: 'rev', v: '300', tone: 'ok' }, { metric: 'ok', v: { en: 'YES' }, tone: 'ok' },
        { state: 'tgt', s: '' }, { label: 'tgt', text: 'fact_daily_sales', sub: 'partitioned by day' },
        { rows: 'tT', set: [['11-21', '0991', '70'], ['11-21', '0992', '40'], ['11-22', '1001', '120'], ['11-22', '1002', '80'], ['11-22', '1003', '100']] }] },
    { title: { en: 'Use the logical date, never now()' }, short: { en: 'Logical date' },
      say: { en: `An idempotent job must also be deterministic. It processes the run date the scheduler gives it, not the current time. A job filtering by now minus one day produces different results when it's retried tomorrow.` },
      do: [{ state: 'job', s: 'hot' }, { label: 'job', text: 'daily_sales', sub: 'WHERE day = run_date ✓ · now() − 1 ✗' }] },
    { title: { en: 'Backfills become safe' }, short: { en: 'Backfill' },
      say: { en: `Once each run owns its date and overwrites it, backfills are easy. Need to recompute ninety days after a logic fix? Trigger ninety runs, even in parallel. Each one replaces only its own partition.` },
      do: [{ state: 'job', s: '' }, { flow: 'e1', label: '11-01', tone: 'read' }, { flow: 'e1', label: '11-02', tone: 'read', delay: 350 }, { flow: 'e1', label: '11-03', tone: 'read', delay: 700 },
        { rows: 'tT', set: [{ c: ['11-01', '…', 'rebuilt'], t: 'new' }, { c: ['11-02', '…', 'rebuilt'], t: 'new' }, { c: ['11-03', '…', 'rebuilt'], t: 'new' }, ['…', '…', '…'], ['11-22', '1001', '120']], mark: [0, 1, 2] },
        { label: 'sch', text: 'Scheduler', sub: 'backfill: 90 dates, 1 run each' }, { label: 'job', text: 'daily_sales', sub: 'each run replaces its own day' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Every pipeline must be idempotent. Give each run a slice it owns, usually a date partition. Overwrite or merge, never blindly append, and parameterize by the logical date. Then retries and backfills stop being scary.` },
      do: [{ state: 'job', s: 'ok' }, { flow: 'e2', tone: 'read' }, { flow: 'e3', delay: 700 }] }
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

/* ============ 6. Orchestration ============ */
DE_LESSONS.push({
  id: 'orchestration', module: 'pipelines', order: 6, icon: 'dag', view: 'iso',
  title: { en: 'Orchestration with DAGs' },
  level: 'Intermediate', minutes: 6, tags: ['airflow', 'airflow 3', 'dagster', 'prefect', 'scheduler', 'retry', 'deadline alerts', 'sensor', 'assets'],
  metrics: [
    { id: 'run', label: { en: 'DAG run' }, v: '—' },
    { id: 'state', label: { en: 'Status' }, v: '—' },
    { id: 'retries', label: { en: 'Retries' }, v: '0' }
  ],
  nodes: [
    { id: 'ex1', gx: 0, gy: 0, label: 'extract_orders', sub: 'Postgres', icon: 'db', tone: 'src' },
    { id: 'ex2', gx: 0, gy: 2, label: 'extract_drivers', sub: 'HR API', icon: 'api', tone: 'src' },
    { id: 'dim', gx: 1.8, gy: 2, label: 'build dim_driver', sub: 'SCD2', icon: 'table', tone: 'proc' },
    { id: 'fact', gx: 3.4, gy: 1, label: 'build fact_orders', sub: 'needs both', icon: 'table', tone: 'proc', size: 1.1 },
    { id: 'dq', gx: 5, gy: 1, label: 'quality checks', sub: 'gate', icon: 'shield', tone: 'serve' },
    { id: 'pub', gx: 6.6, gy: 1, label: 'refresh dashboard', sub: 'publish', icon: 'chart', tone: 'user' }
  ],
  edges: [
    { id: 'a', from: 'ex1', to: 'fact', tone: 'base' },
    { id: 'b', from: 'ex2', to: 'dim', tone: 'base' },
    { id: 'c', from: 'dim', to: 'fact', tone: 'base' },
    { id: 'd', from: 'fact', to: 'dq', tone: 'base' },
    { id: 'e', from: 'dq', to: 'pub', tone: 'base' }
  ],
  tables: [
    { id: 'tA3', dock: 'tr', w: 470, title: 'Airflow 2 → Airflow 3', cols: ['Airflow 2', 'Airflow 3'], hidden: true,
      rows: [['SubDAGs', 'gone: TaskGroups'], ['SLAs', 'gone: Deadline Alerts'], ['execution_date', 'gone: logical_date'], ['Datasets', 'Assets'], ['catchup: True', 'catchup: False'], ['bare cron: interval', 'bare cron: run time']] }
  ],
  steps: [
    { title: { en: 'A pipeline is many tasks' }, short: { en: 'Tasks' },
      say: { en: `A real pipeline is many tasks that depend on each other. The fact table needs fresh orders and a fresh driver dimension. The dashboard should refresh only after quality checks pass. A cron job can't express any of this.` },
      do: [{ focus: ['ex1', 'ex2', 'dim', 'fact', 'dq', 'pub'] }] },
    { title: { en: 'Dependencies form a DAG' }, short: { en: 'DAG' },
      say: { en: `Orchestrators like Airflow, Dagster and Prefect describe the pipeline as a DAG, a directed acyclic graph. Directed, because arrows go from upstream to downstream. Acyclic, because there are no loops, so there's always a valid order.` },
      do: [{ flow: 'a', tone: 'muted' }, { flow: 'b', tone: 'muted' }, { flow: 'c', tone: 'muted', delay: 400 }, { flow: 'd', tone: 'muted', delay: 800 }, { flow: 'e', tone: 'muted', delay: 1200 }] },
    { title: { en: 'A run for one logical date' }, short: { en: 'Run' },
      say: { en: `At two in the morning, the scheduler creates a run for yesterday's date. Tasks with no upstream start first, in parallel: both extracts run at the same time.` },
      do: [{ state: 'ex1', s: 'hot' }, { state: 'ex2', s: 'hot' }, { metric: 'run', v: 'ds = 2026-11-22' }, { metric: 'state', v: { en: 'running' } }] },
    { title: { en: 'Downstream waits' }, short: { en: 'Waiting' },
      say: { en: `Extract orders succeeds, but the fact can't start yet: it also needs the driver dimension. The orchestrator starts a task only when all its parents have succeeded.` },
      do: [{ state: 'ex1', s: 'ok' }, { state: 'ex2', s: 'hot' }, { flow: 'a', tone: 'ok', label: 'success' }, { label: 'fact', text: 'build fact_orders', sub: 'waiting: 1 of 2 parents done' }] },
    { title: { en: 'Retries with backoff' }, short: { en: 'Retry' },
      say: { en: `The HR API times out. Instead of failing the whole night, the task retries automatically, waiting longer each time. That's exponential backoff. The second attempt succeeds.` },
      do: [{ state: 'ex1', s: 'ok' }, { state: 'ex2', s: 'err' }, { metric: 'retries', v: '1', tone: 'warn' }, { label: 'ex2', text: 'extract_drivers', sub: 'timeout → retry in 2, 4, 8 min' }] },
    { title: { en: 'Quality checks are a gate' }, short: { en: 'Gate' },
      say: { en: `The dimension and fact build. Then quality checks run: row counts, null keys, duplicates, revenue in the expected range. Tonight revenue is down ninety two percent, so the publish task does not run. Yesterday's correct dashboard stays up, and the team gets an alert.` },
      do: [{ state: 'ex1', s: 'ok' }, { state: 'ex2', s: 'ok' }, { flow: 'b', tone: 'ok' }, { state: 'dim', s: 'ok' }, { flow: 'c', tone: 'ok', delay: 700 }, { state: 'fact', s: 'ok' }, { flow: 'd', tone: 'ok', delay: 1300 }, { state: 'dq', s: 'err' }, { state: 'pub', s: 'warn' },
        { metric: 'state', v: { en: 'failed: dq' }, tone: 'err' }, { label: 'dq', text: 'quality checks', sub: 'revenue −92% vs last week: stop' }] },
    { title: { en: 'Fix, then rerun the failed part' }, short: { en: 'Rerun' },
      say: { en: `After the fix, the engineer clears the failed task. The orchestrator reruns it and everything downstream. Because tasks are idempotent, rerunning only the failed part is safe.` },
      do: [{ state: 'ex1', s: 'ok' }, { state: 'ex2', s: 'ok' }, { state: 'dim', s: 'ok' }, { state: 'fact', s: 'ok' }, { state: 'dq', s: 'ok' }, { flow: 'e', tone: 'ok' }, { state: 'pub', s: 'ok' }, { metric: 'state', v: { en: 'success' }, tone: 'ok' }] },
    { title: { en: 'Airflow 3 changed the textbook answers' }, short: { en: 'Airflow 3' },
      say: { en: `Airflow three changed answers many blogs still give. SubDAGs, SLAs and execution date are gone, datasets became assets, and catch up is off by default. A bare cron now stamps each run with its trigger time.` },
      do: [{ show: ['tA3'] }, { focus: ['tA3'] },
        { rows: 'tA3', set: [{ c: ['SubDAGs', 'gone: TaskGroups'], t: 'bad' }, { c: ['SLAs', 'gone: Deadline Alerts'], t: 'bad' }, { c: ['execution_date', 'gone: logical_date'], t: 'bad' }, { c: ['Datasets', 'Assets'], t: 'new' }, { c: ['catchup: True', 'catchup: False'], t: 'new' }, { c: ['bare cron: interval', 'bare cron: run time'], t: 'hot' }], mark: [0, 1, 2, 5] },
        { metric: 'run', v: 'Airflow 3.4' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Model the pipeline as a DAG of small idempotent tasks, parameterized by the logical date. Retry transient errors with backoff, alert on real failures, and gate publishing with quality checks. The orchestrator coordinates; heavy compute runs in the warehouse or Spark.` },
      do: [{ flow: 'a' }, { flow: 'b' }, { flow: 'c', delay: 400 }, { flow: 'd', delay: 800 }, { flow: 'e', delay: 1200 }, { hide: ['tA3'] }, { metric: 'run', v: 'ds = 2026-11-22' }] }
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

/* ============ 7. dbt ============ */
DE_LESSONS.push({
  id: 'dbt', module: 'pipelines', order: 7, icon: 'dag', view: 'iso',
  title: { en: 'dbt: transformations as code' },
  level: 'Intermediate', minutes: 7, tags: ['dbt', 'ref', 'tests', 'incremental', 'staging', 'marts', 'lineage', 'ci'],
  metrics: [
    { id: 'models', label: { en: 'Models' }, v: '—' },
    { id: 'tests', label: { en: 'Tests' }, v: '—' },
    { id: 'build', label: { en: 'Build' }, v: '—' }
  ],
  nodes: [
    { id: 'src', gx: 0, gy: 1, label: 'raw.orders', sub: 'source', icon: 'bucket', tone: 'src' },
    { id: 'stg', gx: 1.6, gy: 1, label: 'stg_orders', sub: 'rename · cast', icon: 'filter', tone: 'proc' },
    { id: 'pay', gx: 1.6, gy: 2.5, label: 'stg_payments', sub: 'staging', icon: 'filter', tone: 'proc', hidden: true },
    { id: 'int', gx: 3.2, gy: 1.75, label: 'int_orders_paid', sub: 'joins', icon: 'layers', tone: 'proc', hidden: true },
    { id: 'mart', gx: 4.8, gy: 1.75, label: 'fct_orders', sub: 'mart', icon: 'table', tone: 'serve', size: 1.1, hidden: true },
    { id: 'git', gx: 1.6, gy: -0.5, label: 'Git + CI', sub: 'pull request', icon: 'api', tone: 'user', hidden: true },
    { id: 'tst', gx: 4.8, gy: 3.2, label: 'tests', sub: 'unique · not_null', icon: 'shield', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'src', to: 'stg', tone: 'read' },
    { id: 'e2', from: 'stg', to: 'int', tone: 'write', hidden: true },
    { id: 'e3', from: 'pay', to: 'int', tone: 'write', hidden: true },
    { id: 'e4', from: 'int', to: 'mart', tone: 'write', hidden: true },
    { id: 'e5', from: 'mart', to: 'tst', tone: 'ok', hidden: true },
    { id: 'e6', from: 'git', to: 'stg', tone: 'muted', hidden: true, dashed: true }
  ],
  tables: [
    { id: 'tC', dock: 'tr', w: 440, title: 'models/…', cols: ['code'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'From SQL chaos to code' }, short: { en: 'The problem' },
      say: { en: `Many teams start with hundreds of SQL scripts run in a fixed order by hand, copied between files, never tested. Nobody knows what breaks if a column changes. dbt turns those transformations into a real software project.` },
      do: [{ focus: ['src', 'stg'] }] },
    { title: { en: 'A model is a SELECT' }, short: { en: 'Models' },
      say: { en: `In dbt, each model is one file with one select statement. dbt wraps it in create view or create table for you. The staging model just renames and casts the raw columns, one to one with the source.` },
      do: [{ flow: 'e1', label: 'select', count: 2 }, { metric: 'models', v: '1' },
        { rows: 'tC', set: [['-- stg_orders.sql'], ["select id as order_id,"], ["       cast(amount as numeric(10,2)) as amount,"], ["       lower(trim(city)) as city"], ["from {{ source('app', 'orders') }}"]] }] },
    { title: { en: 'ref() builds the DAG' }, short: { en: 'ref()' },
      say: { en: `Models reference each other with ref. From those references dbt builds the dependency graph and runs models in the right order: staging first, then the join, then the mart. You never write the order by hand.` },
      do: [{ show: ['pay', 'int', 'mart', 'e2', 'e3', 'e4'] }, { flow: 'e2', count: 2 }, { flow: 'e3', count: 2, delay: 200 }, { flow: 'e4', delay: 1100 }, { metric: 'models', v: '4' },
        { rows: 'tC', set: [['-- int_orders_paid.sql'], ["select o.*, p.paid_amount"], ["from {{ ref('stg_orders') }} o"], ["join {{ ref('stg_payments') }} p using (order_id)"]] }] },
    { title: { en: 'Layers with naming rules' }, short: { en: 'Layers' },
      say: { en: `Good dbt projects follow layers: staging models, prefixed s t g, clean one source each. Intermediate models, prefixed int, combine them. Marts, like f c t and dim, are what the business reads. It maps nicely onto bronze, silver and gold.` },
      do: [{ show: ['pay', 'int', 'mart', 'e2', 'e3', 'e4'] }, { focus: ['stg', 'pay', 'int', 'mart'] }, { note: 'mart', text: { en: 'stg_ → int_ → fct_ / dim_' } }] },
    { title: { en: 'Tests catch bad data and bad code' }, short: { en: 'Tests' },
      say: { en: `You declare tests next to the models: order id is unique and not null, status is one of the accepted values, every driver key exists in the driver dimension. dbt build runs models and tests together, and a failed test stops everything downstream.` },
      do: [{ show: ['pay', 'int', 'mart', 'e2', 'e3', 'e4', 'tst', 'e5'] }, { flow: 'e5', tone: 'ok', label: 'unique(order_id)' }, { metric: 'tests', v: { en: '12 passed' }, tone: 'ok' },
        { rows: 'tC', set: [['columns:'], ['  - name: order_id'], ['    data_tests: [unique, not_null]'], ['  - name: status'], ["    data_tests: [{accepted_values: {values: ['placed','delivered','cancelled']}}]"]] }] },
    { title: { en: 'Every change goes through CI' }, short: { en: 'CI' },
      say: { en: `Because it's code, every change is a pull request. CI builds only the changed models and everything downstream in a temporary schema, runs the tests, and blocks the merge if anything fails. Broken SQL never reaches production dashboards.` },
      do: [{ show: ['pay', 'int', 'mart', 'e2', 'e3', 'e4', 'tst', 'e5', 'git', 'e6'] }, { flow: 'e6', tone: 'muted', label: 'PR #214' }, { state: 'git', s: 'ok' }, { metric: 'build', v: 'state:modified+', tone: 'ok' }] },
    { title: { en: 'Incremental models' }, short: { en: 'Incremental' },
      say: { en: `For big tables, an incremental model processes only new rows each run, using an is incremental filter, and merges them on a unique key. A full refresh rebuilds everything when you need it. Docs and lineage are generated automatically from the same code.` },
      do: [{ show: ['pay', 'int', 'mart', 'e2', 'e3', 'e4', 'tst', 'e5', 'git', 'e6'] }, { flow: 'e4', label: 'new rows only' },
        { rows: 'tC', set: [["{{ config(materialized='incremental', unique_key='order_id') }}"], ['select * from {{ ref(\'int_orders_paid\') }}'], ['{% if is_incremental() %}'], ["where updated_at >= (select max(updated_at) - interval '3 days' from {{ this }})"], ['{% endif %}'], ['-- 3-day lookback: late rows are caught, merge dedupes them']] }] },
    { title: { en: 'Five incremental strategies' }, short: { en: 'Strategies' },
      say: { en: `Incremental has five strategies. Append only inserts. Merge updates or inserts on the unique key. Delete plus insert swaps matching keys. Insert overwrite replaces whole partitions, and microbatch processes event time batches in parallel, with a lookback for late rows.` },
      do: [{ rows: 'tC', set: [['append: insert only (duplicates possible)'], ['merge: update or insert on unique_key'], ['delete+insert: delete matching keys, then insert'], ['insert_overwrite: replace whole partitions'], { c: ['microbatch: event_time batches, parallel, with lookback'], t: 'new' }, ['-- BigQuery: merge, insert_overwrite, microbatch only'], ['-- Postgres: no insert_overwrite']], mark: [4] },
        { label: 'mart', text: 'fct_orders', sub: "incremental_strategy='microbatch'" }, { flow: 'e4', label: 'one day per batch' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `One model, one select. Connect models with ref, never hard-coded table names. Layer them staging, intermediate, marts. Test keys and accepted values, run everything through CI, and use incremental models when tables get big.` },
      do: [{ show: ['pay', 'int', 'mart', 'e2', 'e3', 'e4', 'tst', 'e5', 'git', 'e6'] }, { flow: 'e1' }, { flow: 'e2', delay: 500 }, { flow: 'e4', delay: 1000 }, { flow: 'e5', tone: 'ok', delay: 1500 }, { label: 'mart', text: 'fct_orders', sub: 'mart' }] }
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
