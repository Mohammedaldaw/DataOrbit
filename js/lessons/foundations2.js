window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 01 · Foundations (part 2). */

/* ============ Transactions and ACID ============ */
DE_LESSONS.push({
  id: 'transactions-acid', module: 'foundations', order: 7, icon: 'lock', view: 'board',
  title: { en: 'All or nothing: transactions (ACID)' },
  level: 'Beginner', minutes: 2, tags: ['acid', 'atomicity', 'isolation', 'commit', 'rollback', 'race condition', 'locking'],
  steps: [
    { title: { en: 'One tap, two writes' }, short: { en: 'Two writes' } },
    { title: { en: 'Twenty dollars gone' }, short: { en: 'The crash' } },
    { title: { en: 'Atomic: both or neither' }, short: { en: 'Atomic' } },
    { title: { en: 'Consistent: the rules hold' }, short: { en: 'Consistent' } },
    { title: { en: 'Two phones at once' }, short: { en: 'Two phones' } },
    { title: { en: 'Isolated: one at a time' }, short: { en: 'Isolated' } },
    { title: { en: 'Durable: done is done' }, short: { en: 'Durable' } },
    { title: { en: 'Four promises' }, short: { en: 'ACID' } },
    { title: { en: 'The same promise in a pipeline' }, short: { en: 'Pipelines' } }
  ],
  deep: [
    { h: 'Isolation levels and anomalies', body: `<table><tr><th>Level</th><th>Prevents</th><th>Still possible</th></tr><tr><td>Read committed (Postgres default)</td><td>Dirty reads</td><td>Non-repeatable reads, phantoms, lost updates (app-side read-then-write), write skew</td></tr><tr><td>Repeatable read</td><td>+ non-repeatable reads, phantoms (in Postgres), lost updates (the second writer gets a serialization error)</td><td>Write skew (Postgres uses snapshot isolation here)</td></tr><tr><td>Serializable</td><td>All anomalies</td><td>Nothing, but transactions may fail and must be retried</td></tr></table><p>In Postgres, a stricter level never makes the second writer "wait and see the new value". It waits for the first to finish, then fails with <code>could not serialize access due to concurrent update</code>. Only <code>SELECT … FOR UPDATE</code> under Read Committed waits and then returns the updated row.</p>` },
    { h: 'Fixing the double-spend', body: `<pre><code>BEGIN;
SELECT balance FROM accounts WHERE id = 'A' FOR UPDATE;  -- locks the row
-- app checks balance >= 200
UPDATE accounts SET balance = balance - 200 WHERE id = 'A';
UPDATE accounts SET balance = balance + 200 WHERE id = 'B';
COMMIT;

-- or atomically in one statement:
UPDATE accounts SET balance = balance - 200
WHERE id = 'A' AND balance >= 200;   -- 0 rows updated = insufficient funds</code></pre>` },
    { h: 'Transactions in data platforms', body: `<ul><li>Warehouses (Snowflake, BigQuery) support multi-statement transactions; use them for delete + insert loads.</li><li>Lakehouse table formats (Iceberg, Delta) give ACID commits over files via atomic metadata swaps.</li><li>Distributed systems avoid cross-service transactions; they use patterns like the transactional outbox and idempotent consumers.</li></ul>` },
    { h: 'When to use which protection', body: `<table><tr><th>Business case</th><th>Risk</th><th>Use</th></tr>
      <tr><td>Wallet transfer, stock decrement, loyalty points</td><td>Two requests read the same balance (lost update)</td><td>A conditional update (<code>WHERE balance >= 200</code>) or <code>SELECT … FOR UPDATE</code></td></tr>
      <tr><td>Booking the last seat or delivery slot, where the rule spans rows</td><td>Write skew: both see "one slot left"</td><td>A unique constraint if the rule fits one; otherwise Serializable plus retry</td></tr>
      <tr><td>Reports and dashboards reading the app database</td><td>Seeing half-finished changes</td><td>Read Committed (the default) is enough; long reports belong on a replica or the warehouse</td></tr>
      <tr><td>Nightly reload of a warehouse table</td><td>Dashboards see a half-loaded table</td><td>Delete + insert in one transaction, or build a new table and swap it in</td></tr>
      <tr><td>Order saved in our database and charged at the payment provider</td><td>No single transaction spans two systems</td><td>Transactional outbox, idempotency keys, a saga with compensating steps</td></tr></table>
      <p><b>The cost:</b> locks make other requests wait, and Serializable rejects some transactions that must be retried. Keep transactions short, and never hold one open while calling an external API.</p>` },
    { h: 'Optimistic vs pessimistic concurrency', body: `<table><tr><th></th><th>Pessimistic</th><th>Optimistic</th></tr>
      <tr><td>How</td><td>Lock first: <code>SELECT … FOR UPDATE</code>, then change the row</td><td>Read a version number (or ETag), then <code>UPDATE … WHERE id = 'A' AND version = 7</code>; zero rows updated means someone else won, so retry</td></tr>
      <tr><td>Fits</td><td>High contention: many writers on the same rows (the last seat, a hot wallet)</td><td>Low contention: conflicts are rare, so retries are cheap (profile edits, most web forms)</td></tr>
      <tr><td>Cost</td><td>Waiting, and deadlocks if lock order differs</td><td>Wasted work and retries when conflicts do happen</td></tr></table>
      <p><b>Job queues in a table:</b> <code>SELECT … FOR UPDATE SKIP LOCKED LIMIT 10</code> lets many workers each claim different rows without waiting on each other (Postgres, MySQL 8, Oracle).</p>` },
    { h: 'Deadlocks', body: `<p>Transaction 1 locks Sara's row and wants Omar's; transaction 2 locks Omar's and wants Sara's. Neither can move. Databases detect the cycle in a wait-for graph and abort one transaction with a deadlock error; the app must retry it.</p>
      <ul><li><b>Avoid them:</b> lock rows in a consistent order (for example, lowest account id first), keep transactions short, and touch as few rows as possible.</li><li><b>Handle them:</b> treat a deadlock or serialization error as retryable, with a small backoff.</li></ul>` },
    { h: 'Default isolation by engine', body: `<table><tr><th>Engine</th><th>Default level</th><th>Worth knowing</th></tr>
      <tr><td>PostgreSQL</td><td>Read Committed</td><td>Read Uncommitted behaves as Read Committed; Repeatable Read is snapshot isolation; Serializable is SSI (aborts with SQLSTATE 40001, retry)</td></tr>
      <tr><td>MySQL InnoDB</td><td>Repeatable Read</td><td>Uses next-key (gap) locks for locking reads and writes</td></tr>
      <tr><td>SQL Server</td><td>Read Committed</td><td>Read Committed Snapshot (RCSI) switches it to row versioning</td></tr>
      <tr><td>Oracle</td><td>Read Committed</td><td>Its Serializable level is snapshot isolation</td></tr></table>
      <p class="callout">The PostgreSQL rows come from its isolation docs; the others are well-known defaults, but check your engine's docs before relying on them. The anomaly grid, MVCC, snapshot isolation vs SSI and write skew get their own lesson: <a href="#/lesson/isolation-mvcc">Two people, one row</a>.</p>` }  ],
  quiz: [
    { q: 'The server crashes after debiting A but before crediting B, inside a transaction. What happens?', a: ['A loses money', 'The transaction rolls back; nothing changed', 'B gets the money', 'Both are debited'], c: 1, why: 'Atomicity: uncommitted work is rolled back.' },
    { q: 'Two concurrent requests both read balance 300 and each withdraw 200. Which ACID property is being violated?', a: ['Atomicity', 'Consistency only', 'Isolation', 'Durability'], c: 2, why: 'Concurrent transactions interfered (a lost update / race condition).' },
    { q: 'Why load a table with DELETE + INSERT inside one transaction?', a: ['It is faster', 'Readers never see a half-loaded table', 'It saves disk', 'It avoids indexes'], c: 1, why: 'The change becomes visible atomically at commit.' },
    { q: 'Two transfers lock the same two accounts in opposite order and freeze. What is it, and the app-side fix?', a: ['A lost update; add an index', 'A deadlock; lock rows in a consistent order and retry the aborted one', 'Replication lag; read from the primary', 'A dirty read; use Read Uncommitted'], c: 1, why: 'The database aborts one side of the cycle; consistent lock order prevents it.' },
    { q: 'Conflicts on a profile page are rare. Best concurrency control?', a: ['SELECT … FOR UPDATE on every read', 'Optimistic: a version column checked in the UPDATE', 'Table locks', 'Serializable for everything'], c: 1, why: 'With rare conflicts, retrying the occasional loser is cheaper than locking every time.' }
  ],
  rules: ['<b>ACID:</b> atomic, consistent, isolated, durable.', '<b>Related writes go in one transaction.</b>', '<b>Read-then-update?</b> Lock the row (FOR UPDATE) or update conditionally.', '<b>Pipeline loads:</b> delete + insert in one transaction, or atomic swap.', '<b>Treat deadlocks and serialization errors as retryable;</b> lock rows in a consistent order.'],
  interview: 'A transaction makes a group of writes atomic, consistent, isolated and durable. I use it whenever writes must succeed together, protect read-then-update logic with row locks or conditional updates to avoid races, and make pipeline loads atomic so readers never see partial data.'
});

