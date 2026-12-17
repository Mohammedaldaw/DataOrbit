window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 01 · Foundations (part 3): lessons added in the 2026-12 upgrade (docs/archive/upgrade-plan.md, Phase 4).
   Same running example: the food delivery app in Riyadh. English only. */

/* ============ 11. SQL interview patterns ============ */
DE_LESSONS.push({
  id: 'sql-patterns', module: 'foundations', order: 11, icon: 'search', view: 'iso',
  title: { en: 'SQL interview patterns' },
  level: 'Intermediate', minutes: 9, tags: ['sql', 'interview', 'top n', 'dedupe', 'gaps and islands', 'sessionization', 'retention', 'cohort', 'null'],
  metrics: [
    { id: 'pattern', label: { en: 'Pattern' }, v: '—' },
    { id: 'tool', label: { en: 'Key SQL' }, v: '—' },
    { id: 'rows', label: { en: 'Answer' }, v: '—' }
  ],
  nodes: [
    { id: 'q', gx: 0, gy: 1, label: 'Interviewer', sub: '45 minutes, one orders table', icon: 'user', tone: 'user', size: 1.05 },
    { id: 'tbl', gx: 1.8, gy: 1, label: 'orders · events', sub: 'sample rows', icon: 'table', tone: 'store', size: 1.1 },
    { id: 'win', gx: 3.6, gy: 1, label: 'window / GROUP BY', sub: 'the pattern', icon: 'layers', tone: 'proc', size: 1.15 },
    { id: 'out', gx: 5.4, gy: 1, label: 'answer', sub: 'result rows', icon: 'table', tone: 'serve' }
  ],
  edges: [
    { id: 'c', from: 'q', to: 'tbl', tone: 'muted', dashed: true },
    { id: 'a', from: 'tbl', to: 'win', tone: 'read' },
    { id: 'b', from: 'win', to: 'out', tone: 'write' }
  ],
  tables: [
    { id: 'tTop', dock: 'tr', w: 440, title: 'top 3 restaurants per city', cols: ['city', 'restaurant', 'revenue', 'rank'], hidden: true,
      rows: [['Riyadh', 'Shawarma House', '9.1k', '1'], ['Riyadh', 'Burger Lab', '8.4k', '2'], ['Riyadh', 'Kabsa Corner', '8.4k', '2'], ['Riyadh', 'Mandi Place', '7.0k', '4'], ['Jeddah', 'Falafel Co', '6.2k', '1']] },
    { id: 'tDed', dock: 'tr', w: 440, title: 'order status rows, after a retried load', cols: ['order', 'status', 'updated_at', 'rn'], hidden: true,
      rows: [['101', 'delivered', '19:40', '1'], ['101', 'picked_up', '19:21', '2'], ['101', 'picked_up', '19:21', '3'], ['102', 'cancelled', '19:09', '1']] },
    { id: 'tIsl', dock: 'tr', w: 440, title: 'a customer\'s login days', cols: ['day', 'rn', 'day − rn', 'streak'], hidden: true,
      rows: [['11-01', '1', '10-31', 'A'], ['11-02', '2', '10-31', 'A'], ['11-03', '3', '10-31', 'A'], ['11-05', '4', '11-01', 'B'], ['11-06', '5', '11-01', 'B']] },
    { id: 'tSes', dock: 'tr', w: 440, title: 'app events for one customer', cols: ['event at', 'gap', 'new session?', 'session'], hidden: true,
      rows: [['19:00', '—', '1', '1'], ['19:10', '10 min', '0', '1'], ['19:55', '45 min', '1', '2'], ['20:05', '10 min', '0', '2']] },
    { id: 'tRet', dock: 'tr', w: 440, title: 'monthly retention by first-order cohort', cols: ['cohort', 'months later', 'active', 'retained'], hidden: true,
      rows: [['Oct', '0', '1,000', '100%'], ['Oct', '1', '420', '42%'], ['Oct', '2', '310', '31%'], ['Nov', '0', '1,200', '100%'], ['Nov', '1', '540', '45%']] },
    { id: 'tNul', dock: 'tr', w: 470, title: 'NULL and math traps', sub: '5 orders, 2 with no phone; tips 5, 7, NULL', cols: ['expression', 'result', 'why'], hidden: true,
      rows: [['COUNT(*)', '5', 'counts rows'], ['COUNT(phone)', '3', 'skips NULLs'], ['AVG(tip)', '6', 'ignores the NULL tip'], ['7 / 2', '3', 'integer division (Postgres, SQL Server)'], ['total / NULLIF(orders, 0)', 'NULL', 'no divide-by-zero error']] }
  ],
  steps: [
    { title: { en: 'A SQL round is a handful of patterns' }, short: { en: 'The round' },
      say: { en: `The SQL round gives you forty five minutes and an orders table. Most questions are a few patterns in new clothes: top per group, dedupe, streaks, sessions, retention. Spot the pattern first, and the query follows.` },
      do: [{ focus: ['q', 'tbl', 'win', 'out'] }, { flow: 'c', label: 'the question' }, { metric: 'pattern', v: '?' }] },
    { title: { en: 'Top N per group: rank inside each partition' }, short: { en: 'Top N' },
      say: { en: `Top three restaurants per city: rank inside each city by revenue, then keep rank three or less. Ask about ties first. Row number picks one of the two tied places, rank keeps both, and dense rank never skips a number.` },
      do: [{ show: ['tTop'] }, { flow: 'a', count: 2 }, { flow: 'b', label: 'rank ≤ 3', delay: 900 }, { label: 'win', text: 'RANK() OVER', sub: 'PARTITION BY city ORDER BY revenue DESC' },
        { rows: 'tTop', set: [['Riyadh', 'Shawarma House', '9.1k', '1'], { c: ['Riyadh', 'Burger Lab', '8.4k', '2'], t: 'hot' }, { c: ['Riyadh', 'Kabsa Corner', '8.4k', '2'], t: 'hot' }, { c: ['Riyadh', 'Mandi Place', '7.0k', '4'], t: 'del' }, ['Jeddah', 'Falafel Co', '6.2k', '1']], mark: [1, 2] },
        { metric: 'pattern', v: { en: 'top N per group' } }, { metric: 'tool', v: 'RANK() … ≤ 3' }, { metric: 'rows', v: { en: '3 for Riyadh (a tie)' } }] },
    { title: { en: 'Dedupe: number the copies, keep the first' }, short: { en: 'Dedupe' },
      say: { en: `A retried load sends the same rows twice. Number each order's rows newest first and keep number one. Add a tie breaker, like the load id, or two identical timestamps make the result change between runs.` },
      do: [{ hide: ['tTop'] }, { show: ['tDed'] }, { label: 'win', text: 'ROW_NUMBER() OVER', sub: 'PARTITION BY order ORDER BY updated_at DESC, load_id' },
        { rows: 'tDed', set: [{ c: ['101', 'delivered', '19:40', '1'], t: 'new' }, { c: ['101', 'picked_up', '19:21', '2'], t: 'del' }, { c: ['101', 'picked_up', '19:21', '3'], t: 'del' }, { c: ['102', 'cancelled', '19:09', '1'], t: 'new' }], mark: [0, 3] },
        { flow: 'b', label: 'rn = 1' }, { metric: 'pattern', v: { en: 'dedupe / latest row' } }, { metric: 'tool', v: 'ROW_NUMBER() = 1' }, { metric: 'rows', v: { en: '1 row per order' } }] },
    { title: { en: 'Gaps and islands: date minus row number' }, short: { en: 'Islands' },
      say: { en: `Login streaks are gaps and islands. Subtract each row's number from its date. Consecutive days land on the same value, so grouping by it gives islands: a three day streak, a gap, then two days.` },
      do: [{ hide: ['tDed'] }, { show: ['tIsl'] }, { label: 'win', text: 'day − ROW_NUMBER()', sub: 'then GROUP BY that key' },
        { rows: 'tIsl', set: [{ c: ['11-01', '1', '10-31', 'A'], t: 'hot' }, { c: ['11-02', '2', '10-31', 'A'], t: 'hot' }, { c: ['11-03', '3', '10-31', 'A'], t: 'hot' }, { c: ['11-05', '4', '11-01', 'B'], t: 'new' }, { c: ['11-06', '5', '11-01', 'B'], t: 'new' }], mark: [0, 1, 2] },
        { flow: 'b', label: 'GROUP BY island' }, { metric: 'pattern', v: { en: 'gaps and islands' } }, { metric: 'tool', v: 'day − ROW_NUMBER()' }, { metric: 'rows', v: { en: 'streaks of 3 and 2' } }] },
    { title: { en: 'Sessions: flag the gaps, then a running sum' }, short: { en: 'Sessions' },
      say: { en: `Sessions need two windows. Lag gives the gap since the last event, and any gap over thirty minutes flags a new session. A running sum of those flags numbers the sessions, one, one, two, two.` },
      do: [{ hide: ['tIsl'] }, { show: ['tSes'] }, { label: 'win', text: 'LAG() then SUM() OVER', sub: 'gap > 30 min → new session' },
        { rows: 'tSes', set: [['19:00', '—', '1', '1'], ['19:10', '10 min', '0', '1'], { c: ['19:55', '45 min', '1', '2'], t: 'hot' }, ['20:05', '10 min', '0', '2']], mark: [2] },
        { flow: 'b', label: 'session id' }, { metric: 'pattern', v: { en: 'sessionization' } }, { metric: 'tool', v: 'LAG + running SUM' }, { metric: 'rows', v: { en: '2 sessions' } }] },
    { title: { en: 'Retention: cohort by first month, divide by its size' }, short: { en: 'Retention' },
      say: { en: `Retention starts from each customer's first order month, their cohort. Count distinct active customers per month after joining, divide by the cohort size, and October's thousand new customers keep forty two percent a month later.` },
      do: [{ hide: ['tSes'] }, { show: ['tRet'] }, { label: 'win', text: 'MIN(month) per customer', sub: 'then COUNT(DISTINCT) / cohort size' },
        { rows: 'tRet', set: [['Oct', '0', '1,000', '100%'], { c: ['Oct', '1', '420', '42%'], t: 'hot' }, ['Oct', '2', '310', '31%'], ['Nov', '0', '1,200', '100%'], ['Nov', '1', '540', '45%']], mark: [1] },
        { flow: 'b', label: 'cohort grid' }, { metric: 'pattern', v: { en: 'cohort retention' } }, { metric: 'tool', v: 'COUNT(DISTINCT) / size' }, { metric: 'rows', v: { en: 'Oct, month 1: 42%' } }] },
    { title: { en: 'NULLs and integer math are the hidden traps' }, short: { en: 'Traps' },
      say: { en: `Then come the traps. Count star counts rows, and count of a column skips nulls. Seven divided by two is three in Postgres integer math. And null if turns a divide by zero into a null, not an error.` },
      do: [{ hide: ['tRet'] }, { show: ['tNul'] }, { label: 'win', text: 'the details', sub: 'NULLs, types, empty groups' },
        { rows: 'tNul', set: [['COUNT(*)', '5', 'counts rows'], { c: ['COUNT(phone)', '3', 'skips NULLs'], t: 'hot' }, ['AVG(tip)', '6', 'ignores the NULL tip'], { c: ['7 / 2', '3', 'integer division (Postgres, SQL Server)'], t: 'bad' }, { c: ['total / NULLIF(orders, 0)', 'NULL', 'no divide-by-zero error'], t: 'new' }], mark: [1, 3, 4] },
        { metric: 'pattern', v: { en: 'NULL semantics' } }, { metric: 'tool', v: 'COUNT(col), NULLIF' }, { metric: 'rows', v: '—' }] },
    { title: { en: 'Name the pattern, then write it' }, short: { en: 'Habit' },
      say: { en: `In a SQL round we name the pattern out loud before typing, then ask about ties and nulls. Last, we run it on the sample rows and check one count by hand.` },
      do: [{ hide: ['tNul'] }, { focus: ['q', 'win', 'out'] }, { label: 'win', text: 'window / GROUP BY', sub: 'the pattern' }, { flow: 'a' }, { flow: 'b', delay: 600 },
        { metric: 'pattern', v: { en: 'named first' }, tone: 'ok' }, { metric: 'tool', v: { en: 'ties? NULLs?' } }, { metric: 'rows', v: { en: 'checked by hand' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'The pattern catalog', body: `<table><tr><th>Question</th><th>Pattern</th><th>Shape of the SQL</th></tr>
      <tr><td>Top 3 per group</td><td>Top N per group</td><td><code>RANK() OVER (PARTITION BY g ORDER BY x DESC) &lt;= 3</code>; say how ties are handled</td></tr>
      <tr><td>Latest row per key; remove duplicates</td><td>Dedupe</td><td><code>ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC, tiebreak) = 1</code></td></tr>
      <tr><td>Second (Nth) highest salary</td><td>Nth value</td><td><code>DENSE_RANK() = N</code>, wrapped so it returns NULL when there is no Nth</td></tr>
      <tr><td>Longest streak of daily logins</td><td>Gaps and islands</td><td><code>day - ROW_NUMBER() OVER (PARTITION BY user ORDER BY day)</code> as the island key; or LAG flags plus a running SUM</td></tr>
      <tr><td>Group events into sessions</td><td>Sessionization</td><td><code>CASE WHEN ts - LAG(ts) &gt; 30 min THEN 1 ELSE 0 END</code>, then <code>SUM(flag) OVER (ORDER BY ts)</code></td></tr>
      <tr><td>Running total, 7-day moving average</td><td>Running window</td><td>An explicit <code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> frame</td></tr>
      <tr><td>Months as columns</td><td>Pivot</td><td><code>SUM(CASE WHEN month = 'Oct' THEN amount END)</code>, <code>FILTER (WHERE …)</code>, or PIVOT</td></tr>
      <tr><td>Retention by signup month</td><td>Cohort</td><td>MIN(month) per user, month difference, COUNT(DISTINCT user) divided by cohort size</td></tr>
      <tr><td>Median order value</td><td>Percentile</td><td><code>PERCENTILE_CONT(0.5)</code> interpolates; <code>PERCENTILE_DISC(0.5)</code> returns an actual value</td></tr>
      <tr><td>Customers who ordered but never paid by card</td><td>Anti join</td><td><code>NOT EXISTS</code>, never <code>NOT IN</code> with possible NULLs</td></tr>
      <tr><td>Every day in the month, even days with no orders</td><td>Date spine</td><td><code>generate_series</code> (Postgres) or a calendar table, LEFT JOIN the facts</td></tr></table>` },
    { h: 'Gaps and islands, written out', body: `<pre><code>WITH d AS (
  SELECT customer_id, login_day,
         login_day - CAST(ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_day) AS int) AS island
  FROM logins)
SELECT customer_id, MIN(login_day) AS streak_start, COUNT(*) AS days
FROM d
GROUP BY customer_id, island
ORDER BY days DESC;</code></pre><p>Postgres subtracts an integer from a date directly; other engines use <code>DATEADD(day, -rn, login_day)</code>. Dedupe the days first, or a repeated day breaks the trick.</p>` },
    { h: 'NULL semantics cheat sheet', body: `<ul><li>Three-valued logic: <code>NULL = NULL</code> is unknown, so it never matches in a join or WHERE.</li><li><code>COUNT(*)</code> counts rows; <code>COUNT(col)</code> and <code>AVG(col)</code> skip NULLs.</li><li>GROUP BY puts all NULLs in one group.</li><li><code>NOT IN (subquery)</code> returns nothing if the subquery has a NULL.</li><li>Integer division truncates in Postgres and SQL Server (<code>7 / 2 = 3</code>); MySQL, BigQuery and Snowflake return 3.5. Cast one side, or multiply by 1.0.</li><li><code>NULLIF(x, 0)</code> turns a divide-by-zero into NULL; <code>COALESCE</code> picks the first non-NULL.</li></ul>` },
    { h: 'How to practice', body: `<p>Practice on real interview-style sets (DataLemur, StrataScratch, LeetCode SQL 50) and time yourself. For each problem, say the pattern first, write the query, then test it on a tiny table you can check by hand. For the performance side of top-N and pagination, Use The Index, Luke's "Partial results" chapter covers keyset pagination.</p>` }
  ],
  quiz: [
    { q: 'Top 3 restaurants per city, and two restaurants tie for 2nd. Which function keeps both?', a: ['ROW_NUMBER', 'RANK or DENSE_RANK', 'COUNT', 'NTILE'], c: 1, why: 'ROW_NUMBER breaks ties arbitrarily; RANK and DENSE_RANK give ties the same number.' },
    { q: 'Login days 11-01, 11-02, 11-03, 11-05. What makes the first three one island?', a: ['Same customer', 'day minus ROW_NUMBER is the same value for consecutive days', 'They are in one month', 'LEAD'], c: 1, why: 'Consecutive dates and consecutive row numbers rise together.' },
    { q: 'How do you start a new session after 30 minutes of silence?', a: ['GROUP BY hour', 'Flag rows where ts − LAG(ts) > 30 min, then a running SUM of the flags', 'DISTINCT', 'A self join on user'], c: 1, why: 'The running sum turns flags into session numbers.' },
    { q: 'A table has 5 rows; phone is NULL in 2. What does COUNT(phone) return?', a: ['5', '3', '2', 'NULL'], c: 1, why: 'COUNT(column) skips NULLs; COUNT(*) counts rows.' },
    { q: 'In Postgres, what is SELECT 7 / 2?', a: ['3.5', '3', '4', 'An error'], c: 1, why: 'Integer division truncates; cast to numeric for 3.5.' }
  ],
  rules: ['<b>Name the pattern before you type.</b>', '<b>Ask about ties</b> and pick ROW_NUMBER, RANK or DENSE_RANK on purpose.', '<b>Always add a tie-breaker</b> to ORDER BY in a window.', '<b>Check NULLs and integer division</b> in every aggregate.', '<b>Test on the sample rows</b> and verify one count by hand.'],
  interview: 'Most SQL interview questions are a handful of patterns: top N per group with RANK, dedupe with ROW_NUMBER, gaps and islands with date minus row number, sessions with LAG and a running sum, and cohort retention with first-month grouping. I name the pattern first, ask about ties and NULLs, and choose the ranking function deliberately. Then I test on the sample rows and check NULL handling, integer division and divide-by-zero.'
});

/* ============ 12. Join algorithms and EXPLAIN ============ */
DE_LESSONS.push({
  id: 'join-algorithms', module: 'foundations', order: 12, icon: 'gear', view: 'iso',
  title: { en: 'Join algorithms and EXPLAIN' },
  level: 'Intermediate', minutes: 10, tags: ['nested loop', 'hash join', 'merge join', 'explain', 'explain analyze', 'query plan', 'cardinality', 'work_mem', 'postgres', 'spark'],
  metrics: [
    { id: 'algo', label: { en: 'Join algorithm' }, v: '—' },
    { id: 'cost', label: { en: 'Work' }, v: '—' },
    { id: 'rows', label: { en: 'Rows' }, v: '—' }
  ],
  nodes: [
    { id: 'q', gx: 0, gy: 0.4, label: 'SELECT … JOIN', sub: 'what we want, not how', icon: 'search', tone: 'user', size: 1.05 },
    { id: 'plan', gx: 1.9, gy: 0, label: 'Planner', sub: 'statistics + cost model', icon: 'gear', tone: 'proc' },
    { id: 'ord', gx: 1.3, gy: 2.1, label: 'orders', sub: '10M rows', icon: 'table', tone: 'store', size: 1.1 },
    { id: 'rest', gx: 2.9, gy: 2.7, label: 'restaurants', sub: '2,000 rows', icon: 'table', tone: 'store' },
    { id: 'join', gx: 3.6, gy: 1.1, label: 'join operator', sub: 'picked by the planner', icon: 'layers', tone: 'proc', size: 1.15 },
    { id: 'out', gx: 5.4, gy: 1.1, label: 'result', sub: 'matched rows', icon: 'table', tone: 'serve' }
  ],
  edges: [
    { id: 'c', from: 'q', to: 'plan', tone: 'muted', dashed: true },
    { id: 'p', from: 'plan', to: 'join', tone: 'muted', dashed: true },
    { id: 'a', from: 'ord', to: 'join', tone: 'read' },
    { id: 'b', from: 'rest', to: 'join', tone: 'read' },
    { id: 'o', from: 'join', to: 'out', tone: 'write' }
  ],
  tables: [
    { id: 'tNL', dock: 'tr', w: 440, title: 'nested loop: one customer\'s 3 orders', cols: ['outer (orders)', 'inner lookup', 'page reads'], hidden: true,
      rows: [['#101 · restaurant 7', 'index → Shawarma House', '3'], ['#102 · restaurant 2', 'index → Burger Lab', '3'], ['#103 · restaurant 7', 'index → Shawarma House', '3'], ['3 outer rows', '3 index lookups', '9']] },
    { id: 'tHash', dock: 'tr', w: 440, title: 'hash join: build on the small side', cols: ['phase', 'input', 'work'], hidden: true,
      rows: [['1 · build', 'restaurants, 2,000 rows', 'hash table in memory'], ['2 · probe', 'orders, 10M rows', 'one hash lookup each'], ['result', 'matched pairs', 'one pass over each side']] },
    { id: 'tMerge', dock: 'tr', w: 440, title: 'merge join: both sides sorted by restaurant id', cols: ['orders (sorted)', 'restaurants (sorted)', 'step'], hidden: true,
      rows: [['r1 · order 205', 'r1 · Falafel Co', 'match'], ['r1 · order 311', 'r1 · Falafel Co', 'match again'], ['r3 · order 118', 'r2 · Burger Lab', 'advance inner'], ['r3 · order 118', 'r3 · Kabsa Corner', 'match']] },
    { id: 'tWhen', dock: 'tr', w: 470, title: 'which algorithm wins where', cols: ['algorithm', 'wins when', 'join condition'], hidden: true,
      rows: [['Nested loop', 'small outer side, index on the inner', 'any, even BETWEEN'], ['Hash join', 'big unsorted inputs, one fits in memory', 'equality only'], ['Merge join', 'both inputs already sorted', 'equality (Postgres)']] },
    { id: 'tPlan', dock: 'tr', w: 470, title: 'EXPLAIN ANALYZE: read from the inside out', cols: ['plan node', 'est', 'actual', 'time'], hidden: true,
      rows: [['Hash Join', '48,000', '47,912', '310 ms'], ['  → Seq Scan on orders', '48,000', '47,912', '180 ms'], ['  → Hash', '2,000', '2,000', '2 ms'], ['     → Seq Scan on restaurants', '2,000', '2,000', '1 ms']] },
    { id: 'tBad', dock: 'tr', w: 500, title: 'a bad estimate picks a bad algorithm', cols: ['plan node', 'est', 'actual', 'loops'], hidden: true,
      rows: [['Nested Loop', '50', '47,912', '1'], ['  → Seq Scan on orders', '50', '47,912', '1'], ['  → Index Scan (pkey)', '1', '1', '47,912']] },
    { id: 'tSpill', dock: 'tr', w: 470, title: 'memory: when it does not fit', cols: ['plan says', 'meaning', 'fix'], hidden: true,
      rows: [['Batches: 8 (originally 1)', 'hash table spilled to disk', 'more work_mem, smaller build side'], ['Sort Method: external merge', 'sort spilled to disk', 'an index in that order'], ['Buffers: shared read=120000', 'pages came from disk', 'read fewer pages']] },
    { id: 'tSpark', dock: 'tr', w: 470, title: 'the same ideas in Spark', cols: ['Spark strategy', 'when', 'cousin'], hidden: true,
      rows: [['Broadcast hash join', 'one side under 10 MB (default)', 'hash join'], ['Shuffle hash join', 'one side small per partition', 'hash join'], ['Sort-merge join', 'both sides big (the default)', 'merge join'], ['Broadcast nested loop', 'non-equi join, small side', 'nested loop']] }
  ],
  steps: [
    { title: { en: 'A JOIN says what, the planner decides how' }, short: { en: 'Planner' },
      say: { en: `We write a join and say what we want, not how. The planner reads table statistics, prices a few ways to run it, and picks the cheapest plan. There are three join algorithms to choose from.` },
      do: [{ focus: ['q', 'plan', 'join'] }, { flow: 'c', label: 'SELECT … JOIN' }, { flow: 'p', label: 'cheapest plan', delay: 900 }, { metric: 'algo', v: '?' }] },
    { title: { en: 'Nested loop: for each outer row, look up the inner' }, short: { en: 'Nested loop' },
      say: { en: `Nested loop is the simplest. For each row on the outer side, look up its matches on the inner side. With three orders and an index on restaurant id, that is three quick lookups. With ten million orders, it crawls.` },
      do: [{ show: ['tNL'] }, { label: 'join', text: 'Nested Loop', sub: 'for each outer row, look up the inner' }, { flow: 'a', label: 'next order' }, { flow: 'b', label: 'index lookup', delay: 700 },
        { rows: 'tNL', set: [['#101 · restaurant 7', 'index → Shawarma House', '3'], ['#102 · restaurant 2', 'index → Burger Lab', '3'], ['#103 · restaurant 7', 'index → Shawarma House', '3'], { c: ['3 outer rows', '3 index lookups', '9'], t: 'new' }], mark: [3] },
        { state: 'join', s: 'ok' }, { metric: 'algo', v: { en: 'nested loop' } }, { metric: 'cost', v: { en: '3 lookups' } }, { metric: 'rows', v: { en: 'tiny outer side' } }] },
    { title: { en: 'Hash join: build on the small side, probe with the big one' }, short: { en: 'Hash join' },
      say: { en: `Hash join builds a hash table from the smaller input, two thousand restaurants, in memory. Then it streams ten million orders past it, one lookup each. One pass over each side, but it only works for equality joins.` },
      do: [{ hide: ['tNL'] }, { show: ['tHash'] }, { label: 'join', text: 'Hash Join', sub: 'build restaurants, probe orders' }, { flow: 'b', label: 'build' }, { flow: 'a', count: 3, label: 'probe', delay: 900 },
        { rows: 'tHash', set: [{ c: ['1 · build', 'restaurants, 2,000 rows', 'hash table in memory'], t: 'new' }, { c: ['2 · probe', 'orders, 10M rows', 'one hash lookup each'], t: 'hot' }, ['result', 'matched pairs', 'one pass over each side']], mark: [0, 1] },
        { state: 'join', s: 'ok' }, { metric: 'algo', v: { en: 'hash join' } }, { metric: 'cost', v: { en: 'one pass each side' } }, { metric: 'rows', v: { en: 'big × small' } }] },
    { title: { en: 'Merge join: two sorted inputs, two pointers' }, short: { en: 'Merge join' },
      say: { en: `Merge join needs both inputs sorted on the join key. Two pointers walk side by side and advance whichever is behind. If an index gives the order, it is cheap. Sorting both sides first costs more.` },
      do: [{ hide: ['tHash'] }, { show: ['tMerge'] }, { label: 'join', text: 'Merge Join', sub: 'both sides sorted by restaurant id' }, { flow: 'a', label: 'sorted' }, { flow: 'b', label: 'sorted' },
        { rows: 'tMerge', set: [{ c: ['r1 · order 205', 'r1 · Falafel Co', 'match'], t: 'new' }, { c: ['r1 · order 311', 'r1 · Falafel Co', 'match again'], t: 'new' }, { c: ['r3 · order 118', 'r2 · Burger Lab', 'advance inner'], t: 'old' }, { c: ['r3 · order 118', 'r3 · Kabsa Corner', 'match'], t: 'new' }], mark: [2] },
        { state: 'join', s: 'ok' }, { metric: 'algo', v: { en: 'merge join' } }, { metric: 'cost', v: { en: 'one pass, if sorted' } }, { metric: 'rows', v: { en: 'big × big, sorted' } }] },
    { title: { en: 'Each algorithm wins somewhere' }, short: { en: 'Which one' },
      say: { en: `Each algorithm wins in a different place. Nested loop for a small outer side with an index, and it is the only one for range conditions. Hash join for big unsorted inputs. Merge join when both sides arrive sorted.` },
      do: [{ hide: ['tMerge'] }, { show: ['tWhen'] }, { label: 'join', text: 'Hash Join', sub: 'big unsorted inputs' },
        { rows: 'tWhen', set: [['Nested loop', 'small outer side, index on the inner', 'any, even BETWEEN'], { c: ['Hash join', 'big unsorted inputs, one fits in memory', 'equality only'], t: 'hot' }, ['Merge join', 'both inputs already sorted', 'equality (Postgres)']], mark: [1] },
        { metric: 'algo', v: { en: 'hash join' } }, { metric: 'cost', v: { en: 'depends on the inputs' } }, { metric: 'rows', v: '—' }] },
    { title: { en: 'EXPLAIN shows the plan; ANALYZE runs it' }, short: { en: 'EXPLAIN' },
      say: { en: `EXPLAIN shows the plan as a tree. Read it from the most indented line up: scans feed the hash, the hash feeds the join. Add ANALYZE and it really runs the query, printing estimated and actual rows side by side.` },
      do: [{ hide: ['tWhen'] }, { show: ['tPlan'] }, { label: 'join', text: 'Hash Join', sub: 'est 48,000 · actual 47,912' }, { flow: 'b', label: 'Seq Scan' }, { flow: 'a', label: 'Seq Scan', delay: 600 },
        { rows: 'tPlan', set: [{ c: ['Hash Join', '48,000', '47,912', '310 ms'], t: 'new' }, ['  → Seq Scan on orders', '48,000', '47,912', '180 ms'], ['  → Hash', '2,000', '2,000', '2 ms'], { c: ['     → Seq Scan on restaurants', '2,000', '2,000', '1 ms'], t: 'read' }], mark: [3] },
        { state: 'join', s: 'ok' }, { metric: 'algo', v: { en: 'hash join' } }, { metric: 'cost', v: '310 ms' }, { metric: 'rows', v: { en: 'est ≈ actual' }, tone: 'ok' }] },
    { title: { en: 'Estimated 50, got 47,912: the plan was built on a guess' }, short: { en: 'Bad estimate' },
      say: { en: `The planner guessed fifty matching orders, so it picked nested loop. Forty eight thousand arrived, and the inner lookup ran forty eight thousand times. When estimate and actual differ this much, refresh statistics with ANALYZE before touching anything else.` },
      do: [{ hide: ['tPlan'] }, { show: ['tBad'] }, { label: 'join', text: 'Nested Loop', sub: 'chosen for 50 rows, got 47,912' }, { flow: 'b', count: 4, label: 'lookup again', gap: 250 },
        { rows: 'tBad', set: [{ c: ['Nested Loop', '50', '47,912', '1'], t: 'bad' }, { c: ['  → Seq Scan on orders', '50', '47,912', '1'], t: 'bad' }, { c: ['  → Index Scan (pkey)', '1', '1', '47,912'], t: 'hot' }], mark: [1, 2] },
        { state: 'join', s: 'err' }, { metric: 'algo', v: { en: 'nested loop (wrong)' }, tone: 'err' }, { metric: 'cost', v: { en: '47,912 lookups' } }, { metric: 'rows', v: { en: 'est 50 · actual 47,912' }, tone: 'err' }] },
    { title: { en: 'Batches and external sorts: memory ran out' }, short: { en: 'Spills' },
      say: { en: `Memory matters too. If the hash table outgrows work mem, Postgres splits it into batches on disk, and the plan says batches eight. A sort that spills says external merge. Raise memory for that query, or feed it fewer rows.` },
      do: [{ hide: ['tBad'] }, { show: ['tSpill'] }, { label: 'join', text: 'Hash Join', sub: 'Batches: 8, spilled to disk' },
        { rows: 'tSpill', set: [{ c: ['Batches: 8 (originally 1)', 'hash table spilled to disk', 'more work_mem, smaller build side'], t: 'bad' }, { c: ['Sort Method: external merge', 'sort spilled to disk', 'an index in that order'], t: 'bad' }, ['Buffers: shared read=120000', 'pages came from disk', 'read fewer pages']], mark: [0, 1] },
        { state: 'join', s: 'warn' }, { metric: 'algo', v: { en: 'hash join' } }, { metric: 'cost', v: { en: 'disk, not memory' }, tone: 'warn' }, { metric: 'rows', v: { en: 'est ≈ actual' } }] },
    { title: { en: 'Spark runs the same three ideas across machines' }, short: { en: 'In Spark' },
      say: { en: `Spark uses the same three ideas across machines. A small table is broadcast for a hash join on every executor. Two big tables are shuffled and sort merged, the default. A range join falls back to nested loops.` },
      do: [{ hide: ['tSpill'] }, { show: ['tSpark'] }, { label: 'join', text: 'Sort-Merge Join', sub: 'Spark default for big × big' }, { label: 'plan', text: 'Catalyst + AQE', sub: 'can switch to broadcast at runtime' },
        { rows: 'tSpark', set: [{ c: ['Broadcast hash join', 'one side under 10 MB (default)', 'hash join'], t: 'new' }, ['Shuffle hash join', 'one side small per partition', 'hash join'], { c: ['Sort-merge join', 'both sides big (the default)', 'merge join'], t: 'hot' }, ['Broadcast nested loop', 'non-equi join, small side', 'nested loop']], mark: [0, 2] },
        { state: 'join', s: 'ok' }, { metric: 'algo', v: { en: 'sort-merge (Spark)' } }, { metric: 'cost', v: { en: 'a shuffle per side' } }, { metric: 'rows', v: { en: 'big × big' } }] },
    { title: { en: 'Read the plan before you tune' }, short: { en: 'Habit' },
      say: { en: `Before tuning a slow query, we run explain analyze and find the node where estimated and actual rows differ most. That node is usually the whole story.` },
      do: [{ hide: ['tSpark'] }, { label: 'plan', text: 'Planner', sub: 'statistics + cost model' }, { label: 'join', text: 'join operator', sub: 'picked by the planner' }, { state: 'join', s: '' }, { focus: ['plan', 'join', 'out'] }, { flow: 'p' }, { flow: 'o', delay: 600 },
        { metric: 'algo', v: { en: 'read the plan first' }, tone: 'ok' }, { metric: 'cost', v: 'EXPLAIN (ANALYZE)' }, { metric: 'rows', v: { en: 'est vs actual' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'The three algorithms side by side', body: `<table><tr><th>Algorithm</th><th>How</th><th>Cost (N outer, M inner)</th><th>Needs</th></tr>
      <tr><td>Nested loop</td><td>For each outer row, scan or index-probe the inner</td><td>N × M without an index; about N × log M with one</td><td>Nothing; works for any condition (&lt;, BETWEEN, LIKE)</td></tr>
      <tr><td>Hash join</td><td>Build a hash table on the smaller input, probe with the other</td><td>About N + M, plus spill I/O if the table outgrows memory</td><td>An equality condition; memory for the build side</td></tr>
      <tr><td>Merge join</td><td>Walk two inputs sorted on the key with two pointers</td><td>About N + M if already sorted; add N log N + M log M to sort</td><td>An equality condition (in Postgres); sorted inputs (an index, or an earlier sort)</td></tr></table>
      <p>The planner compares these costs using row estimates from statistics. Most bad plans come from a bad estimate, not a bad algorithm. In Postgres, hash joins get <code>work_mem × hash_mem_multiplier</code> of memory (the multiplier defaults to 2.0 since Postgres 15).</p>` },
    { h: 'Reading a Postgres plan', body: `<pre><code>EXPLAIN (ANALYZE)
SELECT r.name, count(*)
FROM orders o JOIN restaurants r ON r.id = o.restaurant_id
WHERE o.created_at &gt;= '2026-11-01'
GROUP BY r.name;</code></pre>
      <ul><li><b>Read inside out:</b> the most indented node runs first and feeds its parent.</li>
      <li><b>cost=0.00..1520.40</b>: startup cost and total cost in planner units, not milliseconds.</li>
      <li><b>rows</b> on the estimate side vs <b>actual rows</b>: the gap is the first thing to check.</li>
      <li><b>loops</b>: actual rows and time are averages per loop. Multiply by loops for the node's total.</li>
      <li><b>Rows Removed by Filter</b>: rows read and thrown away, often a missing index.</li>
      <li><b>Buffers</b>: shared hit (cache) vs read (disk). Postgres 18 prints them by default with ANALYZE.</li>
      <li><b>Careful:</b> ANALYZE really executes the statement. For an UPDATE or DELETE, wrap it in <code>BEGIN; … ROLLBACK;</code>.</li></ul>` },
    { h: 'When estimates go wrong', body: `<table><tr><th>Cause</th><th>Symptom</th><th>Fix</th></tr>
      <tr><td>Stale statistics after a big load</td><td>Estimates far below actual on a fresh table</td><td><code>ANALYZE orders;</code> right after the load, do not wait for autovacuum</td></tr>
      <tr><td>Correlated columns (city and district)</td><td>Planner multiplies selectivities and underestimates</td><td><code>CREATE STATISTICS … (dependencies, ndistinct, mcv)</code></td></tr>
      <tr><td>A function on the column</td><td>Default guess, often 0.5% or 33%</td><td>Rewrite the predicate, or an expression index (which also gets statistics)</td></tr>
      <tr><td>Many tables in one query</td><td>Plans change between runs</td><td>Explicit JOINs past <code>join_collapse_limit</code> (8 by default) are not reordered; from <code>geqo_threshold</code> (12) tables the planner switches to a genetic, randomized search</td></tr></table>` },
    { h: 'Other engines', body: `<ul><li><b>MySQL</b> added hash join and <code>EXPLAIN ANALYZE</code> in 8.0.18; before that, every join was a nested loop.</li>
      <li><b>Spark</b>: <code>df.explain("formatted")</code> shows the physical plan. Adaptive Query Execution can switch a sort-merge join to a broadcast join at runtime once it sees real sizes, and it splits skewed partitions.</li>
      <li><b>Warehouses</b> (BigQuery, Snowflake) show a query profile instead of EXPLAIN text: look for the join step with the most rows out and for bytes spilled.</li></ul>` }
  ],
  quiz: [
    { q: 'Which join algorithm can run ON o.created_at BETWEEN p.starts AND p.ends?', a: ['Hash join', 'Merge join', 'Nested loop', 'None'], c: 2, why: 'Hash and merge joins need an equality condition; nested loop works for any condition.' },
    { q: 'A hash join should build its hash table on…', a: ['The bigger input', 'The smaller input', 'Whichever is sorted', 'Both inputs'], c: 1, why: 'The build side must fit in memory; the big side is streamed past it.' },
    { q: 'EXPLAIN ANALYZE shows est rows 50, actual rows 47,912 under a Nested Loop. First move?', a: ['Add more RAM', 'Refresh statistics with ANALYZE and recheck', 'Rewrite as a subquery', 'Disable nested loops globally'], c: 1, why: 'The plan was chosen for 50 rows. Fix the estimate and the planner usually picks a hash join on its own.' },
    { q: 'An Index Scan node shows actual rows=1 and loops=47,912. Rows it returned in total?', a: ['1', '47,912', '50', 'Unknown'], c: 1, why: 'Actual rows are per loop; multiply by loops.' },
    { q: 'You run EXPLAIN ANALYZE DELETE FROM orders WHERE … . What happens?', a: ['Only the plan is shown', 'The rows are really deleted', 'It errors', 'It runs on a copy'], c: 1, why: 'ANALYZE executes the statement. Wrap it in BEGIN … ROLLBACK.' }
  ],
  rules: ['<b>Read the plan before tuning.</b> EXPLAIN (ANALYZE), on real data.', '<b>Find the biggest estimate gap</b>: that node is usually the problem.', '<b>ANALYZE after big loads</b> so the planner sees the new sizes.', '<b>Hash joins want the small side in memory</b>; Batches above 1 means it spilled.', '<b>Wrap EXPLAIN ANALYZE of writes</b> in BEGIN … ROLLBACK.'],
  interview: 'There are three physical join algorithms. Nested loop probes the inner side once per outer row, great with a small outer side and an index, and the only option for non-equality conditions. Hash join builds a hash table on the smaller input and probes it with the bigger one, best for large unsorted equality joins. Merge join walks two sorted inputs, cheap when an index already gives the order. To debug, I run EXPLAIN ANALYZE, read it inside out, and look for the node where estimated and actual rows diverge; a bad estimate usually means stale or missing statistics, so I run ANALYZE or add extended statistics before rewriting anything.'
});

/* ============ 13. Isolation levels and MVCC ============ */
DE_LESSONS.push({
  id: 'isolation-mvcc', module: 'foundations', order: 13, icon: 'lock', view: 'iso',
  title: { en: 'Isolation levels and MVCC' },
  level: 'Intermediate', minutes: 11, tags: ['isolation', 'mvcc', 'dirty read', 'non-repeatable read', 'phantom', 'lost update', 'write skew', 'snapshot isolation', 'serializable', 'ssi', 'vacuum', 'postgres'],
  metrics: [
    { id: 'level', label: { en: 'Isolation level' }, v: '—' },
    { id: 'anomaly', label: { en: 'Anomaly' }, v: '—' },
    { id: 'outcome', label: { en: 'Outcome' }, v: '—' }
  ],
  nodes: [
    { id: 'ta', gx: 0, gy: 0.2, label: 'Transaction A', sub: 'app server 1', icon: 'app', tone: 'user' },
    { id: 'tb', gx: 0, gy: 2.4, label: 'Transaction B', sub: 'app server 2', icon: 'app', tone: 'user' },
    { id: 'db', gx: 2.6, gy: 1.3, label: 'PostgreSQL', sub: 'Read Committed (default)', icon: 'db', tone: 'store', size: 1.2 },
    { id: 'vac', gx: 4.6, gy: 2.3, label: 'VACUUM', sub: 'removes dead versions', icon: 'gear', tone: 'proc', hidden: true }
  ],
  edges: [
    { id: 'ea', from: 'ta', to: 'db', tone: 'write' },
    { id: 'eb', from: 'tb', to: 'db', tone: 'read' },
    { id: 'ev', from: 'vac', to: 'db', tone: 'muted', dashed: true, hidden: true }
  ],
  tables: [
    { id: 'tDirty', dock: 'tr', w: 460, title: 'dirty read', cols: ['time', 'A (a refund)', 'B (a report)'], hidden: true,
      rows: [['t1', 'balance → 500, not committed', '—'], ['t2', '—', 'reads 500'], ['t3', 'ROLLBACK (back to 300)', 'report shows 500']] },
    { id: 'tNR', dock: 'tr', w: 460, title: 'non-repeatable read', cols: ['time', 'A', 'B'], hidden: true,
      rows: [['t1', 'SELECT balance → 300', '—'], ['t2', '—', 'withdraw 200; COMMIT'], ['t3', 'SELECT balance → 100', '—']] },
    { id: 'tPh', dock: 'tr', w: 460, title: 'phantom read', cols: ['time', 'A', 'B'], hidden: true,
      rows: [['t1', 'COUNT orders today → 10', '—'], ['t2', '—', 'INSERT order; COMMIT'], ['t3', 'COUNT orders today → 11', '—']] },
    { id: 'tLost', dock: 'tr', w: 460, title: 'lost update: two top-ups of 200', cols: ['time', 'A', 'B'], hidden: true,
      rows: [['t1', 'read 300', 'read 300'], ['t2', 'write 500; COMMIT', '—'], ['t3', '—', 'write 500; COMMIT'], ['result', 'balance 500', 'should be 700']] },
    { id: 'tSkew', dock: 'tr', w: 460, title: 'write skew: Olaya needs 1 courier on shift', cols: ['time', 'dispatcher A', 'dispatcher B'], hidden: true,
      rows: [['t1', 'on shift → 2', 'on shift → 2'], ['t2', 'courier 17 off', 'courier 42 off'], ['t3', 'COMMIT', 'COMMIT'], ['result', '0 on shift', 'both checks passed']] },
    { id: 'tGrid', dock: 'tr', w: 480, title: 'PostgreSQL: can it happen?', sub: 'RC Read Committed · RR Repeatable Read · SER Serializable', cols: ['anomaly', 'RC', 'RR', 'SER'], hidden: true,
      rows: [['dirty read', 'no', 'no', 'no'], ['non-repeatable read', 'yes', 'no', 'no'], ['phantom', 'yes', 'no', 'no'], ['lost update', 'yes', 'aborts', 'aborts'], ['write skew', 'yes', 'yes', 'aborts']] },
    { id: 'tMvcc', dock: 'tr', w: 480, title: 'order 101 inside the table: two versions', cols: ['version', 'status', 'xmin', 'xmax', 'seen by'], hidden: true,
      rows: [['v1', 'picked_up', '901', '905', 'snapshots before 905'], ['v2', 'delivered', '905', '—', 'snapshots after 905']] },
    { id: 'tVac', dock: 'tr', w: 460, title: 'one forgotten session', cols: ['what', 'value'], hidden: true,
      rows: [['oldest open snapshot', 'a BI session, idle in transaction for 6 h'], ['dead versions', 'kept: a snapshot might still need them'], ['table size', 'grows, for example 3× the live rows'], ['fix', 'end it; set idle_in_transaction_session_timeout']] },
    { id: 'tSsi', dock: 'tr', w: 460, title: 'Serializable: the same two dispatchers', cols: ['time', 'dispatcher A', 'dispatcher B'], hidden: true,
      rows: [['t1', 'on shift → 2', 'on shift → 2'], ['t2', 'courier 17 off', 'courier 42 off'], ['t3', 'COMMIT ok', 'ERROR 40001'], ['t4', '—', 'retry: on shift → 1, refuse']] }
  ],
  steps: [
    { title: { en: 'Isolation is a dial, not a switch' }, short: { en: 'The dial' },
      say: { en: `Isolation decides what one transaction sees of another that is running at the same time. It is a dial. Stricter levels prevent more anomalies, but cost more waiting or more retries. Let's meet the anomalies one by one.` },
      do: [{ focus: ['ta', 'tb', 'db'] }, { flow: 'ea', label: 'BEGIN' }, { flow: 'eb', label: 'BEGIN', delay: 500 }, { metric: 'level', v: 'Read Committed' }, { metric: 'anomaly', v: '?' }] },
    { title: { en: 'Dirty read: seeing work that is later undone' }, short: { en: 'Dirty read' },
      say: { en: `A refund sets a balance to five hundred but has not committed. A report reads five hundred anyway, then the refund rolls back. That is a dirty read. Read committed stops it, and Postgres never allows it.` },
      do: [{ show: ['tDirty'] }, { flow: 'ea', label: 'balance = 500' }, { flow: 'eb', label: 'reads 500?', delay: 700, reverse: true },
        { rows: 'tDirty', set: [['t1', 'balance → 500, not committed', '—'], { c: ['t2', '—', 'reads 500'], t: 'bad' }, { c: ['t3', 'ROLLBACK (back to 300)', 'report shows 500'], t: 'bad' }], mark: [1, 2] },
        { metric: 'level', v: 'Read Uncommitted' }, { metric: 'anomaly', v: { en: 'dirty read' } }, { metric: 'outcome', v: { en: 'never in Postgres' }, tone: 'ok' }] },
    { title: { en: 'Non-repeatable read: the same row, a new value' }, short: { en: 'Non-repeatable' },
      say: { en: `Under read committed, every statement takes a fresh snapshot. We read three hundred, another transaction commits a withdrawal, and the same select now says one hundred. Inside one transaction, the value changed. That is a non repeatable read.` },
      do: [{ hide: ['tDirty'] }, { show: ['tNR'] }, { flow: 'eb', label: 'withdraw; COMMIT' }, { flow: 'ea', label: 'SELECT again', delay: 700, reverse: true },
        { rows: 'tNR', set: [['t1', 'SELECT balance → 300', '—'], ['t2', '—', 'withdraw 200; COMMIT'], { c: ['t3', 'SELECT balance → 100', '—'], t: 'hot' }], mark: [2] },
        { metric: 'level', v: 'Read Committed' }, { metric: 'anomaly', v: { en: 'non-repeatable read' } }, { metric: 'outcome', v: { en: 'allowed' }, tone: 'warn' }] },
    { title: { en: 'Phantom: the same query, new rows' }, short: { en: 'Phantom' },
      say: { en: `A phantom is the same problem for a set of rows. We count ten orders today, someone inserts one and commits, and the same count returns eleven. Repeatable read stops it in Postgres, though the standard allows it.` },
      do: [{ hide: ['tNR'] }, { show: ['tPh'] }, { flow: 'eb', label: 'INSERT; COMMIT' }, { flow: 'ea', label: 'COUNT again', delay: 700, reverse: true },
        { rows: 'tPh', set: [['t1', 'COUNT orders today → 10', '—'], ['t2', '—', 'INSERT order; COMMIT'], { c: ['t3', 'COUNT orders today → 11', '—'], t: 'hot' }], mark: [2] },
        { metric: 'level', v: 'Read Committed' }, { metric: 'anomaly', v: { en: 'phantom' } }, { metric: 'outcome', v: { en: 'allowed' }, tone: 'warn' }] },
    { title: { en: 'Lost update: read, compute, overwrite' }, short: { en: 'Lost update' },
      say: { en: `Two top ups both read three hundred, add two hundred, and write five hundred. The balance should be seven hundred. One update is lost. Fix it with an atomic update, select for update, or a level that aborts one.` },
      do: [{ hide: ['tPh'] }, { show: ['tLost'] }, { flow: 'ea', label: 'write 500' }, { flow: 'eb', label: 'write 500', delay: 500 },
        { rows: 'tLost', set: [['t1', 'read 300', 'read 300'], ['t2', 'write 500; COMMIT', '—'], ['t3', '—', 'write 500; COMMIT'], { c: ['result', 'balance 500', 'should be 700'], t: 'bad' }], mark: [3] },
        { state: 'db', s: 'err' }, { metric: 'level', v: 'Read Committed' }, { metric: 'anomaly', v: { en: 'lost update' } }, { metric: 'outcome', v: { en: '200 SAR lost' }, tone: 'err' }] },
    { title: { en: 'Write skew: two safe checks, one broken rule' }, short: { en: 'Write skew' },
      say: { en: `Write skew is subtler. Each dispatcher checks that two couriers are on shift in Olaya, then takes a different one off. Neither touched the other's row, so snapshot isolation lets both commit. Now nobody is on shift.` },
      do: [{ hide: ['tLost'] }, { show: ['tSkew'] }, { label: 'db', text: 'PostgreSQL', sub: 'Repeatable Read (snapshot isolation)' }, { flow: 'ea', label: 'courier 17 off' }, { flow: 'eb', label: 'courier 42 off', delay: 400 },
        { rows: 'tSkew', set: [['t1', 'on shift → 2', 'on shift → 2'], ['t2', 'courier 17 off', 'courier 42 off'], ['t3', 'COMMIT', 'COMMIT'], { c: ['result', '0 on shift', 'both checks passed'], t: 'bad' }], mark: [3] },
        { state: 'db', s: 'err' }, { metric: 'level', v: 'Repeatable Read' }, { metric: 'anomaly', v: { en: 'write skew' } }, { metric: 'outcome', v: { en: 'rule broken' }, tone: 'err' }] },
    { title: { en: 'The grid: what each Postgres level prevents' }, short: { en: 'The grid' },
      say: { en: `Put together, Postgres gives this grid. Read committed stops only dirty reads. Repeatable read is snapshot isolation: no non repeatable reads or phantoms, and it aborts lost updates. Only serializable stops write skew.` },
      do: [{ hide: ['tSkew'] }, { show: ['tGrid'] }, { state: 'db', s: '' }, { label: 'db', text: 'PostgreSQL', sub: 'three real levels' },
        { rows: 'tGrid', set: [['dirty read', 'no', 'no', 'no'], ['non-repeatable read', 'yes', 'no', 'no'], ['phantom', 'yes', 'no', 'no'], ['lost update', 'yes', 'aborts', 'aborts'], { c: ['write skew', 'yes', 'yes', 'aborts'], t: 'hot' }], mark: [4] },
        { metric: 'level', v: { en: 'all three' } }, { metric: 'anomaly', v: { en: 'five anomalies' } }, { metric: 'outcome', v: { en: 'only Serializable stops all' } }] },
    { title: { en: 'MVCC: an update writes a new version' }, short: { en: 'MVCC' },
      say: { en: `Postgres keeps row versions. An update writes a new version and stamps the old one expired. Each snapshot picks the version it may see, so readers never block writers, and writers never block readers.` },
      do: [{ hide: ['tGrid'] }, { show: ['tMvcc'] }, { label: 'db', text: 'PostgreSQL', sub: 'row versions (MVCC)' }, { flow: 'ea', label: 'UPDATE → v2' }, { flow: 'eb', label: 'old snapshot reads v1', delay: 700, reverse: true },
        { rows: 'tMvcc', set: [{ c: ['v1', 'picked_up', '901', '905', 'snapshots before 905'], t: 'old' }, { c: ['v2', 'delivered', '905', '—', 'snapshots after 905'], t: 'new' }], mark: [1] },
        { metric: 'level', v: { en: 'any' } }, { metric: 'anomaly', v: '—' }, { metric: 'outcome', v: { en: 'no read locks' }, tone: 'ok' }] },
    { title: { en: 'Dead versions wait for VACUUM, and long transactions block it' }, short: { en: 'VACUUM' },
      say: { en: `Old versions are dead weight until no snapshot needs them, then vacuum reclaims the space. One session left idle in a transaction for six hours blocks that cleanup. The table bloats to three times its size. Keep transactions short.` },
      do: [{ hide: ['tMvcc'] }, { show: ['tVac', 'vac', 'ev'] }, { label: 'tb', text: 'BI session', sub: 'idle in transaction, 6 h' }, { flow: 'ev', label: 'cannot remove yet' },
        { rows: 'tVac', set: [{ c: ['oldest open snapshot', 'a BI session, idle in transaction for 6 h'], t: 'bad' }, ['dead versions', 'kept: a snapshot might still need them'], { c: ['table size', 'grows, for example 3× the live rows'], t: 'hot' }, ['fix', 'end it; set idle_in_transaction_session_timeout']], mark: [0, 2] },
        { state: 'db', s: 'warn' }, { metric: 'level', v: { en: 'any' } }, { metric: 'anomaly', v: { en: 'bloat' } }, { metric: 'outcome', v: { en: 'cleanup blocked' }, tone: 'warn' }] },
    { title: { en: 'Serializable (SSI): snapshots plus a referee' }, short: { en: 'SSI' },
      say: { en: `Serializable in Postgres runs on snapshots too, but it tracks who read what. When two transactions form a dangerous pattern, like our dispatchers, one fails with a serialization error. The app must retry the whole transaction.` },
      do: [{ hide: ['tVac', 'vac', 'ev'] }, { show: ['tSsi'] }, { label: 'tb', text: 'Transaction B', sub: 'app server 2' }, { label: 'db', text: 'PostgreSQL', sub: 'Serializable (SSI)' }, { flow: 'ea', label: 'COMMIT ok' }, { flow: 'eb', label: 'ERROR 40001', delay: 700, reverse: true, tone: 'err' },
        { rows: 'tSsi', set: [['t1', 'on shift → 2', 'on shift → 2'], ['t2', 'courier 17 off', 'courier 42 off'], { c: ['t3', 'COMMIT ok', 'ERROR 40001'], t: 'bad' }, { c: ['t4', '—', 'retry: on shift → 1, refuse'], t: 'new' }], mark: [2, 3] },
        { state: 'db', s: 'ok' }, { metric: 'level', v: 'Serializable' }, { metric: 'anomaly', v: { en: 'write skew' } }, { metric: 'outcome', v: { en: 'one aborts, retry' }, tone: 'ok' }] },
    { title: { en: 'Pick the level per transaction' }, short: { en: 'Habit' },
      say: { en: `We start at read committed. Hot counters get atomic updates or select for update. When a rule spans several rows, we run that transaction as serializable and wrap it in a retry loop.` },
      do: [{ hide: ['tSsi'] }, { state: 'db', s: '' }, { label: 'db', text: 'PostgreSQL', sub: 'Read Committed (default)' }, { focus: ['ta', 'tb', 'db'] }, { flow: 'ea' }, { flow: 'eb', delay: 500 },
        { metric: 'level', v: { en: 'RC by default' }, tone: 'ok' }, { metric: 'anomaly', v: { en: 'atomic UPDATE, FOR UPDATE' } }, { metric: 'outcome', v: { en: 'Serializable + retry' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'The anomaly grid: the standard vs real engines', body: `<table><tr><th>Anomaly</th><th>What happens</th><th>SQL standard: first level that forbids it</th><th>PostgreSQL</th></tr>
      <tr><td>Dirty read</td><td>Read another transaction's uncommitted change</td><td>Read Committed</td><td>Never, at any level</td></tr>
      <tr><td>Non-repeatable read</td><td>Re-read a row and get a new committed value</td><td>Repeatable Read</td><td>Repeatable Read</td></tr>
      <tr><td>Phantom</td><td>Re-run a query and get new rows</td><td>Serializable</td><td>Repeatable Read (stricter than the standard)</td></tr>
      <tr><td>Lost update</td><td>Two read-modify-writes, one overwrites the other</td><td>Not named in the standard</td><td>Repeatable Read aborts the second writer</td></tr>
      <tr><td>Write skew</td><td>Two transactions read the same rows, write different ones, and break a rule together</td><td>Not named in the standard</td><td>Only Serializable</td></tr></table>
      <p>Names hide differences. MySQL InnoDB defaults to Repeatable Read: plain SELECTs read a consistent snapshot, but locking reads and UPDATEs see the latest row, and lost updates are not detected. Oracle's Serializable is snapshot isolation, so it allows write skew. Read your engine's isolation page, not the level's name.</p>` },
    { h: 'Fixing write skew without Serializable', body: `<ul><li><b>Lock what you read:</b> <code>SELECT … FROM couriers WHERE zone = 'Olaya' AND on_shift FOR UPDATE</code>. Both dispatchers now queue on the same rows.</li>
      <li><b>Materialize the conflict:</b> when the rule is about rows that do not exist yet (double-booking a slot), create a row per slot and lock it.</li>
      <li><b>Let a constraint enforce it:</b> a unique or exclusion constraint (Postgres <code>EXCLUDE USING gist</code> for overlapping time ranges) is checked by the database at commit.</li>
      <li><b>Serializable:</b> the simplest to reason about; pay with retries.</li></ul>` },
    { h: 'MVCC under the hood', body: `<table><tr><th>Engine</th><th>Where old versions live</th><th>Cleanup</th><th>What a long transaction costs</th></tr>
      <tr><td>PostgreSQL</td><td>In the table itself: each version has <code>xmin</code> (created by) and <code>xmax</code> (expired by)</td><td>VACUUM / autovacuum removes dead versions no snapshot can see</td><td>Table and index bloat</td></tr>
      <tr><td>MySQL InnoDB, Oracle</td><td>Latest row in place; older versions rebuilt from undo logs</td><td>Purge (InnoDB) or undo retention (Oracle)</td><td>Undo grows; old reads get slower (InnoDB history list length) or fail with "snapshot too old" (Oracle)</td></tr>
      <tr><td>Iceberg, Delta</td><td>Whole data files, tracked by snapshots</td><td>Snapshot expiry and VACUUM</td><td>Old files kept for time travel cost storage</td></tr></table>
      <p>Also in Postgres: index-only scans skip the table only for pages VACUUM marked all-visible, and <code>idle_in_transaction_session_timeout</code> ends sessions that hold a snapshot while doing nothing.</p>` },
    { h: 'Serializable Snapshot Isolation and retries', body: `<p>SSI (Cahill, Röhm and Fekete, SIGMOD 2008; in PostgreSQL since 9.1) runs every transaction on a snapshot, records read-write dependencies between transactions, and aborts one when it sees two consecutive ones (a "dangerous structure" that could form a cycle). It can abort a transaction that would have been fine (false positives), so retries are part of the design.</p>
<pre><code>for attempt in range(5):
    try:
        with conn.transaction(isolation="serializable"):
            take_courier_off_shift(17)   # reads the count, then writes
        break
    except SerializationFailure:         # SQLSTATE 40001
        sleep(random.uniform(0, 0.05 * 2 ** attempt))</code></pre>
      <p>Retry the whole transaction, reads included, never just the failing statement. Keep serializable transactions short, and declare read-only reports <code>READ ONLY DEFERRABLE</code> so they never abort.</p>` }
  ],
  quiz: [
    { q: 'Postgres, Read Committed: a transaction reads a balance twice and gets 300, then 100. Which anomaly?', a: ['Dirty read', 'Non-repeatable read', 'Phantom', 'Write skew'], c: 1, why: 'Another transaction committed between the two reads; each statement gets a fresh snapshot.' },
    { q: 'Two dispatchers each see 2 couriers on shift and each takes a different one off. Which level stops it in Postgres?', a: ['Read Committed', 'Repeatable Read', 'Serializable', 'None'], c: 2, why: 'Write skew: they wrote different rows, so snapshot isolation sees no conflict. Only SSI catches it.' },
    { q: 'Can a Postgres transaction ever see another transaction\'s uncommitted change?', a: ['Yes, at Read Uncommitted', 'No, never', 'Only at Serializable', 'Only with FOR UPDATE'], c: 1, why: 'Postgres treats Read Uncommitted as Read Committed.' },
    { q: 'A table keeps growing though rows are updated, not inserted. A session has been idle in transaction for 6 hours. Why?', a: ['Autovacuum is off by default', 'Its snapshot stops VACUUM from removing dead row versions', 'Indexes are corrupted', 'WAL is full'], c: 1, why: 'Dead versions newer than the oldest open snapshot cannot be removed.' },
    { q: 'A Serializable transaction fails with SQLSTATE 40001. What should the app do?', a: ['Log a bug', 'Retry the whole transaction', 'Retry only the last statement', 'Switch to Read Uncommitted'], c: 1, why: 'Serialization failures are expected under SSI; the retry re-reads fresh data.' },
    { q: 'In MVCC, does a long SELECT block an UPDATE on the same row?', a: ['Yes, always', 'No: the reader uses its snapshot\'s version', 'Only at Serializable', 'Only on indexed columns'], c: 1, why: 'Readers and writers do not block each other; only writers on the same row wait.' }
  ],
  rules: ['<b>Read Committed by default</b>; know exactly what it allows.', '<b>Counters: atomic UPDATE</b> (balance = balance + 200) or FOR UPDATE, never read-then-write in the app.', '<b>Rules across rows</b> (at least one courier on shift): Serializable plus a retry loop, or lock what you read.', '<b>Retry the whole transaction</b> on 40001, with backoff.', '<b>Keep transactions short</b>; never leave a session idle in transaction.'],
  interview: 'Isolation levels trade anomalies for waiting or retries. Read Committed, the Postgres default, stops dirty reads but allows non-repeatable reads, phantoms and lost updates. Repeatable Read in Postgres is snapshot isolation: no non-repeatable reads or phantoms, and the second writer of a row is aborted, but write skew still slips through. Serializable uses SSI, which tracks read-write dependencies and aborts one transaction, so the app must retry. Underneath is MVCC: updates write new row versions, readers use snapshots and never block writers, and VACUUM removes dead versions, which a long-running transaction can block.'
});

/* ============ Storage 6. NoSQL data models (module storage; lives here with the other Phase 4 lessons) ============ */
DE_LESSONS.push({
  id: 'nosql-models', module: 'storage', order: 6, icon: 'cube', view: 'iso',
  title: { en: 'NoSQL data models and LSM-trees' },
  level: 'Intermediate', minutes: 11, tags: ['nosql', 'key-value', 'document', 'wide-column', 'cassandra', 'dynamodb', 'mongodb', 'graph', 'partition key', 'clustering key', 'lsm-tree', 'sstable', 'compaction', 'bloom filter', 'b-tree'],
  metrics: [
    { id: 'model', label: { en: 'Data model' }, v: '—' },
    { id: 'key', label: { en: 'Access by' }, v: '—' },
    { id: 'trade', label: { en: 'Gives up' }, v: '—' }
  ],
  nodes: [
    { id: 'app', gx: 0, gy: 1.3, label: 'Delivery app', sub: 'four shapes of data', icon: 'app', tone: 'user', size: 1.05 },
    { id: 'kv', gx: 1.5, gy: -0.7, label: 'Key-value', sub: 'carts, sessions', icon: 'key', tone: 'store' },
    { id: 'doc', gx: 3.3, gy: 0.1, label: 'Document', sub: 'menus', icon: 'file', tone: 'store' },
    { id: 'wide', gx: 3.6, gy: 1.8, label: 'Wide-column', sub: 'courier GPS pings', icon: 'table', tone: 'store' },
    { id: 'graph', gx: 2.0, gy: 3.0, label: 'Graph', sub: 'referrals', icon: 'users', tone: 'store' },
    { id: 'mem', gx: 2.3, gy: 0.5, label: 'memtable', sub: 'sorted, in memory', icon: 'layers', tone: 'proc', hidden: true },
    { id: 'wal', gx: 2.3, gy: 2.5, label: 'commit log', sub: 'append-only, on disk', icon: 'log', tone: 'base', hidden: true },
    { id: 'sst', gx: 4.3, gy: 0.5, label: 'SSTables', sub: 'immutable sorted files', icon: 'file', tone: 'store', size: 1.1, hidden: true },
    { id: 'comp', gx: 4.3, gy: 2.5, label: 'compaction', sub: 'merges files', icon: 'gear', tone: 'proc', hidden: true }
  ],
  edges: [
    { id: 'ekv', from: 'app', to: 'kv', tone: 'read' },
    { id: 'edoc', from: 'app', to: 'doc', tone: 'read' },
    { id: 'ewide', from: 'app', to: 'wide', tone: 'write' },
    { id: 'egraph', from: 'app', to: 'graph', tone: 'read' },
    { id: 'wl', from: 'app', to: 'wal', tone: 'write', hidden: true },
    { id: 'wm', from: 'app', to: 'mem', tone: 'write', hidden: true },
    { id: 'fl', from: 'mem', to: 'sst', tone: 'write', hidden: true },
    { id: 'cp', from: 'comp', to: 'sst', tone: 'muted', dashed: true, hidden: true }
  ],
  tables: [
    { id: 'tKV', dock: 'tr', w: 440, title: 'key-value: get and put by key', cols: ['key', 'value', 'expires'], hidden: true,
      rows: [['session:9f2c', '{customer 42, Riyadh}', '30 min'], ['cart:42', '2 shawarma, 1 juice', '24 h'], ['ratelimit:42', '17 requests', '1 min']] },
    { id: 'tDoc', dock: 'tr', w: 440, title: 'document: one menu, one fetch', cols: ['field', 'value'], hidden: true,
      rows: [['_id', 'rest_7'], ['name', 'Shawarma House'], ['menu[0]', '{item: shawarma, price: 18}'], ['menu[1]', '{item: fries, price: 9, spicy: true}'], ['hours', '{open: 11:00, close: 02:00}']] },
    { id: 'tWide', dock: 'tr', w: 460, title: 'pings_by_courier', sub: 'PRIMARY KEY ((courier_id, day), ts)', cols: ['courier', 'day', 'ts ↓', 'lat, lon'], hidden: true,
      rows: [['17', '12-17', '19:42:10', '24.69, 46.68'], ['17', '12-17', '19:42:00', '24.69, 46.67'], ['17', '12-17', '19:41:50', '24.68, 46.67'], ['42', '12-17', '19:42:05', '24.71, 46.66']] },
    { id: 'tQF', dock: 'tr', w: 460, title: 'one table per query', cols: ['query', 'table', 'partition key'], hidden: true,
      rows: [['one courier\'s pings today', 'pings_by_courier', '(courier_id, day)'], ['couriers in a zone now', 'couriers_by_zone', '(zone)'], ['a customer\'s orders', 'orders_by_customer', '(customer_id)'], ['WHERE on any other column', 'ALLOW FILTERING', 'scans every node']] },
    { id: 'tHot', dock: 'tr', w: 440, title: 'what the partition key does to size', cols: ['partition key', 'rows per partition', 'verdict'], hidden: true,
      rows: [['(courier_id)', 'grows forever', 'unbounded'], ['(courier_id, day)', '8,640 a day, then a new one', 'bounded'], ['(city)', 'every courier in Riyadh', 'hot spot']] },
    { id: 'tGraph', dock: 'tr', w: 460, title: 'referrals: who did my referrals refer?', cols: ['hops', 'SQL', 'graph query'], hidden: true,
      rows: [['1', 'one self join', 'one pattern'], ['2', 'two self joins', 'same pattern'], ['1 to 5', 'WITH RECURSIVE', '(a)-[:REFERRED*1..5]->(b)']] },
    { id: 'tLsmW', dock: 'tr', w: 440, title: 'LSM write path', cols: ['step', 'where', 'cost'], hidden: true,
      rows: [['1 · append', 'commit log on disk', 'sequential write'], ['2 · insert', 'memtable, sorted in memory', 'no disk seek'], ['3 · flush when full', 'a new immutable SSTable', 'one sequential file']] },
    { id: 'tLsmR', dock: 'tr', w: 440, title: 'LSM read path: courier 17\'s status', cols: ['look in', 'result', 'why'], hidden: true,
      rows: [['memtable', 'not here', 'checked first'], ['SSTable 3 (newest)', 'skipped', 'bloom filter: definitely not'], ['SSTable 2', 'found: delivering', 'newest version wins'], ['SSTable 1 (oldest)', 'not read', 'already found']] },
    { id: 'tComp', dock: 'tr', w: 440, title: 'compaction: three SSTables become one', cols: ['key', 'before', 'after'], hidden: true,
      rows: [['courier 17 status', '3 versions', 'latest only'], ['order 101', 'value + tombstone', 'gone after gc_grace'], ['courier 42 status', '1 version', 'kept']] },
    { id: 'tBL', dock: 'tr', w: 470, title: 'B-tree vs LSM-tree', cols: ['', 'B-tree', 'LSM-tree'], hidden: true,
      rows: [['writes', 'update pages in place', 'append, flush, compact later'], ['reads', 'one tree walk', 'memtable + several SSTables'], ['best for', 'read-heavy, updates', 'write-heavy: events, time series'], ['used by', 'Postgres, InnoDB, SQL Server', 'Cassandra, RocksDB, HBase']] }
  ],
  steps: [
    { title: { en: 'One app, four shapes of data' }, short: { en: 'Four shapes' },
      say: { en: `Our app stores four shapes of data. Carts are looked up by key. Menus are nested documents. Courier pings are a firehose of writes. Referrals form a graph. NoSQL is a family of models, each built for one shape.` },
      do: [{ focus: ['app', 'kv', 'doc', 'wide', 'graph'] }, { flow: 'ekv' }, { flow: 'edoc', delay: 300 }, { flow: 'ewide', count: 3, delay: 600 }, { flow: 'egraph', delay: 900 },
        { metric: 'model', v: '?' }, { metric: 'key', v: '?' }, { metric: 'trade', v: { en: 'joins, often' } }] },
    { title: { en: 'Key-value: get and put, nothing else' }, short: { en: 'Key-value' },
      say: { en: `A key value store does one thing: get and put by key. A session or a cart comes back in under a millisecond, often from memory. Ask which carts contain shawarma, though, and it has no answer.` },
      do: [{ show: ['tKV'] }, { focus: ['app', 'kv'] }, { flow: 'ekv', label: 'GET cart:42' },
        { rows: 'tKV', set: [['session:9f2c', '{customer 42, Riyadh}', '30 min'], { c: ['cart:42', '2 shawarma, 1 juice', '24 h'], t: 'hot' }, ['ratelimit:42', '17 requests', '1 min']], mark: [1] },
        { state: 'kv', s: 'ok' }, { metric: 'model', v: { en: 'key-value' } }, { metric: 'key', v: { en: 'the key only' } }, { metric: 'trade', v: { en: 'queries by value' } }] },
    { title: { en: 'Document: store what you read together' }, short: { en: 'Document' },
      say: { en: `A document store keeps the whole menu as one nested document, so the restaurant page is one fetch. Fields can differ between documents. Embed what you read together, and reference what changes on its own.` },
      do: [{ hide: ['tKV'] }, { show: ['tDoc'] }, { focus: ['app', 'doc'] }, { flow: 'edoc', label: 'find rest_7' },
        { rows: 'tDoc', set: [['_id', 'rest_7'], ['name', 'Shawarma House'], { c: ['menu[0]', '{item: shawarma, price: 18}'], t: 'new' }, { c: ['menu[1]', '{item: fries, price: 9, spicy: true}'], t: 'new' }, ['hours', '{open: 11:00, close: 02:00}']], mark: [2, 3] },
        { state: 'doc', s: 'ok' }, { metric: 'model', v: { en: 'document' } }, { metric: 'key', v: { en: 'id, or indexed fields' } }, { metric: 'trade', v: { en: 'cross-document joins' } }] },
    { title: { en: 'Wide-column: the partition key picks the node' }, short: { en: 'Wide-column' },
      say: { en: `A wide column store like Cassandra splits a table by its partition key. Courier and day pick the node. Inside the partition, the clustering key keeps pings sorted newest first, so today's track is one sequential read.` },
      do: [{ hide: ['tDoc'] }, { show: ['tWide'] }, { focus: ['app', 'wide'] }, { label: 'wide', text: 'Wide-column', sub: 'partition (17, 12-17) → node 3' }, { flow: 'ewide', count: 3, label: 'ping' },
        { rows: 'tWide', set: [{ c: ['17', '12-17', '19:42:10', '24.69, 46.68'], t: 'hot' }, { c: ['17', '12-17', '19:42:00', '24.69, 46.67'], t: 'hot' }, { c: ['17', '12-17', '19:41:50', '24.68, 46.67'], t: 'hot' }, ['42', '12-17', '19:42:05', '24.71, 46.66']], mark: [0, 1, 2] },
        { state: 'wide', s: 'ok' }, { metric: 'model', v: { en: 'wide-column' } }, { metric: 'key', v: { en: 'partition + clustering key' } }, { metric: 'trade', v: { en: 'joins, ad hoc filters' } }] },
    { title: { en: 'No joins: one table per query' }, short: { en: 'Query-first' },
      say: { en: `There are no joins, so we model from the queries. Each question gets its own table, keyed for that question, and we write the data twice. A filter on any other column needs allow filtering, which scans every node.` },
      do: [{ hide: ['tWide'] }, { show: ['tQF'] }, { label: 'wide', text: 'Wide-column', sub: 'one table per query' }, { flow: 'ewide', label: 'write twice' },
        { rows: 'tQF', set: [{ c: ['one courier\'s pings today', 'pings_by_courier', '(courier_id, day)'], t: 'new' }, { c: ['couriers in a zone now', 'couriers_by_zone', '(zone)'], t: 'new' }, ['a customer\'s orders', 'orders_by_customer', '(customer_id)'], { c: ['WHERE on any other column', 'ALLOW FILTERING', 'scans every node'], t: 'bad' }], mark: [3] },
        { metric: 'model', v: { en: 'query-first' } }, { metric: 'key', v: { en: 'one key per question' } }, { metric: 'trade', v: { en: 'storage, write twice' } }] },
    { title: { en: 'Bound the partition, or it grows forever' }, short: { en: 'Partition size' },
      say: { en: `The partition key also sets partition size. Courier alone grows forever. City puts all of Riyadh on one node, a hot spot. Courier plus day stays bounded, about eight thousand pings, then starts fresh.` },
      do: [{ hide: ['tQF'] }, { show: ['tHot'] }, { label: 'wide', text: 'Wide-column', sub: 'key: (courier_id, day)' },
        { rows: 'tHot', set: [{ c: ['(courier_id)', 'grows forever', 'unbounded'], t: 'bad' }, { c: ['(courier_id, day)', '8,640 a day, then a new one', 'bounded'], t: 'new' }, { c: ['(city)', 'every courier in Riyadh', 'hot spot'], t: 'bad' }], mark: [1] },
        { metric: 'model', v: { en: 'wide-column' } }, { metric: 'key', v: '(courier_id, day)' }, { metric: 'trade', v: { en: 'a day bucket in every query' } }] },
    { title: { en: 'Graph: when the relationships are the data' }, short: { en: 'Graph' },
      say: { en: `Referrals are a graph. Who did my referrals refer? In SQL every extra hop is another self join, or a recursive query. A graph database stores the edges directly and follows them, so depth is one pattern.` },
      do: [{ hide: ['tHot'] }, { show: ['tGraph'] }, { label: 'wide', text: 'Wide-column', sub: 'courier GPS pings' }, { focus: ['app', 'graph'] }, { flow: 'egraph', label: 'MATCH referrals' },
        { rows: 'tGraph', set: [['1', 'one self join', 'one pattern'], ['2', 'two self joins', 'same pattern'], { c: ['1 to 5', 'WITH RECURSIVE', '(a)-[:REFERRED*1..5]->(b)'], t: 'hot' }], mark: [2] },
        { state: 'graph', s: 'ok' }, { metric: 'model', v: { en: 'graph' } }, { metric: 'key', v: { en: 'follow edges' } }, { metric: 'trade', v: { en: 'big scans and aggregates' } }] },
    { title: { en: 'LSM-tree writes: append, sort in memory, flush' }, short: { en: 'LSM writes' },
      say: { en: `Why does Cassandra swallow writes so fast? It uses an LSM tree. A write is appended to a commit log, then put in a sorted memtable. When that fills, it is flushed as an immutable file.` },
      do: [{ hide: ['tGraph', 'kv', 'doc', 'wide', 'graph', 'ekv', 'edoc', 'ewide', 'egraph'] }, { show: ['tLsmW', 'mem', 'wal', 'sst', 'wl', 'wm', 'fl'] }, { flow: 'wl', label: 'append' }, { flow: 'wm', label: 'insert sorted', delay: 500 }, { flow: 'fl', label: 'flush', delay: 1300 },
        { rows: 'tLsmW', set: [{ c: ['1 · append', 'commit log on disk', 'sequential write'], t: 'new' }, { c: ['2 · insert', 'memtable, sorted in memory', 'no disk seek'], t: 'new' }, { c: ['3 · flush when full', 'a new immutable SSTable', 'one sequential file'], t: 'new' }], mark: [0, 1, 2] },
        { metric: 'model', v: { en: 'LSM-tree' } }, { metric: 'key', v: { en: 'sorted by key' } }, { metric: 'trade', v: { en: 'read speed, later' } }] },
    { title: { en: 'LSM reads: newest first, bloom filters skip files' }, short: { en: 'LSM reads' },
      say: { en: `Reads pay for it. To find courier seventeen, check the memtable, then files from newest to oldest. A bloom filter per file says definitely not here, so most files are skipped without a disk read.` },
      do: [{ hide: ['tLsmW'] }, { show: ['tLsmR'] }, { flow: 'wm', label: 'check memtable', reverse: true }, { flow: 'fl', label: 'SSTables, newest first', delay: 600 },
        { rows: 'tLsmR', set: [['memtable', 'not here', 'checked first'], { c: ['SSTable 3 (newest)', 'skipped', 'bloom filter: definitely not'], t: 'old' }, { c: ['SSTable 2', 'found: delivering', 'newest version wins'], t: 'new' }, ['SSTable 1 (oldest)', 'not read', 'already found']], mark: [1, 2] },
        { metric: 'model', v: { en: 'LSM-tree' } }, { metric: 'key', v: { en: 'memtable, then files' } }, { metric: 'trade', v: { en: 'read amplification' }, tone: 'warn' }] },
    { title: { en: 'Compaction merges files and drops tombstones' }, short: { en: 'Compaction' },
      say: { en: `In the background, compaction merges files. Three versions of a courier's status become one, and deleted rows, marked by tombstones, finally disappear. It rewrites data again and again, which is the price of fast writes.` },
      do: [{ hide: ['tLsmR'] }, { show: ['tComp', 'comp', 'cp'] }, { flow: 'cp', label: 'merge 3 → 1' },
        { rows: 'tComp', set: [{ c: ['courier 17 status', '3 versions', 'latest only'], t: 'new' }, { c: ['order 101', 'value + tombstone', 'gone after gc_grace'], t: 'del' }, ['courier 42 status', '1 version', 'kept']], mark: [0, 1] },
        { state: 'comp', s: 'ok' }, { metric: 'model', v: { en: 'LSM-tree' } }, { metric: 'key', v: '—' }, { metric: 'trade', v: { en: 'write amplification' }, tone: 'warn' }] },
    { title: { en: 'B-tree vs LSM-tree' }, short: { en: 'B-tree vs LSM' },
      say: { en: `A B tree, as in Postgres, updates pages in place: steady reads, slower random writes. An LSM tree turns writes into sequential appends and pays later in compaction and reads. Write heavy workloads favour LSM.` },
      do: [{ hide: ['tComp'] }, { show: ['tBL'] }, { state: 'comp', s: '' }, { focus: ['mem', 'sst', 'comp'] },
        { rows: 'tBL', set: [{ c: ['writes', 'update pages in place', 'append, flush, compact later'], t: 'hot' }, ['reads', 'one tree walk', 'memtable + several SSTables'], ['best for', 'read-heavy, updates', 'write-heavy: events, time series'], ['used by', 'Postgres, InnoDB, SQL Server', 'Cassandra, RocksDB, HBase']], mark: [0] },
        { metric: 'model', v: { en: 'B-tree or LSM' } }, { metric: 'key', v: { en: 'both sorted by key' } }, { metric: 'trade', v: { en: 'reads vs writes' } }] },
    { title: { en: 'Start from the queries, not the database' }, short: { en: 'Habit' },
      say: { en: `Before picking a database, we write down the queries and their volumes. If Postgres with a JSON column covers them, we stop there. A NoSQL store earns its place with a pattern Postgres cannot serve.` },
      do: [{ hide: ['tBL', 'mem', 'wal', 'sst', 'comp', 'wl', 'wm', 'fl', 'cp'] }, { show: ['kv', 'doc', 'wide', 'graph', 'ekv', 'edoc', 'ewide', 'egraph'] }, { state: 'kv', s: '' }, { state: 'doc', s: '' }, { state: 'wide', s: '' }, { state: 'graph', s: '' },
        { focus: ['app', 'kv', 'doc', 'wide', 'graph'] }, { flow: 'ekv' }, { flow: 'ewide', delay: 400 },
        { metric: 'model', v: { en: 'queries first' }, tone: 'ok' }, { metric: 'key', v: { en: 'access patterns' } }, { metric: 'trade', v: { en: 'Postgres by default' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'The four models at a glance', body: `<table><tr><th>Model</th><th>Examples</th><th>Access</th><th>Good for</th><th>Weak at</th></tr>
      <tr><td>Key-value</td><td>Redis, Valkey, DynamoDB (simple keys)</td><td>Get and put by key</td><td>Sessions, carts, caches, rate limits, feature flags</td><td>Any query by value</td></tr>
      <tr><td>Document</td><td>MongoDB, Couchbase, Postgres JSONB</td><td>By id, or by indexed fields inside the document</td><td>Aggregates read together: a menu, a user profile, a product with variants</td><td>Many-to-many relations, cross-document transactions (possible, but costly)</td></tr>
      <tr><td>Wide-column</td><td>Cassandra, ScyllaDB, HBase, Bigtable</td><td>Partition key, then a clustering-key range</td><td>Huge write rates, time series, per-entity timelines</td><td>Joins, filters off the key, aggregates</td></tr>
      <tr><td>Graph</td><td>Neo4j, Amazon Neptune</td><td>Pattern matching and traversals (Cypher, Gremlin, ISO GQL)</td><td>Fraud rings, recommendations, multi-hop relations</td><td>Bulk scans and wide aggregates</td></tr></table>
      <p>Handy limits: a MongoDB document is at most 16 MB; a DynamoDB item at most 400 KB. Both push you to model large or growing lists as separate items.</p>` },
    { h: 'Wide-column modeling, done right', body: `<pre><code>CREATE TABLE pings_by_courier (
  courier_id int, day date, ts timestamp, lat double, lon double,
  PRIMARY KEY ((courier_id, day), ts)
) WITH CLUSTERING ORDER BY (ts DESC);</code></pre>
      <ul><li><b>Partition key</b> <code>(courier_id, day)</code> is hashed to a token that picks the replicas. Every query must give it in full.</li>
      <li><b>Clustering key</b> <code>ts</code> sorts rows inside the partition, so a time range is one sequential read.</li>
      <li><b>Bucket by time</b> to bound partitions; spread hot keys (a city, a celebrity) by adding a bucket number.</li>
      <li><b>One table per query</b>, written together (a logged batch keeps them in step, at a cost).</li>
      <li><b>DynamoDB</b> uses the same idea: partition key plus sort key, and single-table design packs several entity types into one table, with access patterns chosen up front.</li></ul>` },
    { h: 'LSM-trees in more detail', body: `<ul><li><b>Write path:</b> commit log (for crash recovery) → memtable (sorted) → flush to an immutable SSTable. No in-place updates: an update is a newer version; a delete is a tombstone.</li>
      <li><b>Read path:</b> memtable, then SSTables newest to oldest; per-file bloom filters and partition indexes avoid most disk reads.</li>
      <li><b>Compaction strategies (Cassandra):</b> size-tiered (write-heavy), leveled (read-heavy, more rewriting), time-window (time series with TTL), and the unified strategy added in Cassandra 5.0.</li>
      <li><b>Tombstones</b> are kept for <code>gc_grace_seconds</code> (10 days by default) so every replica learns about the delete before it is purged. Many deletes in one partition make reads slow.</li>
      <li><b>Amplification:</b> LSM trades read and space amplification for cheap writes; B-trees trade random page writes for predictable reads. Same idea as the indexes lesson, seen from the storage engine.</li></ul>` },
    { h: 'Choosing in an interview', body: `<ol><li>List the access patterns with volumes and latency targets.</li><li>Check consistency needs: money and inventory want transactions; a GPS ping can be eventually consistent.</li><li>Default to a relational database (Postgres with JSONB covers many document cases).</li><li>Pick NoSQL for a named reason: millions of writes per second, a key-only access path, a deep graph traversal, or a schema that truly varies.</li><li>Say what you give up: joins, ad hoc queries, multi-row transactions, and the analytics you will now do elsewhere (CDC into the warehouse).</li></ol>` }
  ],
  quiz: [
    { q: 'In Cassandra, PRIMARY KEY ((courier_id, day), ts). What does day do?', a: ['Sorts rows inside the partition', 'Is part of the partition key, so it bounds partition size', 'Creates a secondary index', 'Nothing'], c: 1, why: 'Both columns in the inner parentheses form the partition key; ts is the clustering key.' },
    { q: 'You need couriers by zone, but the table is keyed by courier. The Cassandra way?', a: ['ALLOW FILTERING', 'A second table keyed by zone, written alongside', 'A JOIN', 'A bigger cluster'], c: 1, why: 'Query-first modeling: one table per access pattern.' },
    { q: 'Why are LSM-tree writes fast?', a: ['They skip durability', 'They append sequentially (commit log, then memtable flushes), with no in-place page updates', 'They use B-trees', 'They compress everything'], c: 1, why: 'Sequential appends avoid random disk writes; the cost moves to compaction and reads.' },
    { q: 'What does a bloom filter tell an LSM read?', a: ['Where the key is', 'That the key is definitely not in this file (or maybe is)', 'The newest version', 'The partition size'], c: 1, why: 'No false negatives: "no" means skip the file; "maybe" means read it.' },
    { q: 'A Cassandra partition has millions of deleted rows and reads are slow. Why?', a: ['Deletes are instant', 'Tombstones are kept until gc_grace_seconds and compaction, and reads must skip them', 'The commit log is full', 'Bloom filters are off'], c: 1, why: 'Deletes are markers; until purged, every read scans past them.' }
  ],
  rules: ['<b>List the queries first</b>, then pick the model.', '<b>Postgres (with JSONB) by default</b>; NoSQL for a named reason.', '<b>Wide-column: one table per query</b>, partition key in every query.', '<b>Bound every partition</b> with a time bucket.', '<b>LSM for write-heavy, B-tree for read-heavy</b>, and know what compaction costs.'],
  interview: 'NoSQL is a set of data models, each built for an access pattern: key-value for lookups by key, documents for aggregates read together, wide-column for huge write rates with a partition key and a clustering key, and graphs for multi-hop relationships. In wide-column stores I model one table per query and bound partitions with a time bucket, since there are no joins and filters off the key scan the cluster. Underneath, wide-column stores such as Cassandra, HBase and ScyllaDB (and engines like RocksDB) use LSM-trees: writes go to a commit log and an in-memory memtable, flush to immutable SSTables, and compaction merges them, so writes are cheap and reads pay with bloom filters and multiple files. B-trees update in place and favour reads. I default to Postgres and pick NoSQL only for a pattern it cannot serve.'
});
