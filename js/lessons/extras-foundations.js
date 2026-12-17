/* Module 01 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'de-lifecycle': {
    knob: {
      label: { en: 'How fresh the dashboard must be' },
      from: 2,
      start: 1,
      options: [
        { label: { en: 'Daily' }, caption: { en: 'One nightly batch: the cheapest option, but the dashboard can be a full day behind.' },
          do: [{ metric: 'fresh', v: 'up to 24 h', tone: 'warn' }, { flow: 'e3', label: 'nightly' }] },
        { label: { en: 'Hourly' }, caption: { en: 'Hourly pulls are enough for planning tomorrow\'s drivers; numbers are at most an hour old.' },
          do: [{ metric: 'fresh', v: 'about 1 h' }, { flow: 'e3', label: 'hourly' }] },
        { label: { en: 'Seconds' }, caption: { en: 'CDC and streaming give seconds of freshness, but we now run Kafka around the clock.' },
          do: [{ metric: 'fresh', v: 'seconds', tone: 'ok' }, { flow: 'e1', label: 'CDC', count: 2 }, { flow: 'e2', label: 'stream', count: 3, gap: 300 }] }
      ]
    },
    sources: [
      { title: 'Reis and Housley: Fundamentals of Data Engineering (O\'Reilly, 2022)', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' }
    ]
  },

  'oltp-olap': {
    knob: {
      label: { en: 'Where the finance query runs' },
      from: 4,
      start: 0,
      options: [
        { label: { en: 'Production Postgres' }, caption: { en: 'A full scan of 50M rows competes with live checkouts: 95 s, and checkout slows.' },
          do: [{ state: 'pg', s: 'err' }, { flow: 'e2', label: 'FULL SCAN 50M', tone: 'err', reverse: true, dur: 2400 },
            { metric: 'wl', v: 'OLTP + scan' }, { metric: 'rows', v: '50,000,000', tone: 'err' }, { metric: 'lat', v: '95 s', tone: 'err' }, { metric: 'risk', v: 'checkout slows', tone: 'err' }] },
        { label: { en: 'Read replica' }, caption: { en: 'A replica protects checkout, but it is still a row store, and long scans lag replication.' },
          do: [{ state: 'pg', s: 'warn' }, { note: 'pg', text: 'replica: same row store, same full scan' },
            { metric: 'wl', v: 'OLTP replica' }, { metric: 'rows', v: '50,000,000', tone: 'warn' }, { metric: 'lat', v: 'about 95 s', tone: 'warn' }, { metric: 'risk', v: 'replica lags', tone: 'warn' }] },
        { label: { en: 'Warehouse' }, caption: { en: 'Columns on many machines: it reads 2 columns and answers in about 1 second.' },
          do: [{ show: ['etl', 'wh', 'bi', 'e3', 'e4', 'e5'] }, { state: 'pg', s: 'ok' }, { state: 'wh', s: 'ok' }, { flow: 'e5', label: 'SUM(amount)', tone: 'read', count: 2 },
            { metric: 'wl', v: 'OLAP' }, { metric: 'rows', v: '50M · 2 cols', tone: 'ok' }, { metric: 'lat', v: '1.1 s', tone: 'ok' }, { metric: 'risk', v: 'none', tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Melnik et al.: Dremel, interactive analysis of web-scale datasets (VLDB 2010)', url: 'https://research.google/pubs/dremel-interactive-analysis-of-web-scale-datasets-2/', kind: 'paper' }
    ]
  },

  'row-vs-column': {
    knob: {
      label: { en: 'Columns the query reads' },
      from: 4,
      start: 0,
      options: [
        { label: { en: 'city, amount' }, caption: { en: 'Two small columns: the column store reads about 6% of the bytes.' },
          do: [{ flow: 'eC', label: 'city + amount', tone: 'read', count: 2 }, { metric: 'bytes', v: '~6%', tone: 'ok' }, { metric: 'time', v: '0.7 s', tone: 'ok' },
            { rows: 'tC', set: [{ c: ['id', '1, 2, 3, 4, 5'], t: 'old' }, { c: ['customer', 'Sara, Omar, Lina, Fahad, Noura'], t: 'old' }, { c: ['city', 'Riyadh, Jeddah, Riyadh, Dammam, Riyadh'], t: 'read' }, { c: ['SAR', '74, 52, 118, 39, 66'], t: 'read' }, { c: ['notes', '"no onions", "ring bell", …'], t: 'old' }], mark: [2, 3] }] },
        { label: { en: 'All but notes' }, caption: { en: 'Four columns, still skipping notes, the biggest one: roughly 20% of the bytes, illustrative.' },
          do: [{ flow: 'eC', label: '4 columns', tone: 'read', count: 3, gap: 250 }, { metric: 'bytes', v: '~20%', tone: 'warn' }, { metric: 'time', v: 'about 2 s', tone: 'warn' },
            { rows: 'tC', set: [{ c: ['id', '1, 2, 3, 4, 5'], t: 'read' }, { c: ['customer', 'Sara, Omar, Lina, Fahad, Noura'], t: 'read' }, { c: ['city', 'Riyadh, Jeddah, Riyadh, Dammam, Riyadh'], t: 'read' }, { c: ['SAR', '74, 52, 118, 39, 66'], t: 'read' }, { c: ['notes', '"no onions", "ring bell", …'], t: 'old' }], mark: [0, 1, 2, 3] }] },
        { label: { en: 'SELECT *' }, caption: { en: 'Select star opens every file, notes included, so the column store loses its advantage.' },
          do: [{ flow: 'eC', label: 'every file', tone: 'err', count: 3, gap: 250 }, { metric: 'bytes', v: '100%', tone: 'err' }, { metric: 'time', v: 'slow', tone: 'err' },
            { rows: 'tC', set: [{ c: ['id', '1, 2, 3, 4, 5'], t: 'read' }, { c: ['customer', 'Sara, Omar, Lina, Fahad, Noura'], t: 'read' }, { c: ['city', 'Riyadh, Jeddah, Riyadh, Dammam, Riyadh'], t: 'read' }, { c: ['SAR', '74, 52, 118, 39, 66'], t: 'read' }, { c: ['notes', '"no onions", "ring bell", …'], t: 'read' }], mark: [0, 1, 2, 3, 4] }] }
      ]
    },
    sources: [
      { title: 'Melnik et al.: Dremel, interactive analysis of web-scale datasets (VLDB 2010)', url: 'https://research.google/pubs/dremel-interactive-analysis-of-web-scale-datasets-2/', kind: 'paper' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' }
    ]
  },

  'normalization': {
    knob: {
      label: { en: 'Normal form' },
      from: 3,
      start: 1,
      options: [
        { label: { en: 'Flat' }, caption: { en: 'One table: Sara\'s phone sits on 3 orders, so one change needs 3 updates.' },
          do: [{ hide: ['tItems', 'eI', 'tCust', 'tOrd', 'eC', 'tN'] }, { metric: 'copies', v: '3', tone: 'warn' }, { metric: 'upd', v: '3', tone: 'warn' }, { metric: 'cons', v: 'NO', tone: 'err' }] },
        { label: { en: '1NF' }, caption: { en: 'Items get one row each, but the phone still repeats on every order.' },
          do: [{ hide: ['tCust', 'tOrd', 'eC', 'tN'] }, { show: ['tItems', 'eI'] }, { note: 'tItems', text: '1 row per item' },
            { metric: 'copies', v: '3', tone: 'warn' }, { metric: 'upd', v: '3', tone: 'warn' }, { metric: 'cons', v: 'at risk', tone: 'warn' }] },
        { label: { en: '2NF' }, caption: { en: 'Item names and prices move to a menu table; the phone is still copied 3 times.' },
          do: [{ hide: ['tCust', 'tOrd', 'eC', 'tN'] }, { show: ['tItems', 'eI'] }, { note: 'tItems', text: 'name, price → menu table' },
            { metric: 'copies', v: '3', tone: 'warn' }, { metric: 'upd', v: '3', tone: 'warn' }, { metric: 'cons', v: 'at risk', tone: 'warn' }] },
        { label: { en: '3NF' }, caption: { en: 'Customers get their own table: the phone is stored once, so one update fixes it.' },
          do: [{ show: ['tCust', 'tOrd', 'eC', 'tN', 'tItems', 'eI'] }, { flow: 'eC', tone: 'ok', label: 'C1' },
            { metric: 'copies', v: '1', tone: 'ok' }, { metric: 'upd', v: '1', tone: 'ok' }, { metric: 'cons', v: 'YES', tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' }
    ]
  },

  'indexes': {
    knob: {
      label: { en: 'Indexes on orders' },
      from: 3,
      to: 4,
      start: 1,
      options: [
        { label: { en: '0' }, caption: { en: 'No index: every lookup reads all 50M rows, about 12 seconds.' },
          do: [{ hide: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { state: 'pg', s: '' }, { state: 'heap', s: 'err' }, { flow: 'scan', label: 'Seq Scan 50M', tone: 'err', count: 3, gap: 280 },
            { rows: 'tPlan', set: [{ c: ['Seq Scan on orders (rows=50,000,000)'], t: 'bad' }, ['  Filter: id = 88231']], mark: [0] },
            { metric: 'read', v: '50M rows', tone: 'err' }, { metric: 'lat', v: '12 s', tone: 'err' }, { metric: 'wcost', v: '1×' }] },
        { label: { en: '1' }, caption: { en: 'Only the primary key: 4 reads per lookup, and each insert writes twice.' },
          do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { state: 'pg', s: '' }, { state: 'heap', s: 'ok' },
            { flow: 'i1', dur: 600 }, { flow: 'i2', delay: 600, dur: 600 }, { flow: 'i3', delay: 1200, dur: 600 }, { flow: 'i4', delay: 1800, tone: 'ok' },
            { rows: 'tPlan', set: [{ c: ['Index Scan using orders_pkey (rows=1)'], t: 'new' }, ['  Index Cond: id = 88231']], mark: [0] },
            { metric: 'read', v: '4', tone: 'ok' }, { metric: 'lat', v: '2 ms', tone: 'ok' }, { metric: 'wcost', v: '2×' }] },
        { label: { en: '4' }, caption: { en: 'Four indexes: lookups stay at 2 ms, and each insert now does 5 writes.' },
          do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { state: 'pg', s: '' }, { state: 'heap', s: 'ok' },
            { flow: 'scan', label: 'INSERT', tone: 'write' }, { flow: 'i1', label: '+ 4 indexes', tone: 'write', delay: 300 },
            { rows: 'tPlan', set: [{ c: ['Index Scan using orders_pkey (rows=1)'], t: 'new' }, ['  Index Cond: id = 88231']], mark: [0] },
            { metric: 'read', v: '4', tone: 'ok' }, { metric: 'lat', v: '2 ms', tone: 'ok' }, { metric: 'wcost', v: '5×', tone: 'warn' }] },
        { label: { en: '8' }, caption: { en: 'Eight indexes: lookups get no faster, each checkout does 9 writes, and indexes may outgrow the table.' },
          do: [{ show: ['root', 'branch', 'leaf', 'i1', 'i2', 'i3', 'i4'] }, { state: 'pg', s: 'warn' }, { state: 'heap', s: 'ok' },
            { flow: 'scan', label: 'INSERT', tone: 'write' }, { flow: 'i1', label: '+ 8 indexes', tone: 'write', delay: 300 },
            { rows: 'tPlan', set: [{ c: ['Index Scan using orders_pkey (rows=1)'], t: 'new' }, ['  Index Cond: id = 88231']], mark: [0] },
            { metric: 'read', v: '4', tone: 'ok' }, { metric: 'lat', v: '2 ms', tone: 'ok' }, { metric: 'wcost', v: '9×', tone: 'err' }] }
      ]
    },
    sources: [
      { title: 'Markus Winand: Use The Index, Luke (web edition of SQL Performance Explained)', url: 'https://use-the-index-luke.com/', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' }
    ]
  },

  'transactions-acid': {
    knob: {
      label: { en: 'Two phones at once' },
      from: 5,
      start: 0,
      options: [
        { label: { en: 'Read committed, no lock' }, caption: { en: 'Both phones read 300 and write 100: one debit is lost and 200 SAR appear.' },
          do: [{ show: ['app2', 'q2'] }, { flow: 'q', label: 'send 200' }, { flow: 'q2', label: 'send 200' },
            { metric: 'sara', v: '100 SAR' }, { metric: 'omar', v: '700 SAR' }, { metric: 'total', v: '800 SAR ✗', tone: 'err' },
            { rows: 'tSql', set: [{ c: ['T1: SELECT balance → 300, SET balance = 100'], t: 'read' }, { c: ['T2: SELECT balance → 300, SET balance = 100'], t: 'read' }, { c: ['one debit lost: +200 SAR from nowhere'], t: 'bad' }] }] },
        { label: { en: 'SELECT … FOR UPDATE' }, caption: { en: 'The second phone waits for the row lock, then reads 100 and is refused.' },
          do: [{ show: ['app2', 'q2'] }, { flow: 'q', label: 'lock + send 200' }, { flow: 'q2', label: 'waits', delay: 600 },
            { metric: 'sara', v: '100 SAR' }, { metric: 'omar', v: '500 SAR', tone: 'ok' }, { metric: 'total', v: '600 SAR', tone: 'ok' },
            { rows: 'tSql', set: [{ c: ['T1: SELECT … FOR UPDATE → 300, SET balance = 100'], t: 'read' }, { c: ['T2: waits for the lock, then reads 100'], t: 'read' }, { c: ['T2: 100 < 200 → refused'], t: 'new' }] }] },
        { label: { en: 'Serializable' }, caption: { en: 'The second transfer fails with a serialization error; the app retries, sees 100 SAR, and refuses.' },
          do: [{ show: ['app2', 'q2'] }, { flow: 'q', label: 'send 200' }, { flow: 'q2', label: 'serialization error', tone: 'err', delay: 600 },
            { metric: 'sara', v: '100 SAR' }, { metric: 'omar', v: '500 SAR', tone: 'ok' }, { metric: 'total', v: '600 SAR', tone: 'ok' },
            { rows: 'tSql', set: [{ c: ['T1: SELECT → 300, SET balance = 100, COMMIT'], t: 'read' }, { c: ['T2: ERROR could not serialize access'], t: 'bad' }, { c: ['retry: reads 100 → refused'], t: 'new' }] }] }
      ]
    },
    sources: [
      { title: 'PostgreSQL 19 docs: Transaction Isolation', url: 'https://www.postgresql.org/docs/current/transaction-iso.html', kind: 'docs' },
      { title: 'PostgreSQL 19 docs: Explicit Locking', url: 'https://www.postgresql.org/docs/current/explicit-locking.html', kind: 'docs' },
      { title: 'PostgreSQL 19 docs: WAL Introduction', url: 'https://www.postgresql.org/docs/current/wal-intro.html', kind: 'docs' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' }
    ]
  },

  'sql-joins': {
    knob: {
      label: { en: 'The query' },
      from: 1,
      start: 0,
      options: [
        { label: { en: 'INNER' }, caption: { en: 'Only matches: 3 rows, and Lina, who never ordered, disappears.' },
          do: [{ hide: ['p', 'ep'] }, { state: 'r', s: '' }, { flow: 'er', label: '3 rows' },
            { rows: 'tOut', set: [['Sara', '101', '74'], ['Sara', '102', '52'], ['Omar', '103', '118']] },
            { metric: 'rows', v: '3' }, { metric: 'rev', v: '244 SAR', tone: 'ok' }] },
        { label: { en: 'LEFT' }, caption: { en: 'Every customer stays: Lina appears with nulls, and revenue is still 244 SAR.' },
          do: [{ hide: ['p', 'ep'] }, { state: 'r', s: '' }, { flow: 'er', label: '4 rows' },
            { rows: 'tOut', set: [['Sara', '101', '74'], ['Sara', '102', '52'], ['Omar', '103', '118'], { c: ['Lina', 'null', 'null'], t: 'hot' }], mark: [3] },
            { metric: 'rows', v: '4' }, { metric: 'rev', v: '244 SAR', tone: 'ok' }] },
        { label: { en: '+ payments' }, caption: { en: 'Order 101 has 2 payment rows, so it doubles and revenue reads 318 SAR.' },
          do: [{ show: ['p', 'ep'] }, { label: 'p', text: 'payments', sub: '2 rows for order 101' }, { state: 'r', s: 'err' }, { flow: 'ep', label: '2 rows', tone: 'err', count: 2 },
            { rows: 'tOut', set: [{ c: ['Sara', '101 (card)', '74'], t: 'bad' }, { c: ['Sara', '101 (wallet)', '74'], t: 'bad' }, ['Sara', '102', '52'], ['Omar', '103', '118']], mark: [0, 1] },
            { metric: 'rows', v: '4' }, { metric: 'rev', v: '318 SAR ✗', tone: 'err' }] },
        { label: { en: '+ payments grouped' }, caption: { en: 'Payments grouped to 1 row per order first: 3 rows, revenue back to 244 SAR.' },
          do: [{ show: ['p', 'ep'] }, { label: 'p', text: 'payments (agg)', sub: '1 row per order' }, { state: 'r', s: 'ok' }, { flow: 'ep', label: 'GROUP BY order', tone: 'ok' },
            { rows: 'tOut', set: [{ c: ['Sara', '101 (card+wallet)', '74'], t: 'new' }, ['Sara', '102', '52'], ['Omar', '103', '118']], mark: [0] },
            { metric: 'rows', v: '3' }, { metric: 'rev', v: '244 SAR', tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Markus Winand: Use The Index, Luke (web edition of SQL Performance Explained)', url: 'https://use-the-index-luke.com/', kind: 'book' }
    ]
  },

  'window-functions': {
    knob: {
      label: { en: 'Window function' },
      from: 3,
      start: 0,
      options: [
        { label: { en: 'ROW_NUMBER' }, caption: { en: 'Number each order\'s events newest first and keep 1: one row per order.' },
          do: [{ flow: 'e2', label: 'WHERE rn = 1', count: 2 }, { metric: 'fn', v: 'ROW_NUMBER()' }, { metric: 'rows', v: '2' },
            { rows: 'tR', set: [{ c: ['101', 'delivered', '19:40'], t: 'new' }, { c: ['102', 'cancelled', '19:09'], t: 'new' }], mark: [0, 1] }] },
        { label: { en: 'LAG' }, caption: { en: 'Keeps all 5 events and adds the time since the previous one: 19 minutes, twice.' },
          do: [{ flow: 'e2', count: 2 }, { metric: 'fn', v: 'LAG(at)' }, { metric: 'rows', v: '5' },
            { rows: 'tR', set: [['101', 'placed', '—'], { c: ['101', 'picked_up', '+19 min'], t: 'hot' }, { c: ['101', 'delivered', '+19 min'], t: 'hot' }, ['102', 'placed', '—'], ['102', 'cancelled', '+4 min']], mark: [1, 2] }] },
        { label: { en: 'RANK' }, caption: { en: 'Ranks restaurants within each city; ties share a rank, so a top 3 can return more rows.' },
          do: [{ flow: 'e2', count: 2 }, { metric: 'fn', v: 'RANK()' }, { metric: 'rows', v: '5' },
            { rows: 'tR', set: [['Riyadh', 'Shawarma House', '#1'], ['Riyadh', 'Burger Lab', '#2'], ['Riyadh', 'Kabsa Corner', '#3'], ['Jeddah', 'Mandi Place', '#1'], ['Jeddah', 'Falafel Co', '#2']] }] }
      ]
    },
    sources: [
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'DataLemur: SQL interview practice (Nick Singh)', url: 'https://datalemur.com/', kind: 'docs' }
    ]
  },

  'lake-warehouse': {
    knob: {
      label: { en: 'Where the raw GPS logs land' },
      from: 3,
      start: 1,
      options: [
        { label: { en: 'Warehouse' }, caption: { en: 'Reliable and fast for SQL, but terabytes of raw logs are slow to load and costly to keep.' },
          do: [{ state: 's3', s: '' }, { note: 'wh', text: 'TBs of raw JSON: slow loads, high bill' },
            { metric: 'cost', v: '$$$', tone: 'warn' }, { metric: 'types', v: 'tables' }, { metric: 'trust', v: 'high', tone: 'ok' }] },
        { label: { en: 'Plain lake' }, caption: { en: 'Cheapest and holds anything, but half-written files and no schema checks erode trust.' },
          do: [{ show: ['zL', 's3', 'e2', 'e3'] }, { state: 's3', s: 'err' }, { flow: 'e3', count: 2 },
            { metric: 'cost', v: '$', tone: 'ok' }, { metric: 'types', v: 'anything', tone: 'ok' }, { metric: 'trust', v: 'low', tone: 'err' }] },
        { label: { en: 'Lakehouse' }, caption: { en: 'Same cheap files plus Iceberg or Delta: atomic commits, updates, deletes and old versions.' },
          do: [{ show: ['zL', 's3', 'e2', 'e3', 'meta', 'e4'] }, { state: 's3', s: '' }, { state: 'meta', s: 'ok' }, { flow: 'e4', label: 'atomic commit', count: 2 },
            { metric: 'cost', v: '$', tone: 'ok' }, { metric: 'types', v: 'anything', tone: 'ok' }, { metric: 'trust', v: 'high', tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Armbrust, Ghodsi, Xin, Zaharia: Lakehouse (CIDR 2021)', url: 'https://vldb.org/cidrdb/2021/lakehouse-a-new-generation-of-open-platforms-that-unify-data-warehousing-and-advanced-analytics.html', kind: 'paper' },
      { title: 'Apache Iceberg table spec (docs 1.12.0)', url: 'https://iceberg.apache.org/spec/', kind: 'spec' },
      { title: 'Delta Lake docs', url: 'https://docs.delta.io/', kind: 'docs' }
    ]
  },

  'distributed-processing': {
    knob: {
      label: { en: 'Executors' },
      from: 5,
      start: 2,
      options: [
        { label: { en: '1' }, caption: { en: 'One machine reads and sums the whole terabyte alone: about 5 hours.' },
          do: [{ note: 'x1', text: 'all 8,000 tasks here' }, { metric: 'time', v: '~5 h', tone: 'err' }] },
        { label: { en: '10' }, caption: { en: 'Ten executors share 8,000 tasks: roughly 30 minutes, illustrative.' },
          do: [{ flow: 'o1' }, { flow: 'o2', delay: 200 }, { flow: 'o3', delay: 400 }, { metric: 'time', v: '~30 min', tone: 'warn' }] },
        { label: { en: '50' }, caption: { en: 'Fifty executors, as in the lesson: about 6 minutes.' },
          do: [{ flow: 'o1' }, { flow: 'o2', delay: 200 }, { flow: 'o3', delay: 400 }, { metric: 'time', v: '6 min', tone: 'ok' }] },
        { label: { en: '200' }, caption: { en: 'About 2 minutes at best: shuffle and task startup stop the speedup from scaling evenly.' },
          do: [{ flow: 'o1' }, { flow: 'o2', delay: 200 }, { flow: 'o3', delay: 400 }, { metric: 'time', v: '~2 min', tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Apache Spark docs 4.3.0', url: 'https://spark.apache.org/docs/latest/', kind: 'docs' },
      { title: 'Zaharia et al.: Resilient Distributed Datasets (NSDI 2012)', url: 'https://www.usenix.org/conference/nsdi12/technical-sessions/presentation/zaharia', kind: 'paper' },
      { title: 'Dean and Ghemawat: MapReduce, simplified data processing on large clusters (OSDI 2004)', url: 'https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/', kind: 'paper' }
    ]
  }
});