/* ============ SQL joins ============ */
DE_LESSONS.push({
  id: 'sql-joins', module: 'foundations', order: 9, icon: 'filter', view: 'board',
  title: { en: 'Joining tables without double counting' },
  level: 'Beginner', minutes: 2, tags: ['join', 'inner join', 'left join', 'fan-out', 'duplicates', 'sql'],
  steps: [
    { title: { en: 'Two tables, one question' }, short: { en: 'The question' } },
    { title: { en: 'Inner join: only the matches' }, short: { en: 'Inner' } },
    { title: { en: 'Left join: keep everybody' }, short: { en: 'Left' } },
    { title: { en: 'Add the payments' }, short: { en: 'One more' } },
    { title: { en: 'The total is wrong' }, short: { en: 'Wrong total' } },
    { title: { en: 'Fan-out: counted twice' }, short: { en: 'Fan-out' } },
    { title: { en: 'Shrink first, then join' }, short: { en: 'The fix' } },
    { title: { en: 'How many rows for one key?' }, short: { en: 'The rule' } },
    { title: { en: 'Leave a check behind' }, short: { en: 'Check it' } }
  ],
  deep: [
    { h: 'Join types', body: `<table><tr><th>Join</th><th>Keeps</th><th>Typical use</th></tr><tr><td>INNER</td><td>Only matching rows</td><td>Facts that must have a dimension</td></tr><tr><td>LEFT</td><td>All left rows, nulls when no match</td><td>Enrich without losing rows; find "never did X"</td></tr><tr><td>FULL OUTER</td><td>All rows from both</td><td>Reconciling two sources</td></tr><tr><td>CROSS</td><td>Every combination</td><td>Date spines, scaffolding (careful!)</td></tr><tr><td>SEMI / ANTI (EXISTS / NOT EXISTS)</td><td>Left rows that do / don't have a match, no duplication</td><td>Filtering without fan-out</td></tr></table>` },
    { h: 'Safe pattern', body: `<pre><code>WITH pay AS (
  SELECT order_id,
         SUM(amount)                 AS paid,
         STRING_AGG(method, '+')     AS methods
  FROM payments
  GROUP BY order_id            -- one row per order
)
SELECT c.name, o.order_id, o.amount, pay.methods
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
LEFT JOIN pay   ON pay.order_id  = o.order_id;</code></pre>` },
    { h: 'Other join gotchas', body: `<ul><li><b>NULL keys never match</b> (NULL = NULL is unknown).</li><li><b>Filtering a LEFT JOIN in WHERE</b> on right-table columns turns it into an INNER join; put the condition in ON.</li><li><b>Different types</b> ('101' vs 101) can silently fail or kill index use.</li><li><b>NOT IN with a NULL</b> in the subquery returns zero rows, because <code>x &lt;&gt; NULL</code> is unknown. Use NOT EXISTS, or LEFT JOIN … WHERE right.key IS NULL.</li></ul>` },
    { h: 'Range and as-of joins', body: `<p>Not every join is on equality. An <b>SCD Type 2</b> join matches a fact to the dimension version valid at that moment: <code>ON f.restaurant_id = d.restaurant_id AND f.ordered_at BETWEEN d.valid_from AND d.valid_to</code>. An <b>as-of join</b> picks the latest row at or before a timestamp, such as the exchange rate in force when a payment happened; DuckDB and Snowflake have <code>ASOF JOIN</code> for it.</p>
      <p class="callout">How the engine actually runs a join (nested loop, hash, sort-merge) and how to read the plan is its own lesson: <a href="#/lesson/join-algorithms">Why is my query slow?</a>.</p>` }
  ],
  quiz: [
    { q: 'You need customers who never placed an order. Which query?', a: ['INNER JOIN orders', 'LEFT JOIN orders … WHERE order_id IS NULL', 'CROSS JOIN orders', 'FULL JOIN with COUNT(*)'], c: 1, why: 'LEFT JOIN keeps all customers; NULL on the right means no order.' },
    { q: 'Revenue doubles after joining payments. Most likely cause?', a: ['A NULL key', 'Fan-out: several payment rows per order', 'Wrong date filter', 'Index missing'], c: 1, why: 'Joining to a many-side table duplicates the one-side rows.' },
    { q: 'LEFT JOIN payments p … WHERE p.method = \'card\'. What happens to orders without payments?', a: ['Kept with NULLs', 'Removed — it behaves like an INNER join', 'Duplicated', 'Error'], c: 1, why: 'WHERE on the right table filters out the NULL rows; move the condition into ON.' },
    { q: 'WHERE customer_id NOT IN (SELECT customer_id FROM orders), and one order has a NULL customer_id. Result?', a: ['Customers with no orders', 'Zero rows', 'An error', 'Every customer'], c: 1, why: 'Comparing to NULL is unknown, so no row passes. Use NOT EXISTS.' },
    { q: 'Which keeps each customer once, however many orders they have?', a: ['INNER JOIN orders', 'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)', 'CROSS JOIN orders', 'FULL JOIN orders'], c: 1, why: 'EXISTS is a semi join: it filters without duplicating the left side.' }
  ],
  rules: ['<b>Know every table\'s grain before joining.</b>', '<b>Aggregate the many side first</b>, then join.', '<b>Check row counts after each join;</b> test uniqueness of keys.', '<b>LEFT JOIN conditions on the right table go in ON, not WHERE.</b>', '<b>"Never did X" is NOT EXISTS,</b> never NOT IN.'],
  interview: 'Inner joins keep only matches, left joins keep all left rows. The classic analytics bug is fan-out: joining to a table with many rows per key duplicates the other side and inflates sums. I check grains first, aggregate the many side before joining, and add uniqueness tests on model keys.'
});

