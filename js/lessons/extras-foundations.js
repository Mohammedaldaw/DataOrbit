/* Module 01 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'de-lifecycle': {
    knob: {
      label: { en: 'How fresh the dashboard must be' },
      from: 2,
      start: 1,
      options: [
        { label: { en: 'Daily' }, caption: { en: 'One nightly batch: the cheapest option, but the dashboard can be a full day behind.' } },
        { label: { en: 'Hourly' }, caption: { en: 'Hourly pulls are enough for planning tomorrow\'s drivers; numbers are at most an hour old.' } },
        { label: { en: 'Seconds' }, caption: { en: 'CDC and streaming give seconds of freshness, but we now run Kafka around the clock.' } }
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
        { label: { en: 'Production Postgres' }, caption: { en: 'A full scan of 50M rows competes with live checkouts: 95 s, and checkout slows.' } },
        { label: { en: 'Read replica' }, caption: { en: 'A replica protects checkout, but it is still a row store, and long scans lag replication.' } },
        { label: { en: 'Warehouse' }, caption: { en: 'Columns on many machines: it reads 2 columns and answers in about 1 second.' } }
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
        { label: { en: 'city, amount' }, caption: { en: 'Two small columns: the column store reads about 6% of the bytes.' } },
        { label: { en: 'All but notes' }, caption: { en: 'Four columns, still skipping notes, the biggest one: roughly 20% of the bytes, illustrative.' } },
        { label: { en: 'SELECT *' }, caption: { en: 'Select star opens every file, notes included, so the column store loses its advantage.' } }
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
        { label: { en: 'Flat' }, caption: { en: 'One table: Sara\'s phone sits on 3 orders, so one change needs 3 updates.' } },
        { label: { en: '1NF' }, caption: { en: 'Items get one row each, but the phone still repeats on every order.' } },
        { label: { en: '2NF' }, caption: { en: 'Item names and prices move to a menu table; the phone is still copied 3 times.' } },
        { label: { en: '3NF' }, caption: { en: 'Customers get their own table: the phone is stored once, so one update fixes it.' } }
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
        { label: { en: '0' }, caption: { en: 'No index: every lookup reads all 50M rows, about 12 seconds.' } },
        { label: { en: '1' }, caption: { en: 'Only the primary key: 4 reads per lookup, and each insert writes twice.' } },
        { label: { en: '4' }, caption: { en: 'Four indexes: lookups stay at 2 ms, and each insert now does 5 writes.' } },
        { label: { en: '8' }, caption: { en: 'Eight indexes: lookups get no faster, each checkout does 9 writes, and indexes may outgrow the table.' } }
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
        { label: { en: 'Read committed, no lock' }, caption: { en: 'Both phones read 300 and write 100: one debit is lost and 200 SAR appear.' } },
        { label: { en: 'SELECT … FOR UPDATE' }, caption: { en: 'The second phone waits for the row lock, then reads 100 and is refused.' } },
        { label: { en: 'Serializable' }, caption: { en: 'The second transfer fails with a serialization error; the app retries, sees 100 SAR, and refuses.' } }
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
        { label: { en: 'INNER' }, caption: { en: 'Only matches: 3 rows, and Lina, who never ordered, disappears.' } },
        { label: { en: 'LEFT' }, caption: { en: 'Every customer stays: Lina appears with nulls, and revenue is still 244 SAR.' } },
        { label: { en: '+ payments' }, caption: { en: 'Order 101 has 2 payment rows, so it doubles and revenue reads 318 SAR.' } },
        { label: { en: '+ payments grouped' }, caption: { en: 'Payments grouped to 1 row per order first: 3 rows, revenue back to 244 SAR.' } }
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
        { label: { en: 'ROW_NUMBER' }, caption: { en: 'Number each order\'s events newest first and keep 1: one row per order.' } },
        { label: { en: 'LAG' }, caption: { en: 'Keeps all 5 events and adds the time since the previous one: 19 minutes, twice.' } },
        { label: { en: 'RANK' }, caption: { en: 'Ranks restaurants within each city; ties share a rank, so a top 3 can return more rows.' } }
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
        { label: { en: 'Warehouse' }, caption: { en: 'Reliable and fast for SQL, but terabytes of raw logs are slow to load and costly to keep.' } },
        { label: { en: 'Plain lake' }, caption: { en: 'Cheapest and holds anything, but half-written files and no schema checks erode trust.' } },
        { label: { en: 'Lakehouse' }, caption: { en: 'Same cheap files plus Iceberg or Delta: atomic commits, updates, deletes and old versions.' } }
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
        { label: { en: '1' }, caption: { en: 'One machine reads and sums the whole terabyte alone: about 5 hours.' } },
        { label: { en: '10' }, caption: { en: 'Ten executors share 8,000 tasks: roughly 30 minutes, illustrative.' } },
        { label: { en: '50' }, caption: { en: 'Fifty executors, as in the lesson: about 6 minutes.' } },
        { label: { en: '200' }, caption: { en: 'About 2 minutes at best: shuffle and task startup stop the speedup from scaling evenly.' } }
      ]
    },
    sources: [
      { title: 'Apache Spark docs 4.3.0', url: 'https://spark.apache.org/docs/latest/', kind: 'docs' },
      { title: 'Zaharia et al.: Resilient Distributed Datasets (NSDI 2012)', url: 'https://www.usenix.org/conference/nsdi12/technical-sessions/presentation/zaharia', kind: 'paper' },
      { title: 'Dean and Ghemawat: MapReduce, simplified data processing on large clusters (OSDI 2004)', url: 'https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/', kind: 'paper' }
    ]
  }
});
