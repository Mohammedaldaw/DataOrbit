window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 01 · Foundations (part 2). */

/* ============ 6. Transactions and ACID ============ */
DE_LESSONS.push({
  id: 'transactions-acid', module: 'foundations', order: 6, icon: 'lock', view: 'iso',
  title: { en: 'Transactions and ACID' },
  level: 'Beginner', minutes: 7, tags: ['acid', 'atomicity', 'isolation', 'commit', 'rollback', 'race condition', 'locking'],
  metrics: [
    { id: 'sara', label: { en: "Sara's wallet" }, v: '500 SAR' },
    { id: 'omar', label: { en: "Omar's wallet" }, v: '100 SAR' },
    { id: 'total', label: { en: 'Money in system' }, v: '600 SAR' }
  ],
  nodes: [
    { id: 'app', gx: 0, gy: 1, label: 'Wallet app', sub: 'send 200 SAR', icon: 'app', tone: 'user' },
    { id: 'db', gx: 2, gy: 1, label: 'Postgres', sub: 'BEGIN … COMMIT', icon: 'db', tone: 'store', size: 1.15 },
    { id: 'a', gx: 3.8, gy: 0.2, label: 'Sara', sub: 'account A', icon: 'user', tone: 'src' },
    { id: 'b', gx: 3.8, gy: 1.8, label: 'Omar', sub: 'account B', icon: 'user', tone: 'serve' },
    { id: 'wal', gx: 2, gy: 2.7, label: 'WAL', sub: 'write-ahead log', icon: 'log', tone: 'proc', hidden: true },
    { id: 'app2', gx: 0, gy: -0.4, label: 'Second phone', sub: 'same account', icon: 'app', tone: 'user', hidden: true }
  ],
  edges: [
    { id: 'q', from: 'app', to: 'db', tone: 'write' },
    { id: 'da', from: 'db', to: 'a', tone: 'write' },
    { id: 'dbB', from: 'db', to: 'b', tone: 'write' },
    { id: 'w', from: 'db', to: 'wal', tone: 'write', hidden: true },
    { id: 'q2', from: 'app2', to: 'db', tone: 'write', hidden: true }
  ],
  tables: [
    { id: 'tSql', dock: 'tr', title: 'the transfer', cols: ['SQL'], rows: [['BEGIN;'], ['UPDATE accounts SET balance = balance - 200 WHERE id = A;'], ['UPDATE accounts SET balance = balance + 200 WHERE id = B;'], ['COMMIT;']] }
  ],
  steps: [
    { title: { en: 'Sending money is two writes' }, short: { en: 'Two writes' },
      say: { en: `Sara sends Omar two hundred riyals in a wallet app. For the database that's two separate writes: subtract two hundred from Sara, add two hundred to Omar. What happens if something breaks between them?` },
      do: [{ flow: 'q', label: 'send 200' }, { focus: ['app', 'db', 'a', 'b', 'tSql'] }] },
    { title: { en: 'The crash in the middle' }, short: { en: 'Crash' },
      say: { en: `The first write succeeds: Sara now has three hundred. Then the server crashes before Omar gets his money. Without transactions, two hundred riyals just vanished. Sara is angry, Omar is waiting, and finance can't reconcile.` },
      do: [{ flow: 'da', label: '−200', tone: 'write' }, { state: 'db', s: 'err' }, { state: 'b', s: 'warn' }, { metric: 'sara', v: '300 SAR' }, { metric: 'total', v: '400 SAR ✗', tone: 'err' },
        { note: 'db', text: { en: 'crash after write 1!' } }] },
    { title: { en: 'Atomicity: all or nothing' }, short: { en: 'Atomic' },
      say: { en: `A transaction groups the two writes between begin and commit. Atomicity means all or nothing: if anything fails before commit, the database rolls back, and Sara still has five hundred. Money is never half-moved.` },
      do: [{ state: 'db', s: 'ok' }, { state: 'b', s: '' }, { flow: 'da', label: 'ROLLBACK', tone: 'ok', reverse: true }, { metric: 'sara', v: '500 SAR' }, { metric: 'total', v: '600 SAR', tone: 'ok' },
        { rows: 'tSql', set: [{ c: ['BEGIN;'], t: 'read' }, ['UPDATE … − 200 (A)'], ['UPDATE … + 200 (B)'], { c: ['COMMIT;  -- or ROLLBACK on any error'], t: 'new' }] }] },
    { title: { en: 'Commit moves both' }, short: { en: 'Commit' },
      say: { en: `When both updates succeed and we commit, the change becomes visible all at once. Sara has three hundred, Omar has three hundred, and the total in the system is still six hundred.` },
      do: [{ flow: 'da', label: '−200' }, { flow: 'dbB', label: '+200', delay: 300 }, { metric: 'sara', v: '300 SAR' }, { metric: 'omar', v: '300 SAR', tone: 'ok' }, { metric: 'total', v: '600 SAR', tone: 'ok' }, { state: 'a', s: 'ok' }, { state: 'b', s: 'ok' }] },
    { title: { en: 'Consistency: rules always hold' }, short: { en: 'Consistent' },
      say: { en: `Consistency means every transaction leaves the data valid. A check constraint says a balance can't go below zero. If Sara tries to send six hundred, the database refuses, and the whole transaction rolls back.` },
      do: [{ flow: 'q', label: 'send 600', tone: 'err' }, { state: 'db', s: 'warn' }, { rows: 'tSql', set: [['CHECK (balance >= 0)'], { c: ['ERROR: violates check constraint'], t: 'bad' }, { c: ['→ ROLLBACK'], t: 'new' }] }] },
    { title: { en: 'Isolation: two phones at once' }, short: { en: 'Isolation' },
      say: { en: `Now a classic bug. Sara taps send on two phones at the same moment, two hundred each, with three hundred in her wallet. Each phone reads three hundred, works out one hundred, and saves it. Omar gets four hundred, Sara still has one hundred. Two hundred riyals appeared from nowhere. One fix is to lock the row with select for update: the second phone waits, then reads one hundred. Or use a stricter isolation level: the second transfer fails with a serialization error, and the app retries.` },
      do: [{ show: ['app2', 'q2'] }, { flow: 'q', label: 'send 200' }, { flow: 'q2', label: 'send 200' }, { metric: 'sara', v: '100 SAR' }, { metric: 'omar', v: '700 SAR' }, { metric: 'total', v: '800 SAR ✗', tone: 'err' },
        { rows: 'tSql', set: [{ c: ['T1: SELECT balance → 300, SET balance = 100'], t: 'read' }, { c: ['T2: SELECT balance → 300, SET balance = 100'], t: 'read' }, { c: ['one debit lost: +200 SAR from nowhere'], t: 'bad' }, { c: ['fix: SELECT … FOR UPDATE, or Serializable + retry'], t: 'new' }] }] },
    { title: { en: 'Durability: survives a crash' }, short: { en: 'Durable' },
      say: { en: `Durability means once the app says transfer complete, it stays complete, even if power is cut a second later. The database writes the change to its write-ahead log on disk before confirming the commit, and replays that log after a restart.` },
      do: [{ show: ['app2', 'q2', 'wal', 'w'] }, { flow: 'w', label: 'fsync', count: 2 }, { state: 'wal', s: 'ok' }, { metric: 'sara', v: '300 SAR' }, { metric: 'omar', v: '300 SAR', tone: 'ok' }, { metric: 'total', v: '600 SAR', tone: 'ok' }] },
    { title: { en: 'Why data engineers care' }, short: { en: 'For DE' },
      say: { en: `This matters for you too. When your pipeline loads a table, wrap the delete and insert in one transaction, so dashboards never see half a day. And the write-ahead log you just saw is exactly what CDC tools read to copy changes into your platform.` },
      do: [{ show: ['app2', 'q2', 'wal', 'w'] }, { focus: ['wal', 'db', 'w'] }, { label: 'wal', text: 'WAL', sub: 'CDC tools read this log' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `ACID: atomic, all or nothing; consistent, rules always hold; isolated, concurrent work doesn't corrupt data; durable, committed means saved. Put related writes in one transaction, and lock rows when you read then update.` },
      do: [{ show: ['wal', 'w'] }, { flow: 'da', label: '−200' }, { flow: 'dbB', label: '+200', delay: 300 }, { flow: 'w', delay: 600 }] }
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
      <p class="callout">The PostgreSQL rows come from its isolation docs; the others are well-known defaults, but check your engine's docs before relying on them. The anomaly grid, MVCC, snapshot isolation vs SSI and write skew get their own lesson: <a href="#/lesson/isolation-mvcc">Isolation levels and MVCC</a>.</p>` }  ],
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

/* ============ 7. SQL joins ============ */
DE_LESSONS.push({
  id: 'sql-joins', module: 'foundations', order: 7, icon: 'filter', view: 'iso',
  title: { en: 'SQL joins, and the fan-out trap' },
  level: 'Beginner', minutes: 7, tags: ['join', 'inner join', 'left join', 'fan-out', 'duplicates', 'sql'],
  metrics: [
    { id: 'rows', label: { en: 'Result rows' }, v: '—' },
    { id: 'rev', label: { en: 'Revenue reported' }, v: '—' },
    { id: 'true', label: { en: 'Real revenue' }, v: '244 SAR' }
  ],
  nodes: [
    { id: 'c', gx: 0, gy: 0, label: 'customers', sub: '3 rows', icon: 'users', tone: 'src' },
    { id: 'o', gx: 0, gy: 2, label: 'orders', sub: '3 rows', icon: 'table', tone: 'store' },
    { id: 'j', gx: 2, gy: 1, label: 'JOIN', sub: 'ON customer_id', icon: 'filter', tone: 'proc', size: 1.1 },
    { id: 'r', gx: 4, gy: 1, label: 'result', sub: '', icon: 'table', tone: 'serve' },
    { id: 'p', gx: 2, gy: 3, label: 'payments', sub: '2 rows for order 101', icon: 'key', tone: 'stream', hidden: true }
  ],
  edges: [
    { id: 'ec', from: 'c', to: 'j', tone: 'read' },
    { id: 'eo', from: 'o', to: 'j', tone: 'read' },
    { id: 'er', from: 'j', to: 'r', tone: 'write' },
    { id: 'ep', from: 'p', to: 'j', tone: 'read', hidden: true }
  ],
  tables: [
    { id: 'tIn', dock: 'tr', title: 'customers · orders', cols: ['customers', 'orders'], rows: [['C1 Sara', '101 → C1 · 74'], ['C2 Omar', '102 → C1 · 52'], ['C3 Lina (no orders)', '103 → C2 · 118']] },
    { id: 'tOut', dock: 'br', title: 'result', cols: ['customer', 'order', 'SAR'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'Two tables, one question' }, short: { en: 'The setup' },
      say: { en: `Marketing asks: how much has each customer spent? Customers live in one table, orders in another, linked by customer id. Sara has two orders, Omar has one, and Lina signed up last week but hasn't ordered yet.` },
      do: [{ focus: ['c', 'o', 'tIn'] }] },
    { title: { en: 'INNER JOIN: only matches' }, short: { en: 'Inner' },
      say: { en: `An inner join keeps only rows that match on both sides. Each order finds its customer, so we get three rows. But notice: Lina disappeared. If marketing wants to find customers who never ordered, an inner join silently hides them.` },
      do: [{ flow: 'ec', count: 2 }, { flow: 'eo', count: 2, delay: 200 }, { flow: 'er', label: '3 rows', delay: 1300 },
        { rows: 'tOut', set: [{ c: ['Sara', '101', '74'], t: 'new' }, { c: ['Sara', '102', '52'], t: 'new' }, { c: ['Omar', '103', '118'], t: 'new' }], mark: [0, 1, 2] }, { metric: 'rows', v: '3' }, { metric: 'rev', v: '244 SAR', tone: 'ok' },
        { note: 'r', text: { en: 'Lina is missing' } }] },
    { title: { en: 'LEFT JOIN: keep everyone' }, short: { en: 'Left' },
      say: { en: `A left join keeps every row from the left table, customers, even without a match. Lina comes back with null in the order columns. Now "customers who never ordered" is just: where order id is null.` },
      do: [{ flow: 'ec', count: 3, gap: 280 }, { flow: 'eo', count: 2, delay: 200 }, { flow: 'er', label: '4 rows', delay: 1300 },
        { rows: 'tOut', set: [['Sara', '101', '74'], ['Sara', '102', '52'], ['Omar', '103', '118'], { c: ['Lina', 'null', 'null'], t: 'hot' }], mark: [3] }, { metric: 'rows', v: '4' }] },
    { title: { en: 'A right-table filter in WHERE turns LEFT into INNER' }, short: { en: 'ON vs WHERE' },
      say: { en: `Marketing now wants orders over sixty riyals, but still every customer. Put that filter in WHERE and the null rows fail it, so Lina vanishes and the left join quietly turns inner. In the ON clause, Lina stays.` },
      do: [{ flow: 'ec', count: 3, gap: 280 }, { flow: 'eo', count: 2, delay: 200 }, { flow: 'er', label: 'WHERE: 2 · ON: 3', delay: 1300 },
        { rows: 'tOut', set: [{ c: ['WHERE o.SAR > 60', '2 rows', 'Lina dropped'], t: 'bad' }, ['Sara', '101', '74'], ['Omar', '103', '118'], { c: ['ON … AND o.SAR > 60', '3 rows', 'Lina kept'], t: 'new' }, { c: ['Lina', 'null', 'null'], t: 'hot' }], mark: [0, 3] },
        { metric: 'rows', v: { en: 'WHERE 2 · ON 3' }, tone: 'warn' }, { label: 'j', text: 'LEFT JOIN', sub: 'ON customer_id AND o.SAR > 60' }] },
    { title: { en: 'NOT EXISTS, not NOT IN, for "never ordered"' }, short: { en: 'Anti join' },
      say: { en: `Who never ordered? NOT EXISTS returns Lina, once, with no fan-out. NOT IN looks the same, until one order has a null customer id. Then the comparison is unknown for everyone, and it returns nothing.` },
      do: [{ flow: 'ec', count: 2 },
        { rows: 'tOut', set: [{ c: ['NOT EXISTS (an order for c)', 'anti join', 'Lina'], t: 'new' }, ['EXISTS (an order for c)', 'semi join', 'Sara, Omar (once each)'], { c: ['NOT IN (SELECT customer_id …)', 'if one order has customer_id NULL', '0 rows'], t: 'bad' }], mark: [0, 2] },
        { metric: 'rows', v: '1', tone: 'ok' }, { label: 'j', text: 'NOT EXISTS', sub: 'anti join: keep left rows with no match' }] },
    { title: { en: 'Then someone adds payments' }, short: { en: 'Add payments' },
      say: { en: `Now finance wants the payment method too, so someone joins the payments table. But order one oh one was paid in two parts: half with a card, half with wallet credit. That's two payment rows for one order.` },
      do: [{ show: ['p', 'ep'] }, { focus: ['p', 'ep', 'j'] }, { label: 'j', text: 'JOIN', sub: 'ON customer_id' },
        { rows: 'tOut', set: [['Sara', '101', '74'], ['Sara', '102', '52'], ['Omar', '103', '118']] }, { metric: 'rows', v: '3' }] },
    { title: { en: 'The fan-out trap' }, short: { en: 'Fan-out' },
      say: { en: `Look what happens. Order one oh one matches two payment rows, so it appears twice, and its seventy four riyals are counted twice. Revenue now shows three hundred eighteen instead of two hundred forty four. No error, no warning, just a wrong number on the CEO's dashboard. This is the most common SQL bug in analytics.` },
      do: [{ show: ['p', 'ep'] }, { flow: 'ep', label: '2 rows', tone: 'err', count: 2 }, { flow: 'er', label: 'duplicated!', tone: 'err', delay: 1200 }, { state: 'r', s: 'err' },
        { rows: 'tOut', set: [{ c: ['Sara', '101 (card)', '74'], t: 'bad' }, { c: ['Sara', '101 (wallet)', '74'], t: 'bad' }, ['Sara', '102', '52'], ['Omar', '103', '118']], mark: [0, 1] },
        { metric: 'rows', v: '4' }, { metric: 'rev', v: '318 SAR ✗', tone: 'err' }] },
    { title: { en: 'Fix: aggregate before joining' }, short: { en: 'The fix' },
      say: { en: `The fix: know the grain of every table. Payments has many rows per order, so aggregate it to one row per order first, then join. Each order appears once, and revenue is back to two hundred forty four.` },
      do: [{ show: ['p', 'ep'] }, { label: 'p', text: 'payments (agg)', sub: '1 row per order' }, { flow: 'ep', label: 'GROUP BY order', tone: 'ok' }, { flow: 'er', label: '3 rows', delay: 1100 }, { state: 'r', s: 'ok' },
        { rows: 'tOut', set: [{ c: ['Sara', '101 (card+wallet)', '74'], t: 'new' }, ['Sara', '102', '52'], ['Omar', '103', '118']], mark: [0] }, { metric: 'rows', v: '3' }, { metric: 'rev', v: '244 SAR', tone: 'ok' }] },
    { title: { en: 'Test the row count' }, short: { en: 'Test it' },
      say: { en: `Make it a habit: after every join, compare the row count with what you expect. If orders has three rows, a join that adds details to orders must still return three. Add a uniqueness test on order id in your model, so a future fan-out fails loudly.` },
      do: [{ show: ['p', 'ep'] }, { label: 'r', text: 'result', sub: 'test: unique(order_id) · 3 in = 3 out' }, { metric: 'rows', v: { en: '3 in → 3 out' }, tone: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Inner join keeps matches only; left join keeps every row on the left. Before joining, know each table's grain. Aggregate the many side first, and check row counts after every join.` },
      do: [{ show: ['p', 'ep'] }, { flow: 'ec' }, { flow: 'eo', delay: 200 }, { flow: 'ep', delay: 400, tone: 'ok' }, { flow: 'er', delay: 1300 }] }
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
      <p class="callout">How the engine actually runs a join (nested loop, hash, sort-merge) and how to read the plan is its own lesson: <a href="#/lesson/join-algorithms">Join algorithms and EXPLAIN</a>.</p>` }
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

/* ============ 8. Window functions ============ */
DE_LESSONS.push({
  id: 'window-functions', module: 'foundations', order: 8, icon: 'log', view: 'iso',
  title: { en: 'Window functions' },
  level: 'Intermediate', minutes: 7, tags: ['row_number', 'rank', 'lag', 'running total', 'partition by', 'dedupe', 'sql'],
  metrics: [
    { id: 'rows', label: { en: 'Rows kept' }, v: '—' },
    { id: 'fn', label: { en: 'Function' }, v: '—' }
  ],
  nodes: [
    { id: 'ev', gx: 0, gy: 1, label: 'order_status_events', sub: 'many rows per order', icon: 'log', tone: 'src', size: 1.1 },
    { id: 'win', gx: 2.2, gy: 1, label: 'OVER (…)', sub: 'PARTITION BY · ORDER BY', icon: 'layers', tone: 'proc', size: 1.15 },
    { id: 'out', gx: 4.4, gy: 1, label: 'result', sub: 'every row kept', icon: 'table', tone: 'serve' },
    { id: 'gb', gx: 2.2, gy: 2.8, label: 'GROUP BY', sub: 'collapses rows', icon: 'filter', tone: 'store', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'ev', to: 'win', tone: 'read' },
    { id: 'e2', from: 'win', to: 'out', tone: 'write' },
    { id: 'eg', from: 'ev', to: 'gb', tone: 'muted', hidden: true }
  ],
  tables: [
    { id: 'tE', dock: 'tr', w: 420, title: 'order status events', cols: ['order', 'status', 'at', 'n'], rows: [['101', 'placed', '19:02', ''], ['101', 'picked_up', '19:21', ''], ['101', 'delivered', '19:40', ''], ['102', 'placed', '19:05', ''], ['102', 'cancelled', '19:09', '']] },
    { id: 'tR', dock: 'br', w: 420, title: 'result', cols: ['…'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'Events, not states' }, short: { en: 'Events' },
      say: { en: `In the delivery app, every status change is a new row: placed, picked up, delivered. Order one oh one has three rows. The most common question is simple: what is the latest status of each order? Let's see why window functions are the tool for this.` },
      do: [{ focus: ['ev', 'tE'] }] },
    { title: { en: 'GROUP BY collapses' }, short: { en: 'GROUP BY' },
      say: { en: `GROUP BY order gives one row per order, but it collapses everything. You can get the max time, but not the status that goes with that time without another join. You lose the row's details.` },
      do: [{ show: ['gb', 'eg'] }, { flow: 'eg', tone: 'muted', count: 2 }, { label: 'gb', text: 'GROUP BY order', sub: 'MAX(at) ✓ · its status? ✗' }] },
    { title: { en: 'A window looks at neighbours' }, short: { en: 'The window' },
      say: { en: `A window function calculates across a group of related rows, but keeps every row. Partition by order groups each order's events, and order by time, descending, sorts them newest first. Then row number counts one, two, three inside each partition.` },
      do: [{ hide: ['gb', 'eg'] }, { flow: 'e1', count: 3, gap: 280 }, { state: 'win', s: 'hot' }, { metric: 'fn', v: 'ROW_NUMBER()' },
        { rows: 'tE', set: [{ c: ['101', 'delivered', '19:40', '1'], t: 'hot' }, ['101', 'picked_up', '19:21', '2'], ['101', 'placed', '19:02', '3'], { c: ['102', 'cancelled', '19:09', '1'], t: 'hot' }, ['102', 'placed', '19:05', '2']], mark: [0, 3] }] },
    { title: { en: 'Keep row number one' }, short: { en: 'Latest' },
      say: { en: `Now keep only rows where the number is one. One row per order, with its real latest status: one oh one delivered, one oh two cancelled. This exact pattern also deduplicates data and builds current state from change events.` },
      do: [{ flow: 'e2', label: 'WHERE rn = 1', count: 2 }, { state: 'win', s: 'ok' }, { metric: 'rows', v: '2' },
        { rows: 'tR', set: [{ c: ['101', 'delivered', '19:40'], t: 'new' }, { c: ['102', 'cancelled', '19:09'], t: 'new' }], mark: [0, 1] }] },
    { title: { en: 'LAG: time between steps' }, short: { en: 'LAG' },
      say: { en: `LAG looks at the previous row in the window. Subtract the previous time from the current one, and you get how long each step took: nineteen minutes for the restaurant to hand over, nineteen more for the drive. Operations uses this every day to find slow restaurants.` },
      do: [{ flow: 'e1', count: 2 }, { flow: 'e2', delay: 900 }, { metric: 'fn', v: 'LAG(at)' }, { metric: 'rows', v: '5' },
        { rows: 'tR', set: [['101', 'placed', '—'], { c: ['101', 'picked_up', '+19 min'], t: 'hot' }, { c: ['101', 'delivered', '+19 min'], t: 'hot' }, ['102', 'placed', '—'], ['102', 'cancelled', '+4 min']], mark: [1, 2] }] },
    { title: { en: 'Running totals and ranking' }, short: { en: 'SUM · RANK' },
      say: { en: `Two more you'll use constantly. Sum over, ordered by day, gives a running total, like revenue month to date. And rank over, partitioned by city, ordered by orders, gives the top three restaurants in each city, in one query.` },
      do: [{ flow: 'e1', count: 2 }, { flow: 'e2', delay: 900 }, { metric: 'fn', v: 'SUM · RANK' },
        { rows: 'tR', set: [['Riyadh', 'Shawarma House', '#1'], ['Riyadh', 'Burger Lab', '#2'], ['Riyadh', 'Kabsa Corner', '#3'], ['Jeddah', 'Mandi Place', '#1'], ['Jeddah', 'Falafel Co', '#2']] }] },
    { title: { en: 'Default frame: tied rows share one running total' }, short: { en: 'Frame trap' },
      say: { en: `Running totals hide a trap. With order by and no frame, the default is range, so the two rows on the twenty first both show one eighty. An explicit rows frame makes them climb, one fifty then one eighty.` },
      do: [{ flow: 'e1', count: 2 }, { flow: 'e2', delay: 900 }, { metric: 'fn', v: 'SUM() OVER (ORDER BY day)' },
        { rows: 'tR', set: [['11-20', '100 SAR', 'RANGE 100 · ROWS 100'], { c: ['11-21', '50 SAR', 'RANGE 180 · ROWS 150'], t: 'bad' }, { c: ['11-21', '30 SAR', 'RANGE 180 · ROWS 180'], t: 'bad' }, ['11-22', '20 SAR', 'RANGE 200 · ROWS 200'], { c: ['fix', 'ROWS BETWEEN UNBOUNDED PRECEDING', 'AND CURRENT ROW'], t: 'new' }], mark: [1, 2, 4] }, { metric: 'rows', v: '4' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Need a value from related rows but want to keep every row? Use a window. Partition by defines the group, order by defines the sequence. Row number equals one for latest or dedupe, LAG for time between events, SUM over for running totals, RANK for top N per group.` },
      do: [{ flow: 'e1', count: 2 }, { flow: 'e2', delay: 900 }] }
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
      <p class="callout">Gaps and islands, sessionization and retention get their own lesson: <a href="#/lesson/sql-patterns">SQL interview patterns</a>.</p>` }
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

/* ============ 9. Warehouse vs lake vs lakehouse ============ */
DE_LESSONS.push({
  id: 'lake-warehouse', module: 'foundations', order: 9, icon: 'bucket', view: 'iso',
  title: { en: 'Warehouse vs lake vs lakehouse' },
  level: 'Beginner', minutes: 7, tags: ['data lake', 'warehouse', 'lakehouse', 'iceberg', 'delta', 's3', 'snowflake', 'databricks'],
  metrics: [
    { id: 'cost', label: { en: 'Storage cost' }, v: '—' },
    { id: 'types', label: { en: 'Data types' }, v: '—' },
    { id: 'trust', label: { en: 'Reliability' }, v: '—' }
  ],
  zones: [
    { id: 'zW', gx: 2.5, gy: -0.5, gw: 2, gh: 1.4, label: 'Warehouse', tone: 'serve' },
    { id: 'zL', gx: 2.5, gy: 1.4, gw: 2, gh: 1.6, label: 'Data lake', tone: 'store', hidden: true }
  ],
  nodes: [
    { id: 'tab', gx: 0, gy: 0, label: 'Orders, payments', sub: 'structured rows', icon: 'table', tone: 'src' },
    { id: 'img', gx: 0, gy: 1.5, label: 'Food photos, reviews', sub: 'images · text', icon: 'file', tone: 'src', hidden: true },
    { id: 'gps', gx: 0, gy: 2.6, label: 'GPS + app logs', sub: 'JSON, TBs per day', icon: 'stream', tone: 'src', hidden: true },
    { id: 'wh', gx: 3.5, gy: 0.2, label: 'Snowflake / BigQuery', sub: 'SQL · managed', icon: 'layers', tone: 'serve', size: 1.15 },
    { id: 's3', gx: 3.5, gy: 2.2, label: 'S3 / ADLS', sub: 'files · cheap', icon: 'bucket', tone: 'store', size: 1.2, hidden: true },
    { id: 'meta', gx: 5.3, gy: 2.2, label: 'Iceberg / Delta', sub: 'table format', icon: 'key', tone: 'proc', hidden: true },
    { id: 'eng', gx: 5.3, gy: 0.8, label: 'Spark · Trino · DuckDB', sub: 'any engine', icon: 'gear', tone: 'user', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'tab', to: 'wh', tone: 'write' },
    { id: 'e2', from: 'img', to: 's3', tone: 'write', hidden: true },
    { id: 'e3', from: 'gps', to: 's3', tone: 'write', hidden: true },
    { id: 'e4', from: 's3', to: 'meta', tone: 'write', hidden: true },
    { id: 'e5', from: 'meta', to: 'eng', tone: 'read', hidden: true },
    { id: 'e6', from: 'meta', to: 'wh', tone: 'read', hidden: true, route: 'yx' }
  ],
  steps: [
    { title: { en: 'The warehouse: clean and fast' }, short: { en: 'Warehouse' },
      say: { en: `A data warehouse like Snowflake or BigQuery stores structured, modeled tables and answers SQL fast. It's managed, reliable, with transactions and access control. Finance and BI love it. But storage and compute cost more, and it's built for tables, not photos or raw logs.` },
      do: [{ flow: 'e1', count: 2 }, { focus: ['tab', 'wh', 'e1', 'zW'] }, { metric: 'cost', v: '$$$' }, { metric: 'types', v: { en: 'tables' } }, { metric: 'trust', v: { en: 'high' }, tone: 'ok' }] },
    { title: { en: 'Not everything is a table' }, short: { en: 'Other data' },
      say: { en: `But the delivery app also has food photos, review text, and terabytes of GPS and app logs every day. The ML team wants all of it raw, for training models. Loading all that into a warehouse is expensive and awkward.` },
      do: [{ show: ['img', 'gps'] }, { focus: ['img', 'gps'] }] },
    { title: { en: 'The lake: cheap files for anything' }, short: { en: 'Data lake' },
      say: { en: `A data lake is simply files in object storage, like S3 or Azure Data Lake. It's very cheap, holds any format at any size, and any tool can read it. Raw data lands here first.` },
      do: [{ show: ['img', 'gps', 'zL', 's3', 'e2', 'e3'] }, { flow: 'e2', count: 2 }, { flow: 'e3', count: 3, gap: 300 }, { metric: 'cost', v: '$' , tone: 'ok' }, { metric: 'types', v: { en: 'anything' }, tone: 'ok' }, { metric: 'trust', v: '?' }] },
    { title: { en: 'Without rules it becomes a swamp' }, short: { en: 'Swamp' },
      say: { en: `But a lake is just a folder of files. No transactions: a job that dies halfway leaves half-written files that readers pick up. No easy updates or deletes, no schema enforcement. After a year nobody knows which files are correct. People call this a data swamp.` },
      do: [{ show: ['img', 'gps', 'zL', 's3', 'e2', 'e3'] }, { state: 's3', s: 'err' }, { metric: 'trust', v: { en: 'low' }, tone: 'err' }, { label: 's3', text: 'S3 / ADLS', sub: 'half-written files · no updates · no schema' }] },
    { title: { en: 'Lakehouse: table format on top' }, short: { en: 'Lakehouse' },
      say: { en: `The lakehouse fixes this with an open table format, Apache Iceberg or Delta Lake, on top of the same cheap files. It adds transactions, updates and deletes, schema evolution and time travel. You get warehouse reliability at lake prices.` },
      do: [{ show: ['img', 'gps', 'zL', 's3', 'e2', 'e3', 'meta', 'e4'] }, { state: 's3', s: '' }, { flow: 'e4', label: 'atomic commit', count: 2 }, { state: 'meta', s: 'ok' }, { metric: 'trust', v: { en: 'high' }, tone: 'ok' }] },
    { title: { en: 'One copy, many engines' }, short: { en: 'Open' },
      say: { en: `Because the format is open, Spark can write, Trino and DuckDB can query, and even Snowflake or BigQuery can read the same Iceberg tables directly. One copy of the data, no vendor lock-in.` },
      do: [{ show: ['img', 'gps', 'zL', 's3', 'e2', 'e3', 'meta', 'e4', 'eng', 'e5', 'e6'] }, { flow: 'e5', tone: 'read', count: 2 }, { flow: 'e6', tone: 'read', delay: 400, label: 'external table' }] },
    { title: { en: 'Which one in real life?' }, short: { en: 'Choose' },
      say: { en: `In real companies it's rarely one or the other. A common setup: raw and big data in a lakehouse on S3 or ADLS, and curated gold tables served from a warehouse for BI. Small teams with mostly tables can start with just a warehouse.` },
      do: [{ show: ['img', 'gps', 'zL', 's3', 'e2', 'e3', 'meta', 'e4', 'eng', 'e5', 'e6'] }, { flow: 'e3', count: 2 }, { flow: 'e4', delay: 600 }, { flow: 'e6', tone: 'read', delay: 1200 }, { flow: 'e1', delay: 300 }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Warehouse: structured data, fast SQL, managed, pricier. Lake: any data, cheapest, but no guarantees. Lakehouse: lake files plus an open table format, for reliability without lock-in. Never build a lake without a table format.` },
      do: [{ show: ['img', 'gps', 'zL', 's3', 'e2', 'e3', 'meta', 'e4', 'eng', 'e5', 'e6'] }, { flow: 'e4' }, { flow: 'e5', tone: 'read', delay: 500 }] }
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

/* ============ 10. Distributed processing ============ */
DE_LESSONS.push({
  id: 'distributed-processing', module: 'foundations', order: 10, icon: 'cube', view: 'iso',
  title: { en: 'Distributed processing (how Spark works)' },
  level: 'Intermediate', minutes: 8, tags: ['spark', 'shuffle', 'partition', 'executor', 'skew', 'mapreduce', 'parallel'],
  metrics: [
    { id: 'time', label: { en: 'Job time' }, v: '—' },
    { id: 'shuffle', label: { en: 'Data shuffled' }, v: '0' },
    { id: 'tasks', label: { en: 'Tasks' }, v: '—' }
  ],
  nodes: [
    { id: 'file', gx: 0, gy: 1, label: 'GPS logs', sub: '1 TB · 8,000 files', icon: 'bucket', tone: 'store', size: 1.2 },
    { id: 'drv', gx: 1.8, gy: -0.4, label: 'Driver', sub: 'plans the job', icon: 'dag', tone: 'user' },
    { id: 'x1', gx: 2.4, gy: 0.6, label: 'Executor 1', sub: 'partitions 1-2', icon: 'server', tone: 'proc', hidden: true },
    { id: 'x2', gx: 2.4, gy: 1.6, label: 'Executor 2', sub: 'partitions 3-4', icon: 'server', tone: 'proc', hidden: true },
    { id: 'x3', gx: 2.4, gy: 2.6, label: 'Executor 3', sub: 'partitions 5-6', icon: 'server', tone: 'proc', hidden: true },
    { id: 'r1', gx: 4.4, gy: 0.6, label: 'Reducer A', sub: 'Riyadh', icon: 'server', tone: 'serve', hidden: true },
    { id: 'r2', gx: 4.4, gy: 1.6, label: 'Reducer B', sub: 'Jeddah', icon: 'server', tone: 'serve', hidden: true },
    { id: 'r3', gx: 4.4, gy: 2.6, label: 'Reducer C', sub: 'Dammam', icon: 'server', tone: 'serve', hidden: true },
    { id: 'out', gx: 6.2, gy: 1.6, label: 'Result', sub: 'km per city', icon: 'table', tone: 'serve', hidden: true },
    { id: 'cityT', gx: 0.4, gy: 3.4, label: 'cities', sub: '5 MB lookup table', icon: 'table', tone: 'src', hidden: true }
  ],
  edges: [
    { id: 'p1', from: 'file', to: 'x1', tone: 'read', hidden: true },
    { id: 'p2', from: 'file', to: 'x2', tone: 'read', hidden: true },
    { id: 'p3', from: 'file', to: 'x3', tone: 'read', hidden: true },
    { id: 's11', from: 'x1', to: 'r1', tone: 'write', hidden: true },
    { id: 's12', from: 'x1', to: 'r2', tone: 'write', hidden: true, route: 'direct' },
    { id: 's21', from: 'x2', to: 'r1', tone: 'write', hidden: true, route: 'direct' },
    { id: 's23', from: 'x2', to: 'r3', tone: 'write', hidden: true, route: 'direct' },
    { id: 's32', from: 'x3', to: 'r2', tone: 'write', hidden: true, route: 'direct' },
    { id: 's33', from: 'x3', to: 'r3', tone: 'write', hidden: true },
    { id: 'o1', from: 'r1', to: 'out', tone: 'ok', hidden: true },
    { id: 'o2', from: 'r2', to: 'out', tone: 'ok', hidden: true },
    { id: 'o3', from: 'r3', to: 'out', tone: 'ok', hidden: true },
    { id: 'b1', from: 'cityT', to: 'x1', tone: 'read', hidden: true, route: 'direct' },
    { id: 'b2', from: 'cityT', to: 'x2', tone: 'read', hidden: true, route: 'direct' },
    { id: 'b3', from: 'cityT', to: 'x3', tone: 'read', hidden: true, route: 'direct' }
  ],
  tables: [
    { id: 'tQ', dock: 'tr', title: 'the job', cols: ['PySpark'], rows: [['df = spark.read.parquet("s3://gps/2026-11-22/")'], ['df.groupBy("city").agg(sum("km"))']] }
  ],
  steps: [
    { title: { en: 'Too big for one machine' }, short: { en: 'Too big' },
      say: { en: `Yesterday's GPS logs are one terabyte. Operations wants total kilometers driven per city. One laptop would take hours just to read it. The idea of distributed processing: split the work across many machines that run in parallel.` },
      do: [{ focus: ['file', 'drv', 'tQ'] }, { metric: 'time', v: { en: '~5 h on 1 machine' }, tone: 'warn' }] },
    { title: { en: 'The driver plans' }, short: { en: 'Driver' },
      say: { en: `In Spark, your code runs on the driver. It doesn't process data itself. It turns your code into a plan of stages and tasks, and hands tasks to executors, the worker machines.` },
      do: [{ state: 'drv', s: 'hot' }, { show: ['x1', 'x2', 'x3'] }, { metric: 'tasks', v: '8,000' }] },
    { title: { en: 'Split into partitions' }, short: { en: 'Partitions' },
      say: { en: `The data is split into partitions, roughly one per file chunk. Each executor reads its own partitions in parallel. Partitions are the unit of parallelism: more partitions and more cores means more work at the same time.` },
      do: [{ state: 'drv', s: '' }, { show: ['x1', 'x2', 'x3', 'p1', 'p2', 'p3'] }, { flow: 'p1', count: 2 }, { flow: 'p2', count: 2, delay: 100 }, { flow: 'p3', count: 2, delay: 200 }] },
    { title: { en: 'Narrow work: no talking' }, short: { en: 'Map' },
      say: { en: `Filtering bad GPS points or computing distance between two pings only needs the row itself. Each executor does that locally, without talking to anyone. These are narrow transformations, and they're fast.` },
      do: [{ show: ['x1', 'x2', 'x3', 'p1', 'p2', 'p3'] }, { state: 'x1', s: 'hot' }, { state: 'x2', s: 'hot' }, { state: 'x3', s: 'hot' }, { metric: 'shuffle', v: { en: '0 · no network' }, tone: 'ok' },
        { label: 'x1', text: 'Executor 1', sub: 'filter + km, locally' }, { label: 'x2', text: 'Executor 2', sub: 'filter + km, locally' }, { label: 'x3', text: 'Executor 3', sub: 'filter + km, locally' }] },
    { title: { en: 'Group by needs a shuffle' }, short: { en: 'Shuffle' },
      say: { en: `Now group by city. Riyadh rows are scattered across all executors. Each executor first sums its own Riyadh rows, then sends those partial sums to one machine. That's the shuffle: data is sent over the network, by key, from every executor to every reducer. It's the most expensive step in any distributed job.` },
      do: [{ show: ['x1', 'x2', 'x3', 'p1', 'p2', 'p3', 'r1', 'r2', 'r3', 's11', 's12', 's21', 's23', 's32', 's33'] },
        { flow: 's11', label: 'Riyadh' }, { flow: 's12', label: 'Jeddah', delay: 150 }, { flow: 's21', delay: 300 }, { flow: 's23', label: 'Dammam', delay: 450 }, { flow: 's32', delay: 600 }, { flow: 's33', delay: 750 },
        { metric: 'shuffle', v: 'partial sums, ~MB', tone: 'warn' }] },
    { title: { en: 'Reduce and write' }, short: { en: 'Reduce' },
      say: { en: `Each reducer now holds all the rows for its cities and sums them. The results are small, so they're written out quickly. With fifty executors, the five hour job takes about six minutes.` },
      do: [{ show: ['x1', 'x2', 'x3', 'p1', 'p2', 'p3', 'r1', 'r2', 'r3', 's11', 's12', 's21', 's23', 's32', 's33', 'out', 'o1', 'o2', 'o3'] },
        { flow: 'o1', label: '2.1M km' }, { flow: 'o2', label: '1.4M km', delay: 200 }, { flow: 'o3', label: '0.6M km', delay: 400 }, { state: 'out', s: 'ok' }, { metric: 'time', v: '6 min', tone: 'ok' }, { metric: 'shuffle', v: 'partial sums, ~MB' }] },
    { title: { en: 'Broadcast the small table, never shuffle the big one' }, short: { en: 'Broadcast' },
      say: { en: `Trips also need city names from a five megabyte table. Rather than shuffle the terabyte, Spark copies the small table to every executor, and each joins locally. Under ten megabytes, it does this by default.` },
      do: [{ hide: ['s11', 's12', 's21', 's23', 's32', 's33', 'o1', 'o2', 'o3'] }, { show: ['cityT', 'b1', 'b2', 'b3'] },
        { flow: 'b1', label: 'copy 5 MB' }, { flow: 'b2', delay: 150 }, { flow: 'b3', delay: 300 },
        { label: 'x1', text: 'Executor 1', sub: 'join trips + cities locally' }, { label: 'x2', text: 'Executor 2', sub: 'join trips + cities locally' }, { label: 'x3', text: 'Executor 3', sub: 'join trips + cities locally' },
        { metric: 'shuffle', v: { en: '0 for the 1 TB side' }, tone: 'ok' },
        { rows: 'tQ', set: [['trips.join(broadcast(cities), "city_id")'], { c: ['cities: 5 MB, copied to every executor'], t: 'new' }, ['autoBroadcastJoinThreshold default: 10 MB']], mark: [1] }] },
    { title: { en: 'Skew: one slow machine' }, short: { en: 'Skew' },
      say: { en: `A very common problem: Riyadh has far more trips than every other city, so reducer A gets most of the data. Everyone else finishes in a minute and waits for one overloaded task. That's data skew. Fixes include salting the hot key, or letting Spark's adaptive execution split skewed partitions.` },
      do: [{ show: ['x1', 'x2', 'x3', 'p1', 'p2', 'p3', 'r1', 'r2', 'r3', 's11', 's12', 's21', 's23', 's32', 's33', 'out', 'o1', 'o2', 'o3'] },
        { flow: 's11', label: 'Riyadh', count: 3, gap: 250, tone: 'err' }, { flow: 's21', count: 3, gap: 250, tone: 'err', delay: 100 }, { state: 'r1', s: 'err' }, { state: 'r2', s: 'ok' }, { state: 'r3', s: 'ok' },
        { metric: 'time', v: { en: '25 min (1 slow task)' }, tone: 'err' }, { hide: ['cityT', 'b1', 'b2', 'b3'] }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Distributed engines split data into partitions and process them in parallel. Narrow steps are cheap; wide steps like group by and join shuffle data over the network, so minimize them: filter early, select fewer columns, and broadcast small tables. Watch for skew.` },
      do: [{ show: ['x1', 'x2', 'x3', 'p1', 'p2', 'p3', 'r1', 'r2', 'r3', 's11', 's12', 's21', 's23', 's32', 's33', 'out', 'o1', 'o2', 'o3'] }, { flow: 'p2' }, { flow: 's23', delay: 500 }, { flow: 'o2', delay: 1000 }] }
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