/* ============ Window functions ============ */
DE_LESSONS.push({
  id: 'window-functions', module: 'foundations', order: 10, icon: 'log', view: 'board',
  title: { en: 'Rank and compare rows (window functions)' },
  level: 'Intermediate', minutes: 2, tags: ['row_number', 'rank', 'lag', 'running total', 'partition by', 'dedupe', 'sql'],
  steps: [
    { title: { en: 'One order, three rows' }, short: { en: 'The question' } },
    { title: { en: 'Group by loses the status' }, short: { en: 'Group by' } },
    { title: { en: 'A window squeezes nothing' }, short: { en: 'The window' } },
    { title: { en: 'Keep number one' }, short: { en: 'Row number' } },
    { title: { en: 'Lag looks one row back' }, short: { en: 'Lag' } },
    { title: { en: 'Sum gives a running total' }, short: { en: 'Sum' } },
    { title: { en: 'Always three parts' }, short: { en: 'Three parts' } },
    { title: { en: 'Fewer rows, or every row?' }, short: { en: 'Which one' } },
    { title: { en: 'When two rows tie' }, short: { en: 'Ties' } }
  ],
  deep: [
    { h: 'The patterns', body: `<pre><code>-- latest status per order (also: dedupe)
SELECT * FROM (
  SELECT e.*, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY at DESC) AS rn
  FROM order_status_events e
) WHERE rn = 1;

-- minutes between steps
SELECT order_id, status, at,
       at - LAG(at) OVER (PARTITION BY order_id ORDER BY at) AS since_prev
FROM order_status_events;

-- month-to-date revenue
SELECT day, revenue,
       SUM(revenue) OVER (PARTITION BY DATE_TRUNC('month', day) ORDER BY day) AS mtd
FROM daily_revenue;

-- top 3 restaurants per city
SELECT * FROM (
  SELECT city, restaurant, orders,
         RANK() OVER (PARTITION BY city ORDER BY orders DESC) AS r
  FROM restaurant_orders) WHERE r &lt;= 3;</code></pre><p>Many warehouses support <code>QUALIFY rn = 1</code> instead of the subquery.</p>` },
    { h: 'ROW_NUMBER vs RANK vs DENSE_RANK', body: `<table><tr><th>Scores</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th></tr><tr><td>100</td><td>1</td><td>1</td><td>1</td></tr><tr><td>100</td><td>2</td><td>1</td><td>1</td></tr><tr><td>90</td><td>3</td><td>3</td><td>2</td></tr></table><p>Use ROW_NUMBER when you need exactly one row; add a tie-breaker column to ORDER BY so the result is deterministic.</p>` },
    { h: 'When to use which', body: `<table><tr><th>Business question</th><th>Use</th><th>Why</th></tr>
      <tr><td>Revenue per city per day (one number per group)</td><td>GROUP BY</td><td>You want the rows collapsed; a window would repeat the total on every row</td></tr>
      <tr><td>Current status of every order; remove duplicate events from a CDC feed</td><td>ROW_NUMBER() … = 1</td><td>Keeps the whole latest row, not just its max time</td></tr>
      <tr><td>Time from pickup to delivery; days since a customer's last order</td><td>LAG / LEAD</td><td>Reads the neighbouring row without a self-join</td></tr>
      <tr><td>Month-to-date revenue on a finance chart</td><td>SUM() OVER (ORDER BY day)</td><td>A running total next to each day's value</td></tr>
      <tr><td>Top 3 restaurants per city for a marketing email</td><td>RANK / DENSE_RANK</td><td>Top N per group in one pass</td></tr></table>
      <p><b>The cost:</b> a window sorts each partition. On billions of rows with one giant partition (no PARTITION BY), that sort can spill to disk; partition by something, and filter before the window.</p>` },
    { h: 'Frames: ROWS vs RANGE vs GROUPS', body: `<table><tr><th>Frame</th><th>Counts</th><th>Use for</th></tr>
      <tr><td>ROWS</td><td>Physical rows: "the 6 rows before this one"</td><td>Running totals and moving averages that must step row by row</td></tr>
      <tr><td>RANGE</td><td>Values of the ORDER BY column: "all rows within 7 days"; ties are one peer group</td><td>Time-based windows; it is the default when ORDER BY has no frame</td></tr>
      <tr><td>GROUPS</td><td>Peer groups of tied values: "the 2 previous distinct days"</td><td>Counting distinct ORDER BY values (Postgres, SQLite, DuckDB)</td></tr></table>
      <p><b>The trap:</b> <code>SUM(x) OVER (ORDER BY day)</code> means RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, so tied days share a total, and <code>LAST_VALUE(x) OVER (ORDER BY day)</code> returns the current row's peer group, not the last row. Write the frame out: <code>ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING</code> for LAST_VALUE.</p>` },
    { h: 'Logical order, QUALIFY and CTEs', body: `<p>SQL evaluates in this order: FROM and JOIN, WHERE, GROUP BY, HAVING, window functions, SELECT, DISTINCT, ORDER BY, LIMIT. Windows run after WHERE, which is why <code>WHERE rn = 1</code> fails and you need a subquery, a CTE, or <code>QUALIFY</code> (Snowflake, BigQuery, Databricks, DuckDB).</p>
      <ul><li><b>CTE inlining:</b> since PostgreSQL 12, a non-recursive CTE used once is inlined into the query like a subquery, unless you write <code>AS MATERIALIZED</code>.</li><li><b>Recursive CTEs</b> walk hierarchies (manager chains, category trees): an anchor query, a recursive part joined to the CTE, a stop condition, and cycle protection (a depth limit, or Postgres's <code>CYCLE</code> clause).</li></ul>
      <p class="callout">Gaps and islands, sessionization and retention get their own lesson: <a href="#/lesson/sql-patterns">SQL patterns interviews ask for</a>.</p>` }
  ],
  quiz: [
    { q: 'Latest row per customer from an events table, keeping all columns. Best tool?', a: ['GROUP BY customer', 'ROW_NUMBER() OVER (PARTITION BY customer ORDER BY ts DESC) = 1', 'DISTINCT', 'CROSS JOIN'], c: 1, why: 'The window keeps full rows; filter rn = 1.' },
    { q: 'Time since the previous event for the same order?', a: ['LEAD', 'LAG(ts) OVER (PARTITION BY order ORDER BY ts)', 'RANK', 'COUNT'], c: 1, why: 'LAG returns the previous row\'s value within the partition.' },
    { q: 'Two rows tie with ROW_NUMBER and no tie-breaker. Result?', a: ['Error', 'Non-deterministic: either row may get 1', 'Both get 1', 'Both removed'], c: 1, why: 'Add a tie-breaker column to ORDER BY.' },
    { q: 'SUM(amount) OVER (ORDER BY day) gives two tied days the same running total. Why?', a: ['A bug in the engine', 'The default frame is RANGE, so tied rows are one peer group', 'SUM ignores ties', 'ORDER BY is descending'], c: 1, why: 'Write ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW to step row by row.' },
    { q: 'Why can\'t you write WHERE rn = 1 in the same query that computes rn?', a: ['rn is a reserved word', 'Window functions run after WHERE', 'WHERE can\'t filter numbers', 'It works fine'], c: 1, why: 'Filter in an outer query, a CTE, or with QUALIFY.' }
  ],
  rules: ['<b>Window = calculate across related rows, keep every row.</b>', '<b>ROW_NUMBER = 1</b> for latest and dedupe (add a tie-breaker).', '<b>LAG / LEAD</b> for time between events.', '<b>SUM OVER</b> running totals; <b>RANK</b> top N per group.'],
  interview: 'Window functions compute over a partition of related rows without collapsing them. I use ROW_NUMBER for deduplication and latest-state, LAG/LEAD for durations between events, SUM OVER for running totals and RANK for top-N per group, always with a deterministic ORDER BY.'
});

