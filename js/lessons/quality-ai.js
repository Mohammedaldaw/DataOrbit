window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 06 · Quality and AI. Isometric lessons, English. */

/* ============ 1. Data quality and contracts ============ */
DE_LESSONS.push({
  id: 'data-quality', module: 'quality', order: 1, icon: 'shield', view: 'iso',
  title: { en: 'Data quality and contracts' },
  level: 'Intermediate', minutes: 7, tags: ['dbt tests', 'great expectations', 'soda', 'data contract', 'freshness', 'volume', 'lineage', 'observability'],
  metrics: [
    { id: 'pass', label: { en: 'Checks passing' }, v: '—' },
    { id: 'pub', label: { en: 'Published' }, v: '—' },
    { id: 'trust', label: { en: 'CFO trust' }, v: { en: 'high' }, tone: 'ok' }
  ],
  nodes: [
    { id: 'src', gx: 0, gy: 0, label: 'Orders service', sub: 'producer team', icon: 'app', tone: 'src' },
    { id: 'silver', gx: 1.7, gy: 0, label: 'silver.orders', sub: 'new load', icon: 'table', tone: 'proc' },
    { id: 'chk', gx: 3.4, gy: 0, label: 'Quality checks', sub: 'after every load', icon: 'shield', tone: 'serve', size: 1.1 },
    { id: 'gold', gx: 5.1, gy: 0, label: 'gold.revenue', sub: 'CFO dashboard', icon: 'chart', tone: 'user' },
    { id: 'quar', gx: 3.4, gy: 1.7, label: 'Quarantine', sub: 'bad rows + reason', icon: 'alert', tone: 'store', hidden: true },
    { id: 'alert', gx: 5.1, gy: 1.7, label: 'On-call alert', sub: 'Slack / Teams', icon: 'alert', tone: 'stream', hidden: true },
    { id: 'contract', gx: 0, gy: 1.7, label: 'Data contract', sub: 'schema + meaning', icon: 'lock', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'src', to: 'silver', tone: 'write' },
    { id: 'e2', from: 'silver', to: 'chk', tone: 'write' },
    { id: 'e3', from: 'chk', to: 'gold', tone: 'write' },
    { id: 'eq', from: 'chk', to: 'quar', tone: 'err', hidden: true },
    { id: 'ea', from: 'chk', to: 'alert', tone: 'err', hidden: true, route: 'yx' },
    { id: 'ec', from: 'contract', to: 'src', tone: 'ok', hidden: true, dashed: true, label: 'CI check' }
  ],
  tables: [
    { id: 'tC', dock: 'tr', w: 440, title: 'check results', sub: 'load of 11-22', cols: ['dimension', 'check', 'result'],
      rows: [['completeness', 'order_id not null', '…'], ['uniqueness', 'order_id unique', '…'], ['validity', 'status in allowed list', '…'], ['consistency', 'driver_key in dim', '…'], ['timeliness', 'loaded before 02:00', '…'], ['accuracy', 'matches provider total', '…']] }
  ],
  steps: [
    { title: { en: 'Bad data is worse than no data' }, short: { en: 'Why' },
      say: { en: `A missing dashboard is annoying. A dashboard with wrong numbers is dangerous: someone makes a decision with it, and once people notice, they stop trusting everything you publish. Data quality means catching problems before a human sees them.` },
      do: [{ focus: ['gold'] }] },
    { title: { en: 'Six dimensions of quality' }, short: { en: 'Dimensions' },
      say: { en: `Quality has six dimensions. Completeness: required values exist. Uniqueness: no duplicate keys. Validity: values follow the rules. Consistency: tables agree with each other. Timeliness: data arrives on time. Accuracy: values match reality.` },
      do: [{ focus: ['tC', 'chk'] }] },
    { title: { en: 'Test every load' }, short: { en: 'Run checks' },
      say: { en: `After every load, checks run automatically, written as dbt tests, Great Expectations or Soda checks. Tonight one fails: two hundred fourteen duplicate order ids, because the source retried a batch.` },
      do: [{ flow: 'e1', count: 2 }, { flow: 'e2', count: 2, delay: 900 }, { state: 'chk', s: 'hot' },
        { rows: 'tC', set: [['completeness', 'order_id not null', 'pass'], { c: ['uniqueness', 'order_id unique', 'FAIL: 214'], t: 'bad' }, ['validity', 'allowed status', 'pass'], ['consistency', 'driver_key in dim', 'pass'], ['timeliness', 'before 02:00', 'pass'], ['accuracy', 'matches provider', 'pass']], mark: [1] },
        { metric: 'pass', v: '5 / 6', tone: 'warn' }] },
    { title: { en: 'Block, or warn' }, short: { en: 'Severity' },
      say: { en: `Each check has a severity. Errors block: the pipeline stops before gold, so the CFO keeps seeing yesterday's correct numbers. Warnings let data through but notify the team. Duplicate keys inflate revenue, so this one is an error.` },
      do: [{ state: 'chk', s: 'err' }, { show: ['alert', 'ea'] }, { flow: 'ea', tone: 'err', label: 'uniqueness failed' }, { state: 'gold', s: 'warn' }, { metric: 'pub', v: { en: 'blocked' }, tone: 'err' }, { metric: 'trust', v: { en: 'protected' }, tone: 'ok' }] },
    { title: { en: 'Quarantine instead of all-or-nothing' }, short: { en: 'Quarantine' },
      say: { en: `Blocking everything for a few bad rows can be too strict. A common pattern: bad rows go to a quarantine table with the failed rule, and good rows continue. Here we keep the first copy of each duplicate and publish.` },
      do: [{ show: ['quar', 'eq', 'alert', 'ea'] }, { flow: 'eq', tone: 'err', label: '214 dupes', count: 2 }, { flow: 'e3', label: 'clean rows', delay: 900, count: 2 }, { state: 'chk', s: 'ok' }, { state: 'gold', s: 'ok' }, { metric: 'pub', v: { en: 'yes (clean)' }, tone: 'ok' }] },
    { title: { en: 'Tests catch known failures; monitors catch the rest' }, short: { en: 'Monitors' },
      say: { en: `Some problems pass every rule. A new app release broke order tracking, and only ten percent of usual orders arrived. Every row is valid. Only a volume check, comparing today with past weeks, catches it.` },
      do: [{ show: ['quar', 'eq', 'alert', 'ea'] }, { flow: 'ea', tone: 'err', label: 'volume −90%' }, { state: 'chk', s: 'err' },
        { rows: 'tC', set: [['completeness', 'order_id not null', 'pass'], ['uniqueness', 'order_id unique', 'pass'], ['validity', 'allowed status', 'pass'], ['consistency', 'driver_key in dim', 'pass'], ['timeliness', 'before 02:00', 'pass'], ['accuracy', 'matches provider', 'pass'], { c: ['volume (monitor)', '±30% of 4 weeks', 'FAIL: −90%'], t: 'bad' }], mark: [6] }] },
    { title: { en: 'Data contracts: fix it upstream' }, short: { en: 'Contracts' },
      say: { en: `The best fix is upstream. A data contract is an agreement between the producing team and the data team: the schema, the meaning of each field, and quality promises, stored as code. If a developer renames status, their own CI fails before the change ever reaches production.` },
      do: [{ show: ['quar', 'eq', 'alert', 'ea', 'contract', 'ec'] }, { state: 'chk', s: 'ok' }, { flow: 'ec', tone: 'ok', label: 'schema check' }, { state: 'src', s: 'ok' }, { label: 'contract', text: 'Data contract', sub: 'breaking change: producer\'s CI fails' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Never trust source data. Test every load on all six dimensions, block publishing on critical failures, quarantine bad rows, alert with context, and push quality upstream with data contracts.` },
      do: [{ show: ['contract', 'ec'] }, { state: 'gold', s: 'ok' }, { flow: 'e1' }, { flow: 'e2', delay: 600 }, { flow: 'e3', delay: 1200 }] }
  ],
  deep: [
    { h: 'Checks you should always have', body: `<ul><li>Primary key unique and not null.</li><li>Foreign keys exist in their dimensions.</li><li>Accepted values for enums.</li><li>Ranges (amount ≥ 0, no future dates).</li><li>Freshness: max(loaded_at) within SLA.</li><li>Volume vs recent history.</li><li>Reconciliation: totals match the source system.</li></ul>
      <pre><code>models:
  - name: fct_orders
    columns:
      - name: order_id
        data_tests: [unique, not_null]
      - name: status
        data_tests:
          - accepted_values: {values: ['placed', 'delivered', 'cancelled']}
      - name: driver_key
        data_tests:
          - relationships: {to: ref('dim_driver'), field: driver_key}</code></pre>` },
    { h: 'When to stop, warn or quarantine', body: `<table><tr><th>Failure</th><th>Response</th><th>Why</th></tr>
      <tr><td>Duplicate keys or broken joins on a finance table</td><td>Error: stop before gold</td><td>A wrong total is worse than yesterday's total</td></tr>
      <tr><td>A few rows with invalid values in a large load</td><td>Quarantine those rows, publish the rest, alert</td><td>One bad row shouldn't block everyone</td></tr>
      <tr><td>Volume or freshness looks odd but rows are valid</td><td>Warn and investigate; stop if it's a board-level number</td><td>Could be a real business change (a holiday)</td></tr>
      <tr><td>A new optional column appears</td><td>Warn only</td><td>Additive changes rarely break consumers</td></tr>
      <tr><td>A producer renames or drops a column</td><td>Fail in their CI via a data contract</td><td>Cheapest to fix before it ships</td></tr></table>` },
    { h: 'Tools', body: `<table><tr><th>Need</th><th>Tools</th></tr><tr><td>Rule tests</td><td>dbt tests, Great Expectations, Soda, Deequ</td></tr><tr><td>Anomaly / observability</td><td>Elementary, Monte Carlo, Bigeye</td></tr><tr><td>Lineage / catalog</td><td>OpenLineage, DataHub, OpenMetadata, Unity Catalog, Purview</td></tr><tr><td>Contracts</td><td>dbt model contracts, schema registry, Data Contract Specification</td></tr></table>
      <p>Great Expectations is now <b>GX Core</b> (1.x); the 0.18 line is legacy, so older tutorials use names that changed.</p>` },
    { h: 'Tests vs monitors, contracts and SLOs', body: `<table><tr><th></th><th>Tests</th><th>Monitors (observability)</th></tr>
      <tr><td>Catch</td><td>Known failures you wrote a rule for</td><td>Unknown failures: nobody predicted them</td></tr>
      <tr><td>Examples</td><td>unique, not_null, accepted values, reconciliation</td><td>Freshness, volume, schema changes, distribution shifts, lineage impact</td></tr>
      <tr><td>Run</td><td>In the pipeline, can block publishing</td><td>Continuously on the tables, alert with context</td></tr></table>
      <ul><li><b>The six dimensions</b> (DAMA UK): completeness, uniqueness, validity, consistency, timeliness, accuracy. Volume is not a dimension; it is a monitor signal.</li>
      <li><b>Where to test:</b> on arrival (schema, freshness), after each transformation (keys, joins), before publishing (business rules, reconciliation).</li>
      <li><b>Data contracts</b> are owned by the producer and checked in their CI. The Open Data Contract Standard (ODCS) is an emerging spec for writing them.</li>
      <li><b>Data SLOs:</b> agree targets such as "orders table fresh by 02:30 on 99% of days" and track them like service SLOs.</li></ul>` }
  ],
  quiz: [
    { q: 'Every row is valid but only 10% of usual rows arrived. Which check catches it?', a: ['not_null', 'accepted_values', 'Volume vs history', 'unique'], c: 2, why: 'Row rules pass; only volume comparison reveals it.' },
    { q: 'A critical uniqueness test fails. What protects the CFO dashboard?', a: ['Publish anyway', 'Block publish (or quarantine) and alert', 'Delete the dashboard', 'Ignore'], c: 1, why: 'Severity-based gating.' },
    { q: 'Main idea of a data contract?', a: ['A legal NDA', 'An agreed, versioned schema and meaning enforced in the producer\'s CI', 'A backup', 'A dashboard SLA'], c: 1, why: 'Shift quality left.' },
    { q: 'Which is NOT one of the six data quality dimensions?', a: ['Accuracy', 'Timeliness', 'Volume', 'Uniqueness'], c: 2, why: 'The six are completeness, uniqueness, validity, consistency, timeliness and accuracy; volume is a monitor signal.' },
    { q: 'Test vs monitor in one line?', a: ['They are the same', 'Tests catch failures you predicted; monitors catch the ones you didn\'t', 'Monitors only run in CI', 'Tests only run in production'], c: 1, why: 'Known-unknowns vs unknown-unknowns.' }
  ],
  rules: ['<b>Never trust source data.</b>', '<b>Block on critical, warn on the rest.</b>', '<b>Quarantine bad rows with the reason.</b>', '<b>Monitor volume and freshness.</b>', '<b>Shift left with data contracts.</b>'],
  interview: 'I test every load for completeness, uniqueness, validity, consistency, timeliness and accuracy, and monitor volume and freshness for the failures no rule predicts. Critical failures block publishing, bad rows go to quarantine with a reason, alerts carry lineage context, and data contracts in the producer\'s CI catch breaking changes upstream.'
});

/* ============ 2. Governance, security and privacy ============ */
DE_LESSONS.push({
  id: 'governance-security', module: 'quality', order: 2, icon: 'lock', view: 'iso',
  title: { en: 'Governance, security and privacy' },
  level: 'Intermediate', minutes: 8, tags: ['pii', 'pdpl', 'masking', 'rbac', 'row level security', 'catalog', 'audit', 'data residency', 'encryption'],
  metrics: [
    { id: 'pii', label: { en: 'PII columns found' }, v: '?' },
    { id: 'access', label: { en: 'Who sees phone numbers' }, v: { en: 'everyone' }, tone: 'err' }
  ],
  nodes: [
    { id: 'raw', gx: 0, gy: 1, label: 'customers', sub: 'name · phone · national ID', icon: 'table', tone: 'store', size: 1.1 },
    { id: 'cat', gx: 1.8, gy: 0, label: 'Catalog', sub: 'classify + tag PII', icon: 'search', tone: 'proc', hidden: true },
    { id: 'pol', gx: 1.8, gy: 1.8, label: 'Access policies', sub: 'masking · row filters', icon: 'shield', tone: 'serve', size: 1.1, hidden: true },
    { id: 'an', gx: 3.8, gy: 1, label: 'Analyst role', sub: 'masked data', icon: 'chart', tone: 'user' },
    { id: 'sup', gx: 3.8, gy: 2.6, label: 'Support role', sub: 'full phone', icon: 'users', tone: 'user', hidden: true },
    { id: 'aud', gx: 1.8, gy: 3.3, label: 'Audit log', sub: 'who read what', icon: 'log', tone: 'stream', hidden: true }
  ],
  edges: [
    { id: 'direct', from: 'raw', to: 'an', tone: 'err', label: 'SELECT *' },
    { id: 'c1', from: 'raw', to: 'cat', tone: 'muted', hidden: true, route: 'yx' },
    { id: 'p1', from: 'raw', to: 'pol', tone: 'read', hidden: true, route: 'yx' },
    { id: 'p2', from: 'pol', to: 'an', tone: 'ok', hidden: true },
    { id: 'p3', from: 'pol', to: 'sup', tone: 'ok', hidden: true },
    { id: 'a1', from: 'pol', to: 'aud', tone: 'muted', hidden: true }
  ],
  tables: [
    { id: 'tV', dock: 'tr', w: 440, title: 'what the analyst sees', cols: ['name', 'phone', 'national_id', 'city'], rows: [['Sara A.', '0551112233', '1098765432', 'Riyadh'], ['Omar K.', '0559001100', '1023344556', 'Jeddah']] },
    { id: 'tM', dock: 'tr', w: 470, title: "Sara's phone, protected four ways", cols: ['method', 'stored or shown', 'who can get the value back'], hidden: true,
      rows: [['masking', '055*****33 (on read)', 'roles the policy allows'], ['encryption', '0x9f3a… (at rest)', 'holders of the key'], ['tokenization', 'tok_8d21', 'only the token vault'], ['unsalted hash', 'sha256 of the phone', 'anyone who hashes guesses: use HMAC']] }
  ],
  steps: [
    { title: { en: 'Personal data is everywhere' }, short: { en: 'The risk' },
      say: { en: `The customers table holds names, phone numbers and national ID numbers. Today, any analyst can run select star and see all of it. Under the Saudi Personal Data Protection Law, that's a real risk: personal data must be protected, used for clear purposes, and deleted when no longer needed.` },
      do: [{ flow: 'direct', tone: 'err', label: 'SELECT *', count: 2 }, { state: 'raw', s: 'err' }, { focus: ['raw', 'an', 'direct', 'tV'] }] },
    { title: { en: 'Know what you have: classify' }, short: { en: 'Classify' },
      say: { en: `You can't protect what you haven't found. A data catalog, like Microsoft Purview, Unity Catalog or DataHub, scans tables and tags columns: this is a phone number, this is a national ID. Tags then drive every policy automatically.` },
      do: [{ show: ['cat', 'c1'] }, { state: 'raw', s: '' }, { flow: 'c1', tone: 'muted', label: 'scan' }, { metric: 'pii', v: '3', tone: 'warn' }, { label: 'cat', text: 'Catalog', sub: 'name, phone → PII · national_id → PII:high' }] },
    { title: { en: 'Least privilege, through roles' }, short: { en: 'Roles' },
      say: { en: `Grant access to roles, never to individual people, and give each role the minimum it needs. Analysts need trends, not phone numbers. Support agents need the phone to call a customer about a late order.` },
      do: [{ show: ['cat', 'c1', 'pol', 'p1', 'p2', 'sup', 'p3'] }, { hide: ['direct'] }, { flow: 'p1', tone: 'read' }, { flow: 'p2', tone: 'ok', delay: 800 }, { flow: 'p3', tone: 'ok', delay: 1000 }] },
    { title: { en: 'Dynamic masking' }, short: { en: 'Masking' },
      say: { en: `A masking policy is attached to the PII tag. When an analyst queries, the phone shows as zero five five, stars, two two three three, and the national ID is fully hidden. The support role sees the real phone. Same table, different views, no copies.` },
      do: [{ show: ['cat', 'c1', 'pol', 'p1', 'p2', 'sup', 'p3'] }, { hide: ['direct'] }, { flow: 'p2', tone: 'ok', label: 'masked' }, { state: 'pol', s: 'ok' },
        { rows: 'tV', set: [{ c: ['Sara A.', '055*****33', '••••••••••', 'Riyadh'], t: 'new' }, { c: ['Omar K.', '055*****00', '••••••••••', 'Jeddah'], t: 'new' }], mark: [0, 1] }, { metric: 'access', v: { en: 'support only' }, tone: 'ok' }] },
    { title: { en: 'Masking, encryption, tokenization, hashing' }, short: { en: 'Four ways' },
      say: { en: `Masking isn't the only way to hide a phone. Encryption scrambles it at rest, for key holders only. Tokenization swaps it for a token a vault can reverse. And an unsalted hash is guessable, so we use a keyed HMAC.` },
      do: [{ hide: ['tV'] }, { show: ['tM'] }, { focus: ['tM', 'pol'] },
        { rows: 'tM', set: [['masking', '055*****33 (on read)', 'roles the policy allows'], { c: ['encryption', '0x9f3a… (at rest)', 'holders of the key'], t: 'new' }, { c: ['tokenization', 'tok_8d21', 'only the token vault'], t: 'new' }, { c: ['unsalted hash', 'sha256 of the phone', 'anyone who hashes guesses: use HMAC'], t: 'bad' }], mark: [1, 2, 3] }] },
    { title: { en: 'Row-level security' }, short: { en: 'Row filters' },
      say: { en: `Row-level security filters rows, not columns. The Jeddah operations team only sees Jeddah orders; the Riyadh team only sees Riyadh. One table, one policy, and nobody maintains separate copies per city.` },
      do: [{ show: ['cat', 'c1', 'pol', 'p1', 'p2', 'sup', 'p3', 'tV'] }, { hide: ['direct'] }, { flow: 'p2', tone: 'ok', label: "city = 'Riyadh'" },
        { rows: 'tV', set: [{ c: ['Sara A.', '055*****33', '••••••••••', 'Riyadh'], t: 'new' }] }, { hide: ['tM'] }] },
    { title: { en: 'Encrypt, audit, and keep it local' }, short: { en: 'Audit' },
      say: { en: `Encrypt data at rest and in transit, with keys in a key vault. Keep an audit log of who queried which sensitive columns, and review it. And for regulated data, keep it in a cloud region inside the Kingdom, which many Saudi organizations require for data residency.` },
      do: [{ show: ['cat', 'c1', 'pol', 'p1', 'p2', 'sup', 'p3', 'aud', 'a1'] }, { hide: ['direct'] }, { flow: 'a1', tone: 'muted', label: 'who · what · when', count: 2 }, { state: 'aud', s: 'ok' }] },
    { title: { en: 'Retention and deletion' }, short: { en: 'Retention' },
      say: { en: `Governance also means not keeping data forever. Define how long each dataset is kept, delete it after that, and handle a customer's deletion request across every layer and backup, as you saw in the medallion lesson.` },
      do: [{ show: ['cat', 'c1', 'pol', 'p1', 'p2', 'sup', 'p3', 'aud', 'a1'] }, { hide: ['direct'] }, { label: 'raw', text: 'customers', sub: 'retention: 2 years · deletes reach all layers' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Classify first, then protect with policies tied to tags. Give access to roles with least privilege, mask columns and filter rows instead of copying data, encrypt, audit, keep regulated data in the right region, and delete what you no longer need.` },
      do: [{ show: ['cat', 'c1', 'pol', 'p1', 'p2', 'sup', 'p3', 'aud', 'a1'] }, { hide: ['direct'] }, { flow: 'p1', tone: 'read' }, { flow: 'p2', tone: 'ok', delay: 800 }, { flow: 'p3', tone: 'ok', delay: 900 }] }
  ],
  deep: [
    { h: 'Controls at a glance', body: `<table><tr><th>Control</th><th>Protects against</th><th>Example</th></tr><tr><td>Classification + tags</td><td>Unknown sensitive data</td><td>Purview / Unity Catalog scanners</td></tr><tr><td>RBAC, least privilege</td><td>Over-broad access</td><td>analyst, support, finance roles</td></tr><tr><td>Column masking</td><td>Exposure of PII fields</td><td>Snowflake masking policies, Databricks column masks</td></tr><tr><td>Row-level security</td><td>Seeing other teams' rows</td><td>Row access policies, Power BI RLS</td></tr><tr><td>Encryption + key vault</td><td>Stolen disks/backups</td><td>Customer-managed keys</td></tr><tr><td>Audit logs</td><td>Undetected misuse</td><td>Access history review</td></tr><tr><td>Retention / deletion</td><td>Keeping data too long</td><td>Lifecycle + deletion workflows</td></tr></table>` },
    { h: 'A masking policy (Snowflake)', body: `<pre><code>CREATE MASKING POLICY phone_mask AS (val STRING) RETURNS STRING -&gt;
  CASE WHEN IS_ROLE_IN_SESSION('SUPPORT') THEN val
       ELSE CONCAT(LEFT(val, 3), '*****', RIGHT(val, 2)) END;

ALTER TAG pii_phone SET MASKING POLICY phone_mask;   -- every column tagged pii_phone is masked</code></pre>` },
    { h: 'RBAC vs ABAC, and privacy engineering', body: `<ul><li><b>RBAC vs ABAC:</b> role-based access grants by role; attribute-based access decides from tags on the data and attributes of the user. Databricks recommends ABAC policies on governed tags at scale (row filters and column masks are SQL UDFs), and table owners can't override them.</li>
      <li><b>Pseudonymized data is still personal data:</b> an unsalted SHA-256 of an email or phone can be reversed by hashing a list of candidates. Use HMAC with a secret key, or tokenization.</li>
      <li><b>Static vs dynamic masking:</b> static masking writes a masked copy (for dev and test); dynamic masking hides values at query time from the real table.</li>
      <li><b>Envelope encryption:</b> data keys encrypt the data; a master key in a KMS encrypts the data keys.</li>
      <li><b>Crypto-shredding:</b> encrypt each person's data with their own key and delete the key to make every copy unreadable, including backups.</li>
      <li><b>Right to be forgotten in a lake:</b> GDPR Article 17 asks for erasure "without undue delay". Delete in every layer, then physically remove old files: Delta keeps deleted rows in old files until VACUUM (7-day default retention, not automatic; with deletion vectors run REORG … APPLY (PURGE) first); Iceberg needs snapshot expiry.</li>
      <li><b>Lineage:</b> OpenLineage models datasets, jobs and runs with facets (Marquez is the reference implementation). Column-level lineage tells you which dashboards a PII column reaches.</li></ul>` }
  ],
  quiz: [
    { q: 'Analysts need order trends but not phone numbers. Best approach?', a: ['Make a copy without the column', 'A masking policy on the PII tag for the analyst role', 'Trust analysts', 'Delete phones'], c: 1, why: 'One table, policy-driven views, no copies to keep in sync.' },
    { q: 'Grant access to…', a: ['Individual people', 'Roles with least privilege', 'Everyone, then revoke', 'Only admins'], c: 1, why: 'Roles are auditable and maintainable.' },
    { q: 'What should drive which columns get masked?', a: ['Column names guessed by hand', 'Classification tags from the catalog', 'Table size', 'Random'], c: 1, why: 'Tags scale and apply automatically.' },
    { q: 'Is SHA-256 of a customer\'s email anonymous?', a: ['Yes', 'No: anyone with a list of emails can hash and match; use HMAC or tokenization', 'Only if stored in Parquet', 'Only in the EU'], c: 1, why: 'Unsalted hashes are pseudonymous at best and reversible by guessing.' },
    { q: 'You ran DELETE for a customer on a Delta table. Are they gone from storage?', a: ['Yes', 'Not until old files are removed by VACUUM after the retention period', 'Only after OPTIMIZE', 'Only in the catalog'], c: 1, why: 'Old table versions still hold the rows until VACUUM.' }
  ],
  rules: ['<b>Classify and tag first.</b>', '<b>Roles + least privilege.</b>', '<b>Mask columns, filter rows — don\'t copy.</b>', '<b>Encrypt, audit, keep regulated data in-region.</b>', '<b>Retention and deletion by design.</b>'],
  interview: 'I start by classifying data in a catalog and tagging PII, then attach masking and row-access policies to those tags, grant access to roles with least privilege, encrypt with managed keys, audit sensitive access, keep regulated data in the required region, and enforce retention and deletion — in line with PDPL.'
});

/* ============ 3. MCP and AI agents ============ */
DE_LESSONS.push({
  id: 'mcp-ai', module: 'quality', order: 3, icon: 'bot', view: 'iso',
  title: { en: 'MCP and AI agents for data' },
  level: 'Intermediate', minutes: 7, tags: ['mcp', 'model context protocol', 'claude', 'agent', 'tools', 'guardrails'],
  metrics: [
    { id: 'tools', label: { en: 'Tools discovered' }, v: '0' },
    { id: 'calls', label: { en: 'Tool calls' }, v: '0' },
    { id: 'perm', label: { en: 'Permissions' }, v: '—' }
  ],
  zones: [{ id: 'zM', gx: 3.4, gy: -0.1, gw: 1, gh: 3.4, label: 'MCP servers', tone: 'proc', hidden: true }],
  nodes: [
    { id: 'you', gx: 0, gy: 1.4, label: 'You', sub: 'data engineer', icon: 'user', tone: 'user' },
    { id: 'ai', gx: 1.7, gy: 1.4, label: 'Claude', sub: 'MCP client', icon: 'bot', tone: 'stream', size: 1.1 },
    { id: 'mW', gx: 3.4, gy: 0.2, label: 'Warehouse MCP', sub: 'run_query · list_tables', icon: 'db', tone: 'proc', hidden: true },
    { id: 'mA', gx: 3.4, gy: 1.4, label: 'Airflow MCP', sub: 'dag_runs · task_logs', icon: 'dag', tone: 'proc', hidden: true },
    { id: 'mG', gx: 3.4, gy: 2.6, label: 'GitHub MCP', sub: 'search_code · open_pr', icon: 'api', tone: 'proc', hidden: true },
    { id: 'wh', gx: 5.2, gy: 0.2, label: 'Snowflake', sub: 'read-only role', icon: 'layers', tone: 'serve', hidden: true },
    { id: 'af', gx: 5.2, gy: 1.4, label: 'Airflow', sub: 'prod', icon: 'gear', tone: 'serve', hidden: true },
    { id: 'gh', gx: 5.2, gy: 2.6, label: 'dbt repo', sub: 'git', icon: 'folder', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'q', from: 'you', to: 'ai', tone: 'write' },
    { id: 'cW', from: 'ai', to: 'mW', tone: 'read', hidden: true },
    { id: 'cA', from: 'ai', to: 'mA', tone: 'read', hidden: true },
    { id: 'cG', from: 'ai', to: 'mG', tone: 'read', hidden: true },
    { id: 'sW', from: 'mW', to: 'wh', tone: 'read', hidden: true },
    { id: 'sA', from: 'mA', to: 'af', tone: 'read', hidden: true },
    { id: 'sG', from: 'mG', to: 'gh', tone: 'read', hidden: true }
  ],
  steps: [
    { title: { en: 'Smart, but blind' }, short: { en: 'The gap' },
      say: { en: `An AI model can write SQL and explain Spark errors. But on its own it can't see your tables, your pipeline runs or your code. Copying and pasting context into a chat doesn't scale, and it leaves the AI guessing.` },
      do: [{ flow: 'q', label: 'Why is the revenue dashboard empty?' }] },
    { title: { en: 'MCP: one standard plug' }, short: { en: 'MCP' },
      say: { en: `The Model Context Protocol, MCP, is an open standard for connecting AI apps to tools and data. The AI app is the client. Each system gets an MCP server that exposes tools the AI can call and resources it can read. Build a server once, and any MCP assistant can use it.` },
      do: [{ show: ['zM', 'mW', 'mA', 'mG', 'wh', 'af', 'gh', 'sW', 'sA', 'sG'] }] },
    { title: { en: 'Discovery' }, short: { en: 'Discover' },
      say: { en: `The client asks each server which tools it offers (tools/list), with names, descriptions and input schemas. Under the 2026-07-28 spec there is no session handshake: every request carries its own protocol version, and the tool list can be cached. Now the model knows it can run a query, read DAG runs and task logs, and search the dbt code.` },
      do: [{ show: ['zM', 'mW', 'mA', 'mG', 'wh', 'af', 'gh', 'sW', 'sA', 'sG', 'cW', 'cA', 'cG'] }, { flow: 'cW', tone: 'muted', label: 'tools/list' }, { flow: 'cA', tone: 'muted', label: 'tools/list', delay: 200 }, { flow: 'cG', tone: 'muted', label: 'tools/list', delay: 400 }, { metric: 'tools', v: '6' }] },
    { title: { en: 'Investigate the pipeline' }, short: { en: 'Airflow' },
      say: { en: `You ask why the revenue dashboard is empty. The agent reads last night's DAG run through the Airflow server: the quality check failed, zero rows loaded for yesterday.` },
      do: [{ show: ['zM', 'mW', 'mA', 'mG', 'wh', 'af', 'gh', 'sW', 'sA', 'sG', 'cW', 'cA', 'cG'] }, { flow: 'cA', label: 'get_dag_runs' }, { flow: 'sA', delay: 1000 }, { flow: 'cA', reverse: true, tone: 'err', label: 'dq failed: 0 rows', delay: 2100 }, { state: 'af', s: 'err' }, { metric: 'calls', v: '1' }] },
    { title: { en: 'Query the warehouse' }, short: { en: 'Warehouse' },
      say: { en: `Next it queries the warehouse through a read-only role: bronze received rows normally, but silver has none for yesterday. So the problem is in the transformation between them.` },
      do: [{ show: ['zM', 'mW', 'mA', 'mG', 'wh', 'af', 'gh', 'sW', 'sA', 'sG', 'cW', 'cA', 'cG'] }, { state: 'af', s: 'err' }, { flow: 'cW', label: 'count by day' }, { flow: 'sW', delay: 1000 }, { flow: 'cW', reverse: true, tone: 'read', label: 'bronze ok · silver 0', delay: 2100 }, { metric: 'calls', v: '2' }, { metric: 'perm', v: { en: 'read-only' }, tone: 'ok' }] },
    { title: { en: 'Find the cause, draft a fix' }, short: { en: 'Code' },
      say: { en: `The agent searches the dbt repository: yesterday's commit renamed order status to status, but the silver model still filters on the old name. It drafts a fix as a pull request and explains its reasoning. You review it, CI runs the tests, and you merge.` },
      do: [{ show: ['zM', 'mW', 'mA', 'mG', 'wh', 'af', 'gh', 'sW', 'sA', 'sG', 'cW', 'cA', 'cG'] }, { flow: 'cG', label: 'search_code' }, { flow: 'sG', delay: 1000 }, { flow: 'cG', reverse: true, tone: 'ok', label: 'draft PR #482', delay: 2100 }, { flow: 'q', reverse: true, tone: 'ok', label: 'review + merge', delay: 2800 }, { state: 'gh', s: 'ok' }, { state: 'af', s: 'ok' }, { metric: 'calls', v: '4' }] },
    { title: { en: 'Guardrails' }, short: { en: 'Guardrails' },
      say: { en: `Treat an agent like a new team member with powerful tools. Least privilege: read-only roles, masked personal data, row and cost limits. Log every tool call, require human approval for writes and deploys, and remember that text inside data or logs can try to instruct the model, so data must never grant permissions.` },
      do: [{ show: ['zM', 'mW', 'mA', 'mG', 'wh', 'af', 'gh', 'sW', 'sA', 'sG', 'cW', 'cA', 'cG'] }, { label: 'mW', text: 'Warehouse MCP', sub: 'read-only · PII masked · row limits · audit log' }, { metric: 'perm', v: { en: 'least privilege' }, tone: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Connect AI to your platform through MCP servers with least-privilege credentials. Let it read, investigate and draft; keep humans approving changes. And invest in documentation and clear models, because an agent is only as good as the context it gets.` },
      do: [{ show: ['zM', 'mW', 'mA', 'mG', 'wh', 'af', 'gh', 'sW', 'sA', 'sG', 'cW', 'cA', 'cG'] }, { flow: 'q' }, { flow: 'cW', delay: 600 }, { flow: 'cA', delay: 800 }, { flow: 'cG', delay: 1000 }] }
  ],
  deep: [
    { h: 'MCP building blocks', body: `<table><tr><th>Concept</th><th>What</th><th>Example</th></tr><tr><td>Host / client</td><td>The AI app</td><td>Claude Desktop, Claude Code, an IDE</td></tr><tr><td>Server</td><td>Exposes one system</td><td>Postgres, Snowflake, BigQuery, Airflow, GitHub, dbt</td></tr><tr><td>Tools</td><td>Callable functions with JSON schemas</td><td>run_query, get_task_logs</td></tr><tr><td>Resources</td><td>Readable context</td><td>Schemas, dbt docs, runbooks</td></tr><tr><td>Prompts</td><td>Reusable templates</td><td>"Investigate failed run"</td></tr></table>` },
    { h: 'When to use MCP, and when not', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>Investigating an incident across the warehouse, Airflow and Git</td><td>An AI agent with read-only MCP servers</td></tr>
      <tr><td>A repeatable, well-defined job (the nightly load)</td><td>A normal pipeline, not an agent: deterministic and cheaper</td></tr>
      <tr><td>Changes to production data or code</td><td>The agent drafts a pull request; a person approves and CI tests</td></tr>
      <tr><td>Tables with personal data</td><td>Masked views behind the MCP server, or no access at all</td></tr></table>` },
    { h: 'Risks to mention', body: `<ul><li>Confident but wrong SQL → tests, semantic layer, review.</li><li>PII sent to a model → masking, approved providers.</li><li>Prompt injection from data/logs → content never grants permissions.</li><li>Over-privileged agents → read-only roles, human approval.</li><li>Runaway cost → quotas and query limits.</li></ul>` },
    { h: 'Tool calling vs MCP, workflows vs agents', body: `<table><tr><th>Pair</th><th>Difference</th></tr>
      <tr><td>Tool calling vs MCP</td><td>Tool calling is a model API feature: the model asks to call a function you described. MCP is a client-server protocol that serves tools, resources and prompts from any system to any MCP host.</td></tr>
      <tr><td>Workflow vs agent</td><td>A workflow follows code paths you wrote (step 1, then step 2). An agent lets the model choose the next step. Anthropic's advice: start with the simplest thing that works, and add agency only when it pays.</td></tr></table>` },
    { h: 'What changed in MCP 2026-07-28', body: `<ul><li><b>Stateless core:</b> the <code>initialize</code> handshake and the session id are gone. Each request carries its protocol version and client capabilities in <code>_meta</code>, so servers scale like ordinary HTTP services.</li>
      <li><b>Cacheable lists:</b> results of <code>tools/list</code>, <code>resources/list</code> and <code>prompts/list</code> carry cache hints (<code>ttlMs</code>, <code>cacheScope</code>).</li>
      <li><b>Deprecated:</b> Roots, Sampling and Logging, under a new deprecation policy.</li>
      <li><b>Security:</b> issuer validation against OAuth mix-up attacks. Prompt injection is still the main risk for data agents (OWASP Top 10 for LLM applications): content an agent reads must never grant it permissions.</li></ul>` }
  ],
  quiz: [
    { q: 'What does an MCP server expose?', a: ['A chat window', 'Tools, resources and prompts for one system', 'Model weights', 'A replica'], c: 1, why: 'A standard interface to one system.' },
    { q: 'Credentials for an investigation agent?', a: ['Admin', 'Read-only with masked PII and limits', 'Your password', 'None'], c: 1, why: 'Least privilege.' },
    { q: 'An agent found a fix. How does it reach production?', a: ['Agent deploys', 'Pull request through review and CI', 'Paste in console', 'Email'], c: 1, why: 'Humans and CI stay in the loop.' },
    { q: 'Does the MCP 2026-07-28 spec still need an initialize handshake per session?', a: ['Yes', 'No: the core is stateless; each request carries its version and capabilities', 'Only for resources', 'Only over stdio'], c: 1, why: 'The handshake and session id were removed.' },
    { q: 'Tool calling vs MCP?', a: ['Same thing', 'Tool calling is the model asking to call a function; MCP is the protocol that serves tools from systems to hosts', 'MCP is a model', 'Tool calling needs MCP'], c: 1, why: 'One is a model API feature, the other a client-server protocol.' }
  ],
  rules: ['<b>Connect AI through MCP servers.</b>', '<b>Least privilege, masked PII, limits, audit.</b>', '<b>Agents read and draft; humans approve.</b>', '<b>Data never grants permissions.</b>'],
  interview: 'MCP is an open protocol that lets AI clients call tools and read context through small servers. I use it so an agent can query the warehouse with a read-only role, read orchestrator runs and search code, then draft fixes as pull requests that humans review — with masking, limits and audit logs.'
});

/* ============ 4. Using AI well as a data engineer ============ */
DE_LESSONS.push({
  id: 'ai-workflow', module: 'quality', order: 4, icon: 'bot', view: 'iso',
  title: { en: 'Using AI well as a data engineer' },
  level: 'Beginner', minutes: 8, tags: ['ai', 'claude code', 'copilot', 'prompting', 'context', 'tests', 'review', 'productivity'],
  metrics: [
    { id: 'speed', label: { en: 'Time to first draft' }, v: '—' },
    { id: 'right', label: { en: 'Correct on first try' }, v: '—' }
  ],
  nodes: [
    { id: 'you', gx: 0, gy: 1.2, label: 'You', sub: 'owner of the result', icon: 'user', tone: 'user', size: 1.05 },
    { id: 'ctx', gx: 1.8, gy: -0.2, label: 'Project context', sub: 'schemas · conventions', icon: 'folder', tone: 'serve', hidden: true },
    { id: 'ai', gx: 1.8, gy: 1.2, label: 'AI assistant', sub: 'Claude Code', icon: 'bot', tone: 'stream', size: 1.15 },
    { id: 'tests', gx: 3.6, gy: 1.2, label: 'Tests + CI', sub: 'must pass', icon: 'shield', tone: 'proc', hidden: true },
    { id: 'rev', gx: 3.6, gy: 2.7, label: 'Your review', sub: 'grain · joins · cost', icon: 'search', tone: 'user', hidden: true },
    { id: 'prod', gx: 5.4, gy: 1.2, label: 'Production', sub: 'dashboards', icon: 'chart', tone: 'serve' }
  ],
  edges: [
    { id: 'ask', from: 'you', to: 'ai', tone: 'write' },
    { id: 'c', from: 'ctx', to: 'ai', tone: 'read', hidden: true },
    { id: 'direct', from: 'ai', to: 'prod', tone: 'err', label: 'paste & ship' },
    { id: 't', from: 'ai', to: 'tests', tone: 'write', hidden: true },
    { id: 'r', from: 'tests', to: 'rev', tone: 'read', hidden: true },
    { id: 'p', from: 'tests', to: 'prod', tone: 'ok', hidden: true }
  ],
  tables: [
    { id: 'tP', dock: 'tr', w: 440, title: 'what you give the AI', cols: ['item'], rows: [['"write a pipeline for orders"']] }
  ],
  steps: [
    { title: { en: 'Fast and wrong is worse than slow' }, short: { en: 'The trap' },
      say: { en: `AI can write a pipeline in two minutes. Ask "write a pipeline for orders", paste the answer, and ship it. It runs. But it invented a column called order total, joined payments without checking the grain, and revenue is doubled. Fast and wrong is worse than slow and right.` },
      do: [{ flow: 'ask', label: '"write a pipeline"' }, { flow: 'direct', tone: 'err', label: 'paste & ship', delay: 900 }, { state: 'prod', s: 'err' }, { metric: 'speed', v: '2 min', tone: 'ok' }, { metric: 'right', v: { en: 'no — revenue ×2' }, tone: 'err' }] },
    { title: { en: 'Give it real context' }, short: { en: 'Context' },
      say: { en: `The AI guessed because it couldn't see anything. Give it real context: the actual table schemas, through MCP or by pointing it at the dbt project, your naming conventions in a file like CLAUDE dot md, and one existing model as an example. Most hallucinated columns disappear.` },
      do: [{ hide: ['direct'] }, { state: 'prod', s: '' }, { show: ['ctx', 'c'] }, { flow: 'c', tone: 'read', label: 'schemas + conventions', count: 2 },
        { rows: 'tP', set: [['real schemas (via MCP / dbt project)'], ['CLAUDE.md: naming, layers, rules'], ['an existing model as an example'], ['the business definition, in words']], mark: [0, 1, 2, 3] }] },
    { title: { en: 'Plan first, then small steps' }, short: { en: 'Plan' },
      say: { en: `Ask for a plan before code: which sources, what grain, which joins, which tests. Correct the plan, it's cheap. Then build one model at a time and run it, instead of a thousand lines at once that nobody can review.` },
      do: [{ hide: ['direct'] }, { show: ['ctx', 'c'] }, { flow: 'ask', label: 'plan first', tone: 'write' }, { flow: 'ask', label: 'step 1 of 4', delay: 1200 }, { label: 'ai', text: 'AI assistant', sub: 'plan: 1 row per order · join payments after GROUP BY' }] },
    { title: { en: 'Tests are the contract' }, short: { en: 'Tests' },
      say: { en: `Let tests decide, not confidence. Ask the AI to write the dbt tests too: unique order id, not null keys, accepted statuses, and a reconciliation that today's revenue matches the source system. If the generated SQL fails them, it doesn't ship.` },
      do: [{ hide: ['direct'] }, { show: ['ctx', 'c', 'tests', 't'] }, { flow: 't', label: 'dbt build', count: 2 }, { state: 'tests', s: 'hot' }, { label: 'tests', text: 'Tests + CI', sub: 'unique · not_null · revenue matches source' }] },
    { title: { en: 'Review it like a junior\'s PR' }, short: { en: 'Review' },
      say: { en: `Then review it like a pull request from a smart junior. Check the grain, joins that can fan out, filters and time zones, nulls, and cost: look at the query plan or bytes scanned. You own the result, not the AI.` },
      do: [{ hide: ['direct'] }, { show: ['ctx', 'c', 'tests', 't', 'rev', 'r', 'p'] }, { state: 'tests', s: 'ok' }, { flow: 'r', tone: 'read', label: 'grain · joins · cost' }, { flow: 'p', tone: 'ok', delay: 1100 }, { state: 'prod', s: 'ok' },
        { metric: 'speed', v: '25 min', tone: 'ok' }, { metric: 'right', v: { en: 'yes' }, tone: 'ok' }] },
    { title: { en: 'Where AI shines' }, short: { en: 'Best uses' },
      say: { en: `Some jobs are perfect for AI: explaining a legacy stored procedure nobody understands, migrating SQL between dialects, writing column documentation, generating tests and edge cases, reading a failed run's logs and pointing at the cause, and boilerplate like parsing dates or regex. Hours become minutes.` },
      do: [{ hide: ['direct'] }, { show: ['ctx', 'c', 'tests', 't', 'rev', 'r', 'p'] }, { state: 'ai', s: 'ok' },
        { rows: 'tP', set: [{ c: ['explain legacy SQL / stored procedures'], t: 'new' }, { c: ['migrate dialects (Oracle → Snowflake)'], t: 'new' }, { c: ['write docs and tests'], t: 'new' }, { c: ['debug failed runs from logs'], t: 'new' }, { c: ['boilerplate: parsing, regex, configs'], t: 'new' }] }] },
    { title: { en: 'What never to do' }, short: { en: 'Don\'ts' },
      say: { en: `And a few hard rules. Never paste customer personal data or secrets into tools your company hasn't approved. Never let an agent write to production directly. And never put a number in front of management that you haven't reconciled with the source.` },
      do: [{ hide: ['direct'] }, { show: ['ctx', 'c', 'tests', 't', 'rev', 'r', 'p'] }, { label: 'prod', text: 'Production', sub: 'no agent writes here directly · no PII in unapproved tools' }] },
    { title: { en: 'Your value moves up' }, short: { en: 'Your value' },
      say: { en: `As AI writes more of the code, your value moves up: knowing the architecture, choosing the right model and grain, agreeing business definitions, and spotting when something is subtly wrong. That's exactly why understanding the concepts in this academy matters more now, not less.` },
      do: [{ hide: ['direct'] }, { show: ['ctx', 'c', 'tests', 't', 'rev', 'r', 'p'] }, { focus: ['you', 'rev'] }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Context in, plan first, small steps, tests decide, you review and you own the result. Use AI hard for explaining, migrating, documenting, testing and debugging, and keep personal data and production writes behind clear guardrails.` },
      do: [{ hide: ['direct'] }, { show: ['ctx', 'c', 'tests', 't', 'rev', 'r', 'p'] }, { flow: 'c', tone: 'read' }, { flow: 'ask', delay: 300 }, { flow: 't', delay: 900 }, { flow: 'p', tone: 'ok', delay: 1500 }] }
  ],
  deep: [
    { h: 'A good prompt for a new model', body: `<pre><code>Context: dbt project in ./models (Snowflake). Read models/staging/stg_orders.sql and
stg_payments.sql and follow conventions in CLAUDE.md.

Goal: fct_orders — one row per delivered order (grain!), with amount, paid_amount,
delivery_minutes, driver_key. Payments can have several rows per order: aggregate first.

First: propose a plan (sources, joins, grain, tests). Don't write code yet.
Then: write the model + schema tests (unique/not_null order_id, relationships to dim_driver,
accepted_values status) + a reconciliation test against raw.orders for yesterday.</code></pre>` },
    { h: 'Review checklist for AI-written SQL', body: `<ul><li>Does every column actually exist? Run it.</li><li>Is the grain what you asked for? Row count vs source.</li><li>Any join to a many-side table (fan-out)?</li><li>Filters: time zone (Asia/Riyadh vs UTC), inclusive/exclusive dates, NULL handling.</li><li>Cost: partitions pruned? SELECT *? Bytes scanned?</li><li>Business definitions match the semantic layer?</li></ul>` },
    { h: 'Where AI helps most', body: `<table><tr><th>Task</th><th>Why it works</th></tr><tr><td>Explaining legacy code</td><td>Reading is low risk, saves hours</td></tr><tr><td>Dialect migration</td><td>Mechanical, testable by comparing outputs</td></tr><tr><td>Docs and column descriptions</td><td>Tedious, easy to review</td></tr><tr><td>Tests and edge cases</td><td>AI is good at thinking of what could break</td></tr><tr><td>Debugging from logs</td><td>Pattern matching across long logs</td></tr></table>` },
    { h: 'When an LLM runs inside a pipeline', body: `<ul><li><b>Reproducibility:</b> use temperature 0 and a JSON schema for structured output, pin the model version, and still validate every row against the schema; temperature 0 makes output far more stable but not guaranteed identical.</li>
      <li><b>Cost is tokens:</b> estimate input plus output tokens per row times rows; use the provider's batch API for offline enrichment (cheaper, slower) and prompt caching for a long shared instruction.</li>
      <li><b>Prefer rules when they work:</b> a regex, a lookup table or SQL is cheaper, faster and deterministic. Use the LLM for genuinely fuzzy text.</li>
      <li><b>Validating AI-written SQL:</b> run EXPLAIN, compare row counts with the source, reconcile totals, and diff results against the old query on a sample day.</li></ul>` }
  ],
  quiz: [
    { q: 'AI-written SQL runs and returns numbers. Before shipping you should…', a: ['Ship it', 'Run tests, check grain/joins/cost, reconcile with source', 'Ask the AI if it is sure', 'Add comments'], c: 1, why: 'Tests and review decide, not confidence.' },
    { q: 'Best way to stop the AI inventing column names?', a: ['Ask it to be careful', 'Give it real schemas and an example model', 'Use a bigger model', 'Shorter prompts'], c: 1, why: 'Context removes guessing.' },
    { q: 'Which is a poor use of an AI agent?', a: ['Explaining a legacy procedure', 'Writing tests', 'Writing directly to production tables unsupervised', 'Drafting documentation'], c: 2, why: 'Production changes need review and CI.' },
    { q: 'A pipeline classifies 2 million reviews with an LLM overnight. What lowers cost most?', a: ['A bigger model', 'The provider\'s batch API, and short prompts with cached shared instructions', 'Higher temperature', 'Running it twice'], c: 1, why: 'Cost scales with tokens; batch and caching cut the price per token.' },
    { q: 'Does temperature 0 guarantee identical LLM output every run?', a: ['Yes', 'No: far more stable, not guaranteed; validate with a schema', 'Only for short prompts', 'Only on Fridays'], c: 1, why: 'Pin the model and validate every row.' }
  ],
  rules: ['<b>Context in:</b> real schemas, conventions, examples.', '<b>Plan first, small steps.</b>', '<b>Tests decide; reconcile with the source.</b>', '<b>Review like a junior\'s PR — you own it.</b>', '<b>No PII in unapproved tools; no direct prod writes.</b>'],
  interview: 'I use AI heavily but deliberately: I give it real schemas and conventions, ask for a plan before code, build in small steps, let dbt tests and reconciliation decide correctness, and review grain, joins and cost myself. It shines at explaining legacy code, migrations, documentation, tests and debugging; personal data and production writes stay behind guardrails.'
});

/* ============ 5. Data pipelines for AI (RAG) ============ */
DE_LESSONS.push({
  id: 'ai-data-pipelines', module: 'quality', order: 5, icon: 'layers', view: 'iso',
  title: { en: 'Data pipelines for AI (RAG)' },
  level: 'Intermediate', minutes: 8, tags: ['rag', 'embeddings', 'vector database', 'chunking', 'llm', 'feature store', 'retrieval', 'evaluation'],
  metrics: [
    { id: 'chunks', label: { en: 'Chunks indexed' }, v: '0' },
    { id: 'answer', label: { en: 'Answer quality' }, v: '—' }
  ],
  nodes: [
    { id: 'docs', gx: 0, gy: 0, label: 'Policies + help', sub: '1,200 articles', icon: 'file', tone: 'src' },
    { id: 'tix', gx: 0, gy: 1.6, label: 'Support tickets', sub: 'contain PII', icon: 'log', tone: 'src', hidden: true },
    { id: 'prep', gx: 1.7, gy: 0.8, label: 'Clean + chunk', sub: 'dedupe · strip PII', icon: 'filter', tone: 'proc', hidden: true },
    { id: 'emb', gx: 3.4, gy: 0.8, label: 'Embedding model', sub: 'text → vector', icon: 'cube', tone: 'stream', hidden: true },
    { id: 'vec', gx: 5.1, gy: 0.8, label: 'Vector store', sub: 'vectors + metadata', icon: 'db', tone: 'store', size: 1.1, hidden: true },
    { id: 'q', gx: 3.4, gy: 2.6, label: 'Customer question', sub: '"refund for a late order?"', icon: 'user', tone: 'user' },
    { id: 'bot', gx: 5.1, gy: 2.6, label: 'Support assistant', sub: 'LLM', icon: 'bot', tone: 'serve' }
  ],
  edges: [
    { id: 'd1', from: 'docs', to: 'prep', tone: 'write', hidden: true },
    { id: 'd2', from: 'tix', to: 'prep', tone: 'write', hidden: true },
    { id: 'd3', from: 'prep', to: 'emb', tone: 'write', hidden: true },
    { id: 'd4', from: 'emb', to: 'vec', tone: 'write', hidden: true },
    { id: 'ask', from: 'q', to: 'bot', tone: 'read' },
    { id: 'ret', from: 'bot', to: 'vec', tone: 'read', hidden: true }
  ],
  tables: [
    { id: 'tR', dock: 'tr', w: 440, title: 'retrieved chunks', cols: ['source', 'chunk', 'score'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'The model doesn\'t know your company' }, short: { en: 'The problem' },
      say: { en: `The company wants a support assistant. A customer asks: can I get a refund if my order was late? A general AI model doesn't know your refund policy, so it either refuses or confidently invents one. Both are bad.` },
      do: [{ flow: 'ask', tone: 'read', label: 'refund for a late order?' }, { state: 'bot', s: 'err' }, { label: 'bot', text: 'Support assistant', sub: '"Yes, always a full refund!" (invented)' }, { metric: 'answer', v: { en: 'invented' }, tone: 'err' }] },
    { title: { en: 'RAG: retrieve, then answer' }, short: { en: 'RAG' },
      say: { en: `Retrieval-augmented generation, RAG, fixes this. Before answering, the system finds the most relevant pieces of your own documents and gives them to the model as context, and the model answers from them. Building the retrieval side is a data engineering job.` },
      do: [{ state: 'bot', s: '' }, { show: ['prep', 'emb', 'vec', 'd1', 'd3', 'd4'] }, { focus: ['docs', 'prep', 'emb', 'vec'] }] },
    { title: { en: 'Ingest and clean, like any pipeline' }, short: { en: 'Ingest' },
      say: { en: `It starts like every pipeline. Pull help articles and policies, plus resolved support tickets for real examples. Deduplicate, drop outdated versions, and strip personal data from tickets: phone numbers and names must never end up inside an AI index.` },
      do: [{ show: ['prep', 'emb', 'vec', 'd1', 'd3', 'd4', 'tix', 'd2'] }, { flow: 'd1', count: 2 }, { flow: 'd2', count: 2, delay: 200, label: 'PII removed' }, { state: 'prep', s: 'hot' }] },
    { title: { en: 'Chunking' }, short: { en: 'Chunk' },
      say: { en: `Long documents are split into chunks of a few hundred words, with a little overlap so sentences aren't cut in half, keeping the heading with each chunk. Too big and retrieval gets vague; too small and chunks lose meaning.` },
      do: [{ show: ['prep', 'emb', 'vec', 'd1', 'd3', 'd4', 'tix', 'd2'] }, { state: 'prep', s: 'ok' }, { label: 'prep', text: 'Clean + chunk', sub: '~400 words · 50-word overlap · keep heading' }] },
    { title: { en: 'Embeddings into a vector store' }, short: { en: 'Embed' },
      say: { en: `An embedding model turns each chunk into a vector, a list of numbers where similar meanings sit close together. Vectors are stored with metadata: source, last updated, language, and who's allowed to see it, in a vector store like pgvector, OpenSearch or a managed service.` },
      do: [{ show: ['prep', 'emb', 'vec', 'd1', 'd3', 'd4', 'tix', 'd2'] }, { flow: 'd3', count: 3, gap: 300 }, { flow: 'd4', count: 3, gap: 300, delay: 900 }, { metric: 'chunks', v: '8,400', tone: 'ok' }] },
    { title: { en: 'At question time' }, short: { en: 'Retrieve' },
      say: { en: `Now the customer's question is embedded too, the store returns the closest chunks, and the model answers using only them, with a link to the policy. Late by over forty five minutes: delivery fee refunded as wallet credit.` },
      do: [{ show: ['prep', 'emb', 'vec', 'd1', 'd3', 'd4', 'tix', 'd2', 'ret'] }, { flow: 'ask', tone: 'read' }, { flow: 'ret', tone: 'read', label: 'top 3 chunks', delay: 800 }, { state: 'bot', s: 'ok' },
        { rows: 'tR', set: [{ c: ['refund-policy.md', 'Late > 45 min: delivery fee refunded…', '0.89'], t: 'new' }, ['help/late-orders', 'How to request compensation…', '0.81'], ['ticket #5521', 'Resolved: fee credited to wallet', '0.77']], mark: [0] },
        { metric: 'answer', v: { en: 'grounded + cited' }, tone: 'ok' }, { label: 'bot', text: 'Support assistant', sub: 'answers from retrieved chunks, with a link' }] },
    { title: { en: 'Hybrid search and reranking fix exact terms' }, short: { en: 'Hybrid' },
      say: { en: `Vectors blur exact words, so a search for error code E four zero one two can miss. We add keyword search alongside, then a reranker. In Anthropic's tests with contextual chunks, that cut retrieval failures by two thirds.` },
      do: [{ rows: 'tR', set: [{ c: ['vector search only', 'error code E-4012 missed', 'top-20 misses 5.7%'], t: 'bad' }, ['+ contextual embeddings', 'failures down 35%', '3.7%'], ['+ contextual BM25 (hybrid)', 'failures down 49%', '2.9%'], { c: ['+ reranker', 'failures down 67%', '1.9%'], t: 'new' }], mark: [0, 3] },
        { label: 'vec', text: 'Vector store', sub: 'vectors + BM25 keyword index' }, { metric: 'answer', v: { en: 'retrieval failures −67%' }, tone: 'ok' }, { flow: 'ret', tone: 'read', label: 'hybrid → rerank' }] },
    { title: { en: 'Freshness and permissions' }, short: { en: 'Freshness' },
      say: { en: `This is where data engineering matters most. When the refund policy changes, only the changed articles are re-chunked and re-embedded, and deleted articles are removed from the index, like CDC for documents. And retrieval filters by permission, so internal-only chunks never reach customers.` },
      do: [{ show: ['prep', 'emb', 'vec', 'd1', 'd3', 'd4', 'tix', 'd2', 'ret'] }, { flow: 'd1', label: 'policy v2 changed', count: 1 }, { flow: 'd3', delay: 800 }, { flow: 'd4', delay: 1500 }, { label: 'vec', text: 'Vector store', sub: 're-embed changed · delete removed · filter by access' }] },
    { title: { en: 'Measure it' }, short: { en: 'Evaluate' },
      say: { en: `Finally, measure. Keep a set of real questions with known right answers, and check after every change that the right chunks are retrieved and answers stay correct. Without evaluation, you're guessing whether the assistant got better or worse.` },
      do: [{ show: ['prep', 'emb', 'vec', 'd1', 'd3', 'd4', 'tix', 'd2', 'ret'] }, { flow: 'ask', tone: 'read' }, { flow: 'ret', tone: 'read', delay: 600 }, { metric: 'answer', v: { en: '46 / 50 eval questions' }, tone: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `A RAG system is a data pipeline: ingest, clean, remove personal data, chunk, embed, and index with metadata. Keep it fresh incrementally, delete what's removed, filter by permissions, and evaluate with real questions. Most RAG failures are data problems, not model problems.` },
      do: [{ show: ['prep', 'emb', 'vec', 'd1', 'd3', 'd4', 'tix', 'd2', 'ret'] }, { flow: 'd1' }, { flow: 'd3', delay: 600 }, { flow: 'd4', delay: 1200 }, { flow: 'ret', tone: 'read', delay: 1800 }] }
  ],
  deep: [
    { h: 'The RAG pipeline', body: `<table><tr><th>Stage</th><th>Decisions</th></tr><tr><td>Ingest</td><td>Sources, incremental sync, deletions</td></tr><tr><td>Clean</td><td>Dedupe, drop stale versions, remove PII, normalize text</td></tr><tr><td>Chunk</td><td>Size (~200–800 tokens), overlap, keep headings/structure</td></tr><tr><td>Embed</td><td>Model choice (a multilingual model if the documents are multilingual), batch, re-embed into a new index when the model changes</td></tr><tr><td>Index</td><td>Vector store + metadata (source, updated_at, language, access level)</td></tr><tr><td>Retrieve</td><td>Top-k, hybrid (keyword + vector), permission filters, reranking</td></tr><tr><td>Evaluate</td><td>Golden questions, retrieval hit rate, answer correctness</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Need</th><th>Pick</th><th>Why</th></tr>
      <tr><td>Answers from your own policies, docs or tickets that change often</td><td>RAG</td><td>Update the index, not the model; answers can cite sources</td></tr>
      <tr><td>A few short documents per question</td><td>Put them directly in the prompt (long context)</td><td>No index to build or keep fresh</td></tr>
      <tr><td>A fixed style or format the model keeps getting wrong</td><td>Fine-tuning (often with RAG for the facts)</td><td>Teaches behaviour, not up-to-date knowledge</td></tr>
      <tr><td>Exact numbers: order status, wallet balance</td><td>A tool call or SQL against the database, not RAG</td><td>Vector search finds similar text, not exact current values</td></tr></table>` },
    { h: 'Retrieval in depth: indexes, hybrid search, metrics', body: `<table><tr><th>Vector index</th><th>How</th><th>Trade-off</th></tr>
      <tr><td>HNSW</td><td>A layered graph of near neighbours</td><td>Fast, high recall, memory-heavy; supports incremental inserts</td></tr>
      <tr><td>IVF</td><td>Cluster vectors, search only the nearest clusters</td><td>Cheaper memory; needs training and periodic rebuilds as data drifts</td></tr>
      <tr><td>PQ (product quantization)</td><td>Compress vectors into short codes</td><td>Large memory savings at some recall cost</td></tr></table>
      <ul><li><b>pgvector:</b> HNSW needs no training step; IVFFlat builds faster but should be rebuilt as the data changes.</li>
      <li><b>Hybrid search:</b> BM25 keyword search finds exact SKUs, error codes and names that embeddings blur; combine both result lists.</li>
      <li><b>Reranking:</b> a cross-encoder scores each (question, chunk) pair together; slower than the bi-encoder embedding search, so rerank only the top 20 to 100.</li>
      <li><b>Contextual Retrieval (Anthropic):</b> prepend a short chunk-specific context before embedding. Top-20 retrieval failures fell 35% with contextual embeddings, 49% adding contextual BM25, 67% adding reranking.</li>
      <li><b>Permissions:</b> enforce access in the retrieval filter (pre-filter on metadata), never by asking the model to hide things. Post-filtering after top-k can return too few results.</li>
      <li><b>Model change:</b> vectors from two embedding models aren't comparable; re-embed into a new index and switch (blue-green).</li>
      <li><b>Metrics:</b> retrieval quality with recall@k, MRR and nDCG; answer quality with faithfulness and context precision and recall (RAGAS-style metrics).</li></ul>` },
    { h: 'Other "data for AI" work', body: `<ul><li><b>Feature stores</b> (Feast, Databricks): the same feature definitions for training and real-time serving, point-in-time correct.</li><li><b>Training datasets:</b> versioned, deduplicated, with lineage and consent.</li><li><b>LLM observability:</b> logging prompts/responses (with PII care) to monitor quality and cost.</li></ul>` }
  ],
  quiz: [
    { q: 'An assistant invents a refund policy. Best fix?', a: ['A bigger model', 'RAG over the real policy documents', 'Longer prompts', 'Disable the bot'], c: 1, why: 'Ground answers in retrieved company content.' },
    { q: 'The policy changed yesterday. What should the pipeline do?', a: ['Rebuild everything monthly', 'Re-chunk and re-embed only changed docs, delete removed ones', 'Nothing', 'Retrain the LLM'], c: 1, why: 'Incremental freshness, like CDC for documents.' },
    { q: 'Support tickets contain phone numbers. Before embedding…', a: ['Keep them', 'Strip PII', 'Encrypt the vectors only', 'Translate them'], c: 1, why: 'PII must not leak into AI indexes.' },
    { q: 'Vector search keeps missing exact error codes like E-4012. Fix?', a: ['A bigger embedding model', 'Hybrid search: add BM25 keyword retrieval, then rerank', 'Longer chunks', 'Lower temperature'], c: 1, why: 'Embeddings capture meaning and blur exact tokens; keyword search catches them.' },
    { q: 'Where should document permissions be enforced in RAG?', a: ['In the system prompt', 'In the retrieval filter, before chunks reach the model', 'After the answer is written', 'Nowhere'], c: 1, why: 'The model can\'t leak what it never received.' }
  ],
  rules: ['<b>RAG is a data pipeline.</b>', '<b>Clean and remove PII before embedding.</b>', '<b>Store metadata: source, freshness, access level.</b>', '<b>Incremental re-embed; delete removed docs.</b>', '<b>Evaluate with real questions.</b>'],
  interview: 'I treat RAG as a data pipeline: ingest documents incrementally, clean and strip PII, chunk with overlap, embed with a suitable multilingual model, and index vectors with metadata like source, freshness and access level. I keep it fresh by re-embedding changed and deleting removed documents, filter retrieval by permissions, and evaluate with a golden question set.'
});
