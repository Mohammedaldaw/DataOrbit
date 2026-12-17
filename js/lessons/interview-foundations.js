/* Interview tab: Foundations. See DE_INTERVIEW in narrate.js for the shape.
   Sources: docs/lesson-audit.md (Phase 1). Text in `backticks` renders as code.
   Trick questions are FSRS cards keyed by position: append new ones, never reorder or delete. */
DE_INTERVIEW({
  'de-lifecycle': {
    compare: [
      { title: 'The six undercurrents, and the interview question each one answers',
        cols: ['Undercurrent', 'Interview question', 'What a good answer names'],
        rows: [
          ['Security', 'How do you handle PII?', 'Least privilege, masking, encryption, audit logs'],
          ['Data management', 'How do people find and trust a dataset?', 'Catalog, lineage, ownership, quality checks'],
          ['DataOps', 'How do you know a pipeline broke?', 'Tests, monitors, alerts, runbooks'],
          ['Data architecture', 'Why this design, and what changes at 10 times the volume?', 'Trade-offs, reversible decisions, cost'],
          ['Orchestration', 'How do jobs run in order and recover from failure?', 'DAGs, retries, idempotent reruns'],
          ['Software engineering', 'How do you test and deploy pipeline code?', 'Version control, CI, code review, infrastructure as code']
        ] },
      { title: 'Managed connector vs custom puller',
        cols: ['Option', 'What it is', 'Use when', 'Real systems'],
        rows: [
          ['Managed connector', 'A vendor maintains the extraction code and its schema handling', 'A standard source with a good connector, and you would rather pay than maintain code', 'Fivetran, Airbyte, cloud-native connectors'],
          ['Custom puller', 'Your own code calls the API or database on a schedule', 'No connector, no incremental loads, missing fields, or the connector costs more than owning the code', 'Python plus an orchestrator such as Airflow or Dagster']
        ] }
    ],
    tricks: [
      { q: 'Is orchestration a stage of the data engineering lifecycle?', a: 'No. It is an undercurrent that runs under every stage, like security and DataOps.' },
      { q: 'Which do you design first, ingestion or serving?', a: 'Serving. Start from the consumer\'s question and freshness need, then work backwards to storage and ingestion.' },
      { q: 'A SaaS tool already has a managed connector. When would you still build a custom puller?', a: 'When the connector can\'t load incrementally, misses fields you need, or costs more at your volume than owning the code.' }
    ]
  },

  'oltp-olap': {
    compare: [
      { title: 'Where analytics can run',
        cols: ['Option', 'How it works', 'Use when', 'Real systems'],
        rows: [
          ['OLTP database', 'Many small reads and writes by key on a normalized row store', 'The product itself: orders, payments, logins', 'PostgreSQL, MySQL, SQL Server, Oracle'],
          ['Read replica', 'A copy of the OLTP database kept up to date by replication', 'Light reporting that must not touch the primary', 'PostgreSQL streaming replicas, Aurora replicas'],
          ['Data warehouse', 'Few large scans on compressed, columnar, denormalized tables', 'Dashboards and analysis across many sources and years of history', 'Snowflake, BigQuery, Redshift'],
          ['HTAP', 'One engine keeps a row store and a column store of the same data', 'Analytics on live operational data from one system', 'SQL Server columnstore indexes, TiDB with TiFlash, SingleStore'],
          ['Real-time OLAP', 'Columnar engine built for sub-second queries at high concurrency', 'User-facing analytics inside a product', 'ClickHouse, Apache Pinot, Apache Druid']
        ] }
    ],
    tricks: [
      { q: 'Why not run analytics straight on the production database?', a: 'Big scans compete with the app for locks, IO and CPU, and a row store reads every column. Use a replica, CDC into a warehouse, or an HTAP engine.' },
      { q: 'Does HTAP replace a data warehouse?', a: 'Usually not. A warehouse still integrates many sources and keeps years of history.' },
      { q: 'Is a read replica enough for analytics?', a: 'For light reporting. Heavy scans still make it lag, and the schema is still normalized for the app.' },
      { q: 'Why not a plain Postgres table for billions of GPS pings?', a: 'At that scale you need time-based chunks, cheap retention drops and time-series compression.' }
    ]
  },

  'row-vs-column': {
    compare: [
      { title: 'Row vs column storage',
        cols: ['Layout', 'Cheap', 'Expensive', 'Real systems'],
        rows: [
          ['Row store', 'Reading or writing one whole record by key', 'Scanning one column across millions of rows', 'PostgreSQL, MySQL, Avro files'],
          ['Column store', 'Scanning a few columns over many rows; compression', 'Updating single rows; reading every column of one row', 'Parquet, ORC, Snowflake, BigQuery, ClickHouse']
        ] },
      { title: 'Projection pushdown vs predicate pushdown',
        cols: ['Technique', 'What it skips', 'Needs'],
        rows: [
          ['Projection pushdown', 'Columns the query never uses', 'A columnar format'],
          ['Predicate pushdown', 'Row groups (and pages) whose min/max statistics can\'t match the filter', 'Statistics in the file, and data sorted or clustered on the filter column']
        ] }
    ],
    tricks: [
      { q: 'Can you append rows to an existing Parquet file?', a: 'No. The footer with the metadata is written last, so a file is immutable once closed. That is why table formats like Iceberg and Delta add new files and track them.' },
      { q: 'Does predicate pushdown help on an unsorted, high-cardinality column?', a: 'Barely. Every row group\'s min/max range overlaps the filter. Sort or cluster on the column first.' },
      { q: 'Is a gzipped CSV splittable across workers?', a: 'No, one worker must read it from the start. Gzip inside Parquet is fine because each page is compressed on its own.' },
      { q: 'Which schema change is backward compatible in Avro?', a: 'Adding a field with a default value. Readers on the new schema fill the default for old records.' }
    ]
  },

  'normalization': {
    compare: [
      { title: 'The normal forms, each with the violation it removes',
        cols: ['Form', 'Rule', 'Violation example'],
        rows: [
          ['1NF', 'Atomic values, no repeating groups', 'Two phone numbers in one `phones` cell'],
          ['2NF', 'No column depends on only part of a composite key', '`order_items(order_id, product_id, product_name)`: the name depends on `product_id` alone'],
          ['3NF', 'No column depends on another non-key column', '`orders(order_id, customer_id, customer_city)`: the city depends on the customer'],
          ['BCNF', 'Every determinant is a candidate key', '`(student, course, instructor)` where each instructor teaches one course']
        ] },
      { title: 'Normalize vs denormalize',
        cols: ['Choice', 'Wins', 'Costs', 'Use for'],
        rows: [
          ['Normalized', 'Each fact stored once, so updates can\'t contradict', 'More joins on read', 'OLTP sources, the system of record'],
          ['Denormalized', 'Fewer joins, faster and simpler reads', 'Repeated values; updates must touch many rows', 'Warehouse dimensions, read-heavy marts, NoSQL one-table-per-query designs']
        ] }
    ],
    tricks: [
      { q: 'Can a table be in 3NF but not in BCNF?', a: 'Yes, with overlapping candidate keys. In (student, course, instructor), instructor determines course, but instructor is not a key.' },
      { q: 'Is a star schema normalized?', a: 'No. Its dimensions are denormalized on purpose, to cut joins for analysts.' },
      { q: 'Is saving disk space the main reason to normalize?', a: 'No. The real reason is that each fact lives in one place, so an update can\'t leave contradicting copies.' }
    ]
  },

  'indexes': {
    compare: [
      { title: 'How each engine stores the table, and what a secondary index points to',
        cols: ['Engine', 'Table storage', 'Secondary index points to', 'Consequence'],
        rows: [
          ['SQL Server', 'The clustered index is the table, sorted by its key; without one the table is a heap', 'The clustered key, or a row id (RID) on a heap', 'A wide clustered key makes every other index bigger'],
          ['MySQL InnoDB', 'Always clustered by the primary key', 'The primary key value', 'A secondary lookup walks two B-trees; random primary keys cause page splits'],
          ['PostgreSQL', 'A heap; every index is separate', 'A tuple id (block and offset)', 'An update that changes an indexed column writes new entries in every index'],
          ['Oracle', 'A heap by default; index-organized tables are optional', 'A ROWID', 'Behaves like PostgreSQL unless you choose an index-organized table']
        ] },
      { title: 'Index types',
        cols: ['Type', 'Good for', 'Not for', 'Where'],
        rows: [
          ['B-tree', 'Equality, ranges, sorting, prefix matches', 'Leading-wildcard searches', 'Default almost everywhere'],
          ['Hash', 'Equality only', 'Ranges and sorting', 'PostgreSQL hash indexes, MySQL MEMORY tables'],
          ['Bitmap', 'Low-cardinality filters combined with AND and OR', 'Tables with many concurrent writes', 'Oracle (stored); PostgreSQL builds bitmaps only at query time'],
          ['GIN', 'jsonb, arrays, full-text search', 'Index-only scans', 'PostgreSQL'],
          ['BRIN', 'Huge append-only tables whose rows arrive in order, such as by time', 'Randomly ordered columns', 'PostgreSQL']
        ] }
    ],
    tricks: [
      { q: 'Why can a table have only one clustered index?', a: 'The rows can be physically sorted in only one order.' },
      { q: 'Index on (a, b). The query filters on b only. Is the index used?', a: 'Usually not. A skip scan can use it only when a has few distinct values.' },
      { q: 'Postgres shows an index-only scan, but EXPLAIN reports heap fetches. Why?', a: 'Those pages are not marked all-visible yet. VACUUM updates the visibility map.' },
      { q: 'Why did the planner ignore my index?', a: 'Low selectivity, stale statistics, a function or cast on the column, or a table small enough that a scan is cheaper.' },
      { q: '`WHERE YEAR(order_date) = 2026` with an index on order_date: can it seek?', a: 'No. Rewrite it as a date range, or add an expression index on the same expression.' },
      { q: 'Why are random UUIDv4 primary keys a problem in InnoDB?', a: 'Inserts land all over the clustered B-tree, causing page splits, and every secondary index stores the 16-byte key. Prefer sequential ids or UUIDv7.' }
    ]
  },

  'transactions-acid': {
    compare: [
      { title: 'Protecting read-then-update logic',
        cols: ['Approach', 'How', 'Use when', 'Example'],
        rows: [
          ['Pessimistic lock', '`SELECT ... FOR UPDATE` locks the row until commit', 'High contention, short transactions', 'Bank transfers; job queues with `FOR UPDATE SKIP LOCKED`'],
          ['Optimistic lock', 'Read a version, then `UPDATE ... WHERE version = n`; retry if no row changed', 'Low contention or long user think time', 'Version columns, HTTP ETags, lakehouse table commits'],
          ['Conditional update', 'Check and change in one statement: `SET balance = balance - 200 WHERE id = 1 AND balance >= 200`', 'One row, one rule', 'Any SQL database']
        ] },
      { title: 'Terms that sound alike',
        cols: ['Pair', 'First', 'Second'],
        rows: [
          ['ACID C vs CAP C', 'ACID consistency: the data obeys its rules (constraints, invariants)', 'CAP consistency: every read sees the latest write (linearizability)'],
          ['2PL vs 2PC', 'Two-phase locking: a concurrency-control protocol inside one database', 'Two-phase commit: a protocol to commit one transaction across several systems']
        ] }
    ],
    tricks: [
      { q: 'Is the C in ACID the same as the C in CAP?', a: 'No. ACID C means the data obeys its rules; CAP C means every read sees the latest write.' },
      { q: '2PL vs 2PC?', a: 'Two-phase locking controls concurrency inside one database; two-phase commit commits one transaction across several systems.' },
      { q: 'Two requests both read a balance of 300 and both withdraw 200. Does wrapping each in a transaction stop it?', a: 'Not under READ COMMITTED. Use `SELECT ... FOR UPDATE`, a conditional update, or a stricter isolation level.' },
      { q: 'Why reload a day of data with DELETE plus INSERT inside one transaction?', a: 'Readers see either the old day or the new day, never a half-loaded one.' }
    ]
  },

  'sql-joins': {
    compare: [
      { title: 'Join types',
        cols: ['Join', 'Keeps', 'Use for'],
        rows: [
          ['INNER', 'Only rows that match on both sides', 'Facts that must have a match'],
          ['LEFT', 'Every left row; NULLs where nothing matches', '"All customers, with orders if any"'],
          ['FULL OUTER', 'Every row from both sides', 'Reconciling two sources'],
          ['Semi (`EXISTS`)', 'Each left row once, if any match exists', '"Customers who ordered", with no fan-out'],
          ['Anti (`NOT EXISTS`)', 'Left rows with no match', '"Customers who never ordered"'],
          ['As-of / range', 'The row valid at a point in time', 'SCD2 `BETWEEN valid_from AND valid_to`; `ASOF JOIN` in DuckDB and Snowflake']
        ] },
      { title: 'The two classic traps',
        cols: ['Trap', 'What happens', 'Fix'],
        rows: [
          ['Right-table filter in WHERE on a LEFT JOIN', 'Unmatched rows have NULL there, the filter drops them, so it becomes an inner join', 'Move the condition into ON'],
          ['`NOT IN (subquery)` when the subquery returns a NULL', 'Every comparison is unknown, so zero rows come back', 'Use `NOT EXISTS`']
        ] }
    ],
    tricks: [
      { q: '`NOT IN (subquery)`, and the subquery returns one NULL. What comes back?', a: 'Zero rows. Use NOT EXISTS instead.' },
      { q: '`LEFT JOIN payments p ... WHERE p.method = \'card\'`. Where did the unpaid orders go?', a: 'The WHERE removed them, so it acts as an inner join. Move the condition into ON.' },
      { q: 'Revenue went up after you added a join. How do you find the cause?', a: 'Compare row counts before and after. A table with many rows per key fanned out the other side.' }
    ]
  },

  'window-functions': {
    compare: [
      { title: 'GROUP BY vs window function',
        cols: ['Tool', 'Rows out', 'Use for'],
        rows: [
          ['GROUP BY', 'One row per group', 'Totals per customer, per day'],
          ['Window function', 'Every input row, plus a value computed over its partition', 'Dedup, latest state, running totals, previous value, top-N per group']
        ] },
      { title: 'Ranking with ties (scores 100, 100, 90)',
        cols: ['Function', 'Result', 'Use when'],
        rows: [
          ['ROW_NUMBER', '1, 2, 3', 'You need exactly one row per group; add a tie-breaker'],
          ['RANK', '1, 1, 3', 'Ties share a place and the next place is skipped, like a race'],
          ['DENSE_RANK', '1, 1, 2', 'Ties share a place with no gaps, like "top 3 price levels"']
        ] },
      { title: 'WHERE vs HAVING vs QUALIFY',
        cols: ['Clause', 'Filters', 'Runs'],
        rows: [
          ['WHERE', 'Input rows', 'Before GROUP BY'],
          ['HAVING', 'Groups', 'After GROUP BY'],
          ['QUALIFY', 'Window function results', 'After window functions (Snowflake, BigQuery, Databricks, DuckDB)']
        ] }
    ],
    tricks: [
      { q: 'Scores 100, 100, 90. What do ROW_NUMBER, RANK and DENSE_RANK return?', a: '1, 2, 3; then 1, 1, 3; then 1, 1, 2.' },
      { q: '`LAST_VALUE(x) OVER (ORDER BY day)` returns the current row\'s value. Why?', a: 'With ORDER BY and no frame clause, the frame ends at the current row. Use ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.' },
      { q: 'Why can\'t you write `WHERE rn = 1` next to the ROW_NUMBER that defines rn?', a: 'Window functions are computed after WHERE. Filter in an outer query or with QUALIFY.' },
      { q: 'A running total jumps by two days at once where dates tie. Why?', a: 'The default frame is RANGE, which includes every row with the same ORDER BY value. Use ROWS, or add a tie-breaker.' }
    ]
  },

  'lake-warehouse': {
    compare: [
      { title: 'Warehouse vs lake vs lakehouse',
        cols: ['Option', 'Strength', 'Weakness', 'Real systems'],
        rows: [
          ['Warehouse', 'Managed, fast, reliable SQL on structured data', 'Higher cost; mostly tabular; one engine', 'Snowflake, BigQuery, Redshift'],
          ['Data lake', 'Stores anything cheaply as files in object storage', 'No transactions, schema enforcement or catalog by default', 'S3, ADLS, GCS with raw files'],
          ['Lakehouse', 'Open table format adds ACID, updates and time travel to lake files; many engines', 'You run table maintenance (compaction, snapshot expiry)', 'Iceberg or Delta on object storage, read by Spark, Trino, Snowflake, Databricks']
        ] },
      { title: 'Data mesh vs data fabric',
        cols: ['Idea', 'What it is', 'Core parts'],
        rows: [
          ['Data mesh', 'An organizational model: domains own their data', 'Domain ownership, data as a product, self-serve platform, federated computational governance'],
          ['Data fabric', 'An integration approach driven by metadata', 'Catalog, lineage and automation that connect sources; no vendor-neutral definition']
        ] }
    ],
    tricks: [
      { q: 'Is the medallion architecture a data modeling method?', a: 'No. It layers data by trust; you still model the gold layer, for example as star schemas.' },
      { q: 'Data mesh vs data fabric?', a: 'Mesh is how teams own and publish data; fabric is integration technology driven by metadata.' },
      { q: 'What turns a data lake into a swamp?', a: 'No transactions, no schema enforcement, and no catalog or ownership.' },
      { q: 'A 50-person startup asks for a data mesh. Your advice?', a: 'Probably not yet. Mesh solves a central team becoming a bottleneck across many domains; a small team needs one well-run platform.' }
    ]
  },

  'distributed-processing': {
    compare: [
      { title: 'Spark join strategies',
        cols: ['Strategy', 'How', 'Use when'],
        rows: [
          ['Broadcast hash join', 'The small table is copied to every executor; the big one never shuffles', 'One side is small (default threshold 10 MB, `spark.sql.autoBroadcastJoinThreshold`)'],
          ['Shuffle hash join', 'Both sides shuffle by key; a hash table is built per partition', 'One side is much smaller but too big to broadcast'],
          ['Sort-merge join', 'Both sides shuffle and sort by key, then merge', 'Two large tables (the default for big equi-joins)']
        ] },
      { title: 'Easily mixed-up Spark operations',
        cols: ['Operation', 'What it does', 'Cost'],
        rows: [
          ['`repartition(n)`', 'Redistributes rows into n partitions, up or down', 'Full shuffle'],
          ['`coalesce(n)`', 'Merges partitions to reduce the count', 'No full shuffle, but only reduces'],
          ['`partitionBy` on write', 'Writes one folder per value of the column', 'Many small files if the column has many values'],
          ['`cache()`', 'Keeps a result in memory or disk; lineage is kept', 'Executor memory'],
          ['`checkpoint()`', 'Writes the result to reliable storage and cuts the lineage', 'A write to storage']
        ] }
    ],
    tricks: [
      { q: 'What is the modern answer to data skew in Spark?', a: 'Confirm AQE is on, read task times in the Spark UI, broadcast if one side is small, and salt keys only for aggregation skew.' },
      { q: 'repartition vs coalesce?', a: 'repartition shuffles to any partition count; coalesce merges partitions without a full shuffle, so it can only reduce the count.' },
      { q: 'Why does `collect()` crash the job?', a: 'It pulls every row into the driver\'s memory.' },
      { q: 'What is the default value of `spark.sql.shuffle.partitions`?', a: '200. Too many for small data and too few for very large data; AQE coalesces small post-shuffle partitions.' }
    ]
  }
});