/* ============ Warehouse vs lake vs lakehouse ============ */
DE_LESSONS.push({
  id: 'lake-warehouse', module: 'foundations', order: 4, icon: 'bucket', view: 'board',
  title: { en: 'Warehouse, lake or lakehouse?' },
  level: 'Beginner', minutes: 2, tags: ['data lake', 'warehouse', 'lakehouse', 'iceberg', 'delta', 's3', 'snowflake', 'databricks'],
  steps: [
    { title: { en: 'Then come the photos' }, short: { en: 'Warehouse' } },
    { title: { en: 'Files in cheap storage' }, short: { en: 'Data lake' } },
    { title: { en: 'Nobody is watching' }, short: { en: 'Half a file' } },
    { title: { en: 'Which copy is right?' }, short: { en: 'The mess' } },
    { title: { en: 'What is missing is a list' }, short: { en: 'The list' } },
    { title: { en: 'Lake plus list' }, short: { en: 'Lakehouse' } },
    { title: { en: 'One copy, many tools' }, short: { en: 'Many tools' } },
    { title: { en: 'Which one do you need?' }, short: { en: 'Which one' } },
    { title: { en: 'One road for the data' }, short: { en: 'The road' } }
  ],
  deep: [
    { h: 'Comparison', body: `<table><tr><th></th><th>Warehouse</th><th>Data lake</th><th>Lakehouse</th></tr><tr><td>Data</td><td>Structured tables</td><td>Anything (files)</td><td>Anything, tables via format</td></tr><tr><td>Storage cost</td><td>Higher</td><td>Lowest</td><td>Lowest</td></tr><tr><td>ACID / updates</td><td>Yes</td><td>No</td><td>Yes (Iceberg, Delta, Hudi)</td></tr><tr><td>Engines</td><td>Vendor's engine</td><td>Any</td><td>Any that speaks the format</td></tr><tr><td>Examples</td><td>Snowflake, BigQuery, Redshift, Synapse</td><td>S3, ADLS, GCS + Parquet</td><td>Databricks, Iceberg + Trino/Spark, Snowflake Iceberg tables</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Company situation</th><th>Pick</th></tr>
      <tr><td>A small team, data mostly from the app database and SaaS tools, BI is the goal</td><td>A managed warehouse (Snowflake, BigQuery). Add a lake later if needed.</td></tr>
      <tr><td>ML on images, text and logs; terabytes of raw events a day</td><td>A lakehouse: Parquet files with Iceberg or Delta on S3 / ADLS</td></tr>
      <tr><td>Several engines (Spark for ETL, Trino for ad-hoc, a warehouse for BI) on the same data</td><td>Iceberg tables as the single copy; engines read it directly</td></tr>
      <tr><td>Strict, governed finance reporting with many BI users</td><td>Gold tables served from a warehouse, even if built in a lakehouse</td></tr>
      <tr><td>Archive or compliance copy that's rarely read</td><td>Plain lake storage on a cold tier</td></tr></table>` },
    { h: 'Inmon vs Kimball, and what a lakehouse is', body: `<table><tr><th></th><th>Inmon</th><th>Kimball</th></tr>
      <tr><td>Shape</td><td>An enterprise warehouse in 3NF first, then departmental marts fed from it</td><td>A bus of conformed star schemas, built process by process</td></tr>
      <tr><td>Strength</td><td>One integrated, normalized source of truth</td><td>Fast to deliver, easy for analysts to query</td></tr>
      <tr><td>Cost</td><td>Slow to build before anyone gets a dashboard</td><td>Needs discipline to keep dimensions conformed</td></tr></table>
      <p>Most modern stacks are Kimball-style marts on top of a raw or integration layer (medallion bronze and silver, or Data Vault).</p>
      <p>The <b>lakehouse</b> paper (Armbrust et al., CIDR 2021) defines it as data in an open file format on low-cost object storage, plus a transactional metadata layer that gives ACID and versioning, plus warehouse-style performance features such as caching, indexing and data layout, so BI and ML run on one copy.</p>` },
    { h: 'Data mesh vs data fabric', body: `<p><b>Data mesh</b> (Zhamak Dehghani) is an organizational model with four principles: domain ownership, data as a product, a self-serve data platform, and federated computational governance. <b>Data fabric</b> is an industry term, mostly from Gartner and vendors, for metadata-driven integration technology; it has no vendor-neutral definition.</p>
      <p class="callout">Mesh is about who owns data; fabric is about tooling that connects it. A 50-person startup rarely needs a mesh: one small platform team is simpler.</p>` },
    { h: 'Separation of storage and compute', body: `<p>Modern platforms store data once (object storage) and spin compute up and down independently. You pay storage for what you keep and compute only while queries run. It also lets several teams use separate compute clusters on the same data without slowing each other.</p>` }
  ],
  quiz: [
    { q: 'You need ACID updates and deletes on cheap object storage, readable by Spark and Trino. What do you use?', a: ['CSV in S3', 'A table format like Iceberg or Delta', 'A bigger warehouse', 'A data swamp'], c: 1, why: 'Table formats add transactions and metadata over files, and are open to many engines.' },
    { q: 'Main risk of a plain data lake?', a: ['Too expensive', 'No transactions or schema enforcement, so it becomes a swamp', 'Cannot store images', 'Only one engine can read it'], c: 1, why: 'Without metadata and guarantees, data quality and discoverability collapse.' },
    { q: 'A 5-person team with only SaaS and database tables wants dashboards next month. Best start?', a: ['Build a lakehouse on Kubernetes', 'A managed warehouse', 'Raw files in S3', 'Kafka'], c: 1, why: 'Start simple; a managed warehouse covers structured BI needs fastest.' },
    { q: 'Which is one of data mesh\'s four principles?', a: ['One central data team owns all pipelines', 'Data as a product, owned by domain teams', 'Store everything in one warehouse', 'Use a single vendor'], c: 1, why: 'The four: domain ownership, data as a product, self-serve platform, federated computational governance.' },
    { q: 'Inmon vs Kimball in one line?', a: ['Both build only star schemas', 'Inmon builds an integrated 3NF warehouse first, Kimball builds conformed star schemas process by process', 'Kimball forbids marts', 'Inmon is for streaming'], c: 1, why: 'Top-down integration vs bottom-up dimensional marts.' }
  ],
  rules: ['<b>Warehouse</b> for structured, governed, fast SQL.', '<b>Lake</b> for cheap storage of anything — never without a table format.', '<b>Lakehouse</b> = lake files + Iceberg/Delta for ACID and openness.', '<b>Separate storage and compute.</b>'],
  interview: 'A warehouse gives managed, reliable SQL on structured data at a higher cost; a lake stores anything cheaply as files but has no guarantees; a lakehouse adds an open table format like Iceberg or Delta to lake files for ACID, updates and multi-engine access. Many teams combine a lakehouse for raw and large data with a warehouse for curated BI tables.'
});

/* ============ Distributed processing ============ */
DE_LESSONS.push({
  id: 'distributed-processing', module: 'foundations', order: 13, icon: 'cube', view: 'board',
  title: { en: 'Many computers, one job (how Spark works)' },
  level: 'Intermediate', minutes: 2, tags: ['spark', 'shuffle', 'partition', 'executor', 'skew', 'mapreduce', 'parallel'],
  steps: [
    { title: { en: 'A terabyte by the morning' }, short: { en: 'The problem' } },
    { title: { en: 'One driver plans the work' }, short: { en: 'Driver' } },
    { title: { en: 'Work that needs nobody else' }, short: { en: 'Narrow' } },
    { title: { en: 'Riyadh is everywhere' }, short: { en: 'Spread out' } },
    { title: { en: 'The shuffle' }, short: { en: 'Shuffle' } },
    { title: { en: 'Five hours to six minutes' }, short: { en: 'Last sum' } },
    { title: { en: 'Copy the tiny table' }, short: { en: 'Broadcast' } },
    { title: { en: 'One huge pile' }, short: { en: 'Skew' } },
    { title: { en: 'Two things to look at' }, short: { en: 'Slow job' } },
    { title: { en: 'Or just one machine' }, short: { en: 'One machine' } }
  ],
  deep: [
    { h: 'Spark vocabulary', body: `<table><tr><th>Term</th><th>Meaning</th></tr><tr><td>Driver</td><td>Runs your program, builds the plan, schedules tasks.</td></tr><tr><td>Executor</td><td>Worker process that runs tasks and caches data.</td></tr><tr><td>Partition</td><td>A chunk of data processed by one task.</td></tr><tr><td>Narrow transformation</td><td>Each output partition depends on one input partition (filter, select, map).</td></tr><tr><td>Wide transformation</td><td>Needs data from many partitions → shuffle (groupBy, join, distinct, orderBy).</td></tr><tr><td>Stage</td><td>A set of tasks between shuffles.</td></tr><tr><td>Lazy evaluation</td><td>Nothing runs until an action (write, count, collect).</td></tr></table>` },
    { h: 'Making jobs faster', body: `<ul><li><b>Filter and select early</b> so less data is shuffled (predicate and projection pushdown into Parquet).</li><li><b>Broadcast joins</b> for small dimension tables: send the small table to every executor, no shuffle of the big one.</li><li><b>Right-size partitions</b> (~100–200 MB); avoid thousands of tiny files.</li><li><b>Adaptive Query Execution (AQE)</b> coalesces partitions and splits skewed ones at runtime.</li><li><b>Salting</b> hot keys: add a random suffix, aggregate, then aggregate again.</li></ul>` },
    { h: 'Adaptive Query Execution: the defaults (Spark 4.3)', body: `<table><tr><th>What AQE does at run time</th><th>Default trigger</th></tr>
      <tr><td>Coalesces small post-shuffle partitions</td><td>Advisory partition size 64 MB</td></tr>
      <tr><td>Switches a sort-merge join to a broadcast or shuffled hash join when one side turns out small</td><td>Broadcast threshold 10 MB</td></tr>
      <tr><td>Splits a skewed partition into smaller tasks</td><td>Larger than 5 times the median partition and larger than 256 MB</td></tr></table>
      <p>AQE is on by default. Join hints win over the planner, in this priority: BROADCAST, MERGE, SHUFFLE_HASH, SHUFFLE_REPLICATE_NL. The modern skew answer: confirm AQE is on, read task times in the Spark UI, broadcast if one side is small, and salt keys only for aggregation skew.</p>` },
    { h: 'Questions that come up in every Spark interview', body: `<table><tr><th>Pair</th><th>Difference</th></tr>
      <tr><td>Job, stage, task</td><td>An action starts a job; shuffles cut it into stages; each stage runs one task per partition</td></tr>
      <tr><td>repartition vs coalesce</td><td>repartition(n) does a full shuffle to any number; coalesce(n) merges partitions without a full shuffle, so it can only reduce</td></tr>
      <tr><td>Writer partitionBy</td><td>Not a shuffle: it lays files out in folders by column value on write</td></tr>
      <tr><td>cache vs checkpoint</td><td>cache keeps data in memory or disk but keeps the lineage; checkpoint writes to reliable storage and cuts the lineage</td></tr>
      <tr><td>RDD vs DataFrame vs Dataset</td><td>RDD: low-level objects, no optimizer. DataFrame: named columns optimized by Catalyst and run by Tungsten. Dataset: typed DataFrame (Scala and Java)</td></tr>
      <tr><td>spark.sql.shuffle.partitions</td><td>Defaults to 200; AQE coalesces them at run time</td></tr>
      <tr><td>collect()</td><td>Pulls every row to the driver: the classic driver out-of-memory</td></tr></table>` },
    { h: 'Do you even need Spark?', body: `<p>Many datasets fit on one machine. DuckDB or Polars can process tens of GBs on a laptop, and warehouses do distributed processing for you behind SQL. Reach for Spark when data is truly large, or you need its ecosystem (streaming, ML, lakehouse writes).</p>` },
    { h: 'When to use which engine', body: `<table><tr><th>Job</th><th>Pick</th></tr>
      <tr><td>A few GB of CSV or Parquet for an analyst's notebook</td><td>DuckDB or Polars on one machine: no cluster to start or pay for</td></tr>
      <tr><td>Transformations on tables already in Snowflake or BigQuery</td><td>Plain SQL (often via dbt): the warehouse distributes it for you</td></tr>
      <tr><td>Terabytes of raw files in a lake, complex Python logic, writing Iceberg or Delta</td><td>Spark (Databricks, EMR, Dataproc)</td></tr>
      <tr><td>Results needed within seconds of each event</td><td>A stream processor (Flink, Spark Structured Streaming)</td></tr></table>
      <p><b>The flip side of distribution:</b> every machine adds start-up time, network shuffles and failure modes. A job that fits on one machine is almost always cheaper and simpler there.</p>` }
  ],
  quiz: [
    { q: 'Which operation causes a shuffle?', a: ['filter', 'select', 'groupBy(city)', 'withColumn'], c: 2, why: 'Grouping needs all rows with the same key on one machine.' },
    { q: 'All tasks finish in 1 minute except one that takes 20. Likely cause?', a: ['Too few executors', 'Data skew on a hot key', 'Lazy evaluation', 'Parquet compression'], c: 1, why: 'One partition holds far more data than the rest.' },
    { q: 'Joining a 2 TB fact table to a 5 MB city table. Best strategy?', a: ['Shuffle both', 'Broadcast the small table', 'Collect both to the driver', 'Sort both first'], c: 1, why: 'A broadcast join avoids shuffling the big table.' },
    { q: 'You need 10 output files from 400 partitions without a full shuffle. Which call?', a: ['repartition(10)', 'coalesce(10)', 'partitionBy(10)', 'cache()'], c: 1, why: 'coalesce merges partitions without a full shuffle; repartition would shuffle everything.' },
    { q: 'The driver runs out of memory right after a job finishes its stages. Most likely cause?', a: ['Too many executors', 'A collect() pulled every row to the driver', 'Parquet compression', 'AQE'], c: 1, why: 'Write results out, or take a sample, instead of collecting a large result.' }
  ],
  rules: ['<b>Partitions are the unit of parallelism.</b>', '<b>Narrow steps are cheap; wide steps shuffle</b> — minimize them.', '<b>Filter and select early; broadcast small tables.</b>', '<b>Watch for skew;</b> use AQE or salting.', '<b>Don\'t use Spark for small data.</b>'],
  interview: 'Spark\'s driver turns code into stages of tasks; executors process partitions in parallel. Narrow transformations run locally, while wide ones like groupBy and join shuffle data across the network, which dominates cost. I filter and project early, broadcast small tables, size partitions sensibly, and handle skew with AQE or salting.'
});
