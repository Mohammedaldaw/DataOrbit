# Build interview-ready lessons from six spine sources

A small set of sources covers almost the whole curriculum, and the most valuable change for DE Academy is to add the comparison grids and trick questions interviewers actually ask, not new topics. For databases, **DDIA 2nd edition, CMU 15-445 (Fall 2026) and Use The Index, Luke** together cover concepts, internals and practical SQL performance ([CMU 15-445](https://15445.courses.cs.cmu.edu/fall2026/schedule.html); [Use The Index, Luke](https://use-the-index-luke.com/)). For modeling, the free **Kimball Group techniques page (81 named techniques)** is the best checklist ([Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)). For distributed systems and streaming, the best sources are **MIT 6.5840, the Kafka/Confluent material and Akidau's Streaming 101/102**. For AI, the best are **Google's ML Crash Course, Chip Huyen's two books, Karpathy, Anthropic's agent and retrieval essays, and the Husain/Shankar evals FAQ**. Several facts that interview-prep content commonly gets wrong changed in 2025–2026:
- DDIA 2e renumbered its chapters.
- Airflow 3 removed `execution_date`, SubDAGs and SLAs.
- Kafka 4 is KRaft-only.
- Iceberg v3 adds deletion vectors and row lineage.
- MCP's 2026-07-28 spec made the core stateless.

Lessons that quote the old facts will make learners sound dated. Against the 36 existing lessons, the biggest gaps are:
- clustered vs non-clustered indexes, isolation levels/MVCC, physical join algorithms and EXPLAIN in foundations;
- Airflow 3 and dbt incremental strategies in pipelines;
- Kafka durability settings and watermark failure modes in streaming;
- an AI track that has RAG and MCP lessons but no foundations (ML basics, transformers, LLM training and inference, evals).

Twelve new lessons are recommended below. The gap map was inferred from lesson titles and a keyword scan of `js/lessons/*.js`, not from a full reading of every lesson.

## Six spine sources cover roughly 80 percent of the syllabus

The cross-cutting sources come first, because each per-topic list below assumes them. **Designing Data-Intensive Applications, 2nd edition** (Kleppmann and Riccomini) came out in early 2026 (O'Reilly says February, the author says March) and runs 670 pages ([Kleppmann blog](https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html)). Its chapters are renumbered relative to the 2017 first edition. Confirmed 2e chapters are Ch3 data models, **Ch4 Storage and Retrieval**, Ch5 Encoding and Evolution, **Ch6 Replication**, **Ch7 Sharding** (renamed from "Partitioning"), **Ch8 Transactions**, Ch10 Consistency and Consensus, **Ch11 Batch**, **Ch12 Stream Processing**, Ch13 a philosophy of streaming systems, and Ch14 doing the right thing ([O'Reilly ch04](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch04.html); [ch07](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch07.html); [ch08](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch08.html); [ch12](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch12.html)). The researchers' notes disagree on one point. One says 2e Ch8 is Transactions and another says Ch8 covers "problems in distributed systems", and the full table of contents could not be fetched (O'Reilly returned 403). Lessons should therefore cite DDIA by **topic name plus both editions' numbers**, for example "Transactions (1e Ch7 / 2e Ch8)".

| Spine source | URL | Covers | Cost |
|---|---|---|---|
| DDIA 2nd ed. | https://www.oreilly.com/library/view/designing-data-intensive/9781098119058/ | Storage, encoding, replication, sharding, transactions, consensus, batch, streams | Paid |
| CMU 15-445/645 Fall 2026 (Pavlo) | https://15445.courses.cs.cmu.edu/fall2026/schedule.html | Storage models, hash tables, B+trees, join algorithms, query planning, 2PL, MVCC, recovery | Free (videos on Panopto, not YouTube) |
| Use The Index, Luke (Winand) | https://use-the-index-luke.com/ | Index anatomy, WHERE clause, clustering, joins, top-N/pagination, EXPLAIN in 4 engines | Free (book *SQL Performance Explained* paid) |
| Kimball Group techniques page | https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/ | 81 dimensional modeling techniques in 9 groups | Free |
| *Fundamentals of Data Engineering* (Reis & Housley) | https://oreilly.com/library/view/~/9781098108298 | Lifecycle, undercurrents, architecture, ingestion, serving | Paid |
| MIT 6.5840 Spring 2026 | https://pdos.csail.mit.edu/6.824/schedule.html | MapReduce, Raft, linearizability, ZooKeeper, Spanner, 2PC | Free |
| Google ML Crash Course | https://developers.google.com/machine-learning/crash-course | ML basics through embeddings, LLMs, production ML | Free |
| Chip Huyen, *AI Engineering* | https://www.oreilly.com/library/view/ai-engineering/9781098166298/ | Foundation-model apps: eval, RAG, agents, fine-tuning, inference | Paid |
| DataExpert.io free bootcamp + Data Engineer Handbook | https://github.com/DataExpert-io/data-engineer-handbook | Big-tech practitioner modeling, Spark, Flink | Free (paid tiers) |
| Data Engineering Zoomcamp (2027 cohort starts 18 Jan 2027) | https://github.com/DataTalksClub/data-engineering-zoomcamp | Hands-on orchestration, Iceberg, dbt, backfills | Free |

Two housekeeping notes affect links. The Mode SQL tutorial now 301-redirects to ThoughtSpot ([thoughtspot.com/sql-tutorial](https://www.thoughtspot.com/sql-tutorial)). Dagster docs moved from docs.dagster.io to dagster.io/docs. Two SQL practice sites, **DataLemur and StrataScratch**, plus **LeetCode SQL 50**, are widely recommended drill sites, but the researchers did not re-verify their URLs, question counts or pricing for December 2026.

## Database and SQL foundations: where interviewers dig deepest

### OLTP vs OLAP, HTAP and time-series

The interview contrast is about workload: OLTP serves many short transactions with point lookups on normalized row stores, and OLAP serves few long scans and aggregates on columnar, compressed, vectorized MPP engines. CMU lecture 06 ("Storage Models & Compression") is the canonical row (NSM) vs column (DSM) treatment ([CMU](https://15445.courses.cs.cmu.edu/fall2026/schedule.html)). SQL Server is a practical HTAP example, offering both B+tree rowstore and columnstore indexes in one engine ([Microsoft Learn](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/clustered-and-nonclustered-indexes-described)).

| Concept | Follow-up / difference | Trick question |
|---|---|---|
| OLTP vs OLAP | Point reads/writes vs scans; 3NF vs dimensional; row vs column | "Why not run analytics on prod?" Contention, locks and row-store scan cost, so use a replica, CDC or a warehouse |
| HTAP (TiDB, SingleStore, AlloyDB, SQL Server columnstore) | One system, two storage layouts | "Does HTAP replace a warehouse?" Usually not, for multi-source historical analytics |
| Time-series stores (Timescale, InfluxDB, ClickHouse) | Time partitioning, retention, downsampling, delta-of-delta/Gorilla compression | "Why not a plain Postgres table?" Chunking and retention at scale |

### Row vs columnar formats: Parquet internals and Avro evolution

Parquet files start and end with the "PAR1" magic bytes. Row groups hold one column chunk per column. The footer metadata is written after the data "to allow for single pass writing", and readers read the footer first ([Parquet file format](https://parquet.apache.org/docs/file-format/)). The encodings worth knowing are PLAIN, RLE_DICTIONARY (PLAIN_DICTIONARY is deprecated), the RLE/bit-packing hybrid, DELTA_BINARY_PACKED, DELTA_BYTE_ARRAY and BYTE_STREAM_SPLIT. The writer falls back to plain encoding when the dictionary grows too big ([Parquet encodings](https://parquet.apache.org/docs/file-format/data-pages/encodings/)). Avro matches fields **by name**. A reader field missing from the writer schema takes its default, or the read fails if there is no default, so new fields need defaults. Avro container files are splittable thanks to 16-byte sync markers ([Avro 1.12 spec](https://avro.apache.org/docs/1.12.0/specification/)).

| Concept | Follow-up / difference | Trick question |
|---|---|---|
| Row group > column chunk > page; footer | Predicate pushdown via min/max stats, then page index, then bloom filters | "Can you append to a Parquet file?" No, the footer is written last, which is why table formats exist |
| Projection vs predicate pushdown | Column pruning vs row-group skipping | "Does pushdown help on an unsorted high-cardinality column?" Barely: min/max ranges overlap. Sort or cluster first |
| Parquet vs ORC vs Avro vs CSV/JSON | Columnar analytics vs row-oriented streaming/landing vs human-readable | "Is gzipped CSV splittable?" No. Gzip inside Parquet is fine because compression is per page |
| Avro vs Protobuf evolution | Name matching vs field-tag numbers; Schema Registry BACKWARD/FORWARD/FULL | "Which change is backward compatible?" Adding a field with a default |
| Codecs | Snappy/LZ4 fast, ZSTD balanced, GZIP dense and slow, Bzip2 splittable but slow | Splittability depends on the container, not the codec |

Sources: the Parquet spec pages (free), the Avro spec (free), DDIA 2e Ch4–5 (paid) and CMU L06 (free).

### Normalization and deliberate denormalization

Expect FD-based definitions of 1NF, 2NF, 3NF and BCNF with a worked example, the three anomalies (update, insert, delete), and a clear case for when to denormalize. Cassandra's official modeling guide is the best primary source for the NoSQL argument: no joins or foreign keys, one table per query, and duplication traded for read speed ([Cassandra data modeling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html)). The classic trick question is "can a table be in 3NF but not BCNF?" Yes, with overlapping candidate keys, as in (student, course, instructor) where instructor determines course. The other trick is "is a star schema normalized?" Dimensions are denormalized. No primary normalization page was fetched, so recommend Stanford's Widom Databases course or Silberschatz *Database System Concepts* (URLs unverified).

### Indexes: the comparison grid DE Academy is missing

Indexes are the weakest current lesson relative to interviews. The existing lesson covers B-tree traversal, composite order, EXPLAIN and a one-line deep-dive table of hash, GIN, BRIN and covering. It has no clustered vs non-clustered treatment and no vendor differences. The vendor facts are precise and testable:
- **SQL Server**: a clustered index sorts and stores the rows themselves, so there is **only one per table**, and a table without one is a heap. Nonclustered indexes hold a row locator: a RID for a heap, or the **clustered key** for a clustered table. A PRIMARY KEY becomes clustered by default ([Microsoft Learn](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/clustered-and-nonclustered-indexes-described)).
- **MySQL InnoDB**: every table is clustered. The clustered index is the PK, else the first NOT NULL UNIQUE index, else a hidden 6-byte GEN_CLUST_INDEX. Secondary indexes store the PK, so a lookup takes two B-tree traversals, and "it is advantageous to have a short primary key" ([MySQL 8.4](https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html)).
- **PostgreSQL**: always a heap. B-tree, Hash, GiST, SP-GiST, GIN and BRIN are the index types; there is **no persistent bitmap index type**. Bitmaps are built at execution time ([PostgreSQL 19 index types](https://www.postgresql.org/docs/current/indexes-types.html)). Index-only scans depend on the visibility map, and GIN never supports them ([PostgreSQL index-only scans](https://www.postgresql.org/docs/current/indexes-index-only-scans.html)).

| Engine | Table storage | What a secondary index points to | Lesson-worthy consequence |
|---|---|---|---|
| SQL Server | Clustered index (optional) or heap | Clustered key, or RID on a heap | One clustered index; updating the clustering key rewrites every nonclustered index |
| MySQL InnoDB | Always clustered on PK (implicit if none) | Primary key value | Random UUIDv4 PKs cause page splits and bloated secondaries; prefer auto-increment or UUIDv7 |
| PostgreSQL | Always heap | TID (ctid) | `CLUSTER` reorders once and is not maintained; BRIN relies on natural correlation |
| Oracle | Heap by default; IOT = clustered equivalent | ROWID | Persistent bitmap indexes exist (warehouse use; domain knowledge, docs not fetched) |

| Concept | Follow-up / difference | Trick question |
|---|---|---|
| B-tree vs B+tree | Values only in linked leaves, so ranges are fast; 3–4 levels for billions of rows | "Why is the tree so shallow?" High fan-out |
| Clustered vs non-clustered | Table *is* the index vs separate structure with a locator | "Why only one clustered index?" Rows have one physical order. "Clustered index on a GUID?" Bad |
| Covering / INCLUDE / index-only scan | Key columns are searchable; INCLUDE columns are leaf payload only | "Postgres index-only scan still hits the heap?" Yes, for pages not all-visible (VACUUM) |
| Composite + leftmost prefix | (a,b,c) serves a; a,b; a,b,c; equality first, range last | "Index on (a,b), query on b?" Only via skip scan (Oracle, MySQL 8.0.13+, Postgres 18 B-tree skip scan, **version unverified**) |
| Selectivity, statistics | Index helps for small fractions; histograms, n_distinct, ANALYZE | "Why did the planner ignore my index?" Low selectivity, stale stats, small table |
| Partial/filtered and expression indexes | `WHERE status='pending'`; `lower(email)` | `WHERE YEAR(d)=2026` can't use an index on d |
| Hash, bitmap, GIN, GiST, BRIN | Equality only; low-cardinality AND/OR; jsonb/arrays/full-text; geometry/ranges; append-only time | "Bitmap index on an OLTP table?" Bad under concurrent DML |
| When indexes are not used | Function/cast on column, leading `%`, missing prefix, OR across columns, `!=`, collation mismatch, parameter sniffing | `IS NULL`: Oracle single-column B-trees skip all-NULL keys, Postgres/MySQL index NULLs |
| Write cost | Every index slows DML; Postgres HOT updates only if no indexed column changes | Bulk load: drop, load, rebuild |
| LSM vs B-tree | Memtable + WAL + SSTables + compaction vs update-in-place | RUM conjecture; why Cassandra/RocksDB write fast and read through levels |
| Warehouse "indexes" | Micro-partition / zone-map pruning, clustering keys | "How do you index a data lake?" Partition, cluster/Z-order, Parquet stats, bloom filters |

Ranked sources: (1) Use The Index, Luke chapters [Anatomy](https://use-the-index-luke.com/sql/anatomy), [Where Clause](https://use-the-index-luke.com/sql/where-clause), [Clustering Data](https://use-the-index-luke.com/sql/clustering) and [DML](https://use-the-index-luke.com/sql/dml), free. (2) The Microsoft, MySQL and PostgreSQL pages above, free. (3) CMU 15-445 L07–L10, free. (4) DDIA 2e Ch4 for LSM vs B-tree, paid. *Database Internals* (Petrov) is a well-known optional book that was not verified.

### Transactions, isolation levels, MVCC and locking

Engines deviate from the SQL standard, and that is what interviewers probe:
- Postgres treats READ UNCOMMITTED as READ COMMITTED, so dirty reads never occur.
- Its REPEATABLE READ is **snapshot isolation**. It aborts with "could not serialize access due to concurrent update", and the app must retry.
- Its SERIALIZABLE is **Serializable Snapshot Isolation**, whose SIRead locks never block. The docs' example is a write-skew pattern that commits under RR and aborts under SERIALIZABLE with SQLSTATE 40001 ([PostgreSQL 19 transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)).
- Default levels elsewhere come from domain knowledge and were not fetched. MySQL InnoDB defaults to REPEATABLE READ with gap/next-key locks. Postgres, SQL Server and Oracle default to READ COMMITTED. Oracle's "SERIALIZABLE" is snapshot isolation.

| Concept | Follow-up / difference | Trick question |
|---|---|---|
| ACID letters | A = undo/WAL, C = invariants (app + constraints), I = concurrency control, D = WAL + fsync + replication | "Is ACID's C the same as CAP's C?" No, CAP's C is linearizability |
| Anomalies | Dirty read/write, non-repeatable read, phantom, lost update, read skew, write skew | On-call doctors write skew; fixes are SERIALIZABLE, FOR UPDATE, or materializing the conflict |
| Isolation levels vs engine reality | Standard table vs Postgres/MySQL/SQL Server/Oracle | "Does Postgres RR allow phantoms?" No, but serialization anomalies remain |
| MVCC | Versions with xmin/xmax and snapshot visibility; readers don't block writers | VACUUM, bloat, XID wraparound; long transactions block cleanup |
| 2PL vs MVCC vs OCC | Strict 2PL holds locks to commit; OCC validates at commit | "2PL vs 2PC?" Locking protocol vs distributed commit protocol |
| Deadlocks | Wait-for graph detection vs wait-die/wound-wait/lock ordering | "How do you avoid them in an app?" Consistent lock order, short transactions |
| Optimistic vs pessimistic | Version column/ETag vs `SELECT ... FOR UPDATE`, `SKIP LOCKED` for queues | Which fits low vs high contention |
| DE angle | MERGE races, lakehouse OCC on table metadata | "What isolation does Delta/Iceberg give?" Snapshot isolation with optimistic commits |

Sources: the PostgreSQL isolation page (free), CMU L18–L23 (free), DDIA 2e Ch8 (paid). Unverified but authoritative extras are the Jepsen consistency map, Berenson et al. "A Critique of ANSI SQL Isolation Levels" (1995), and Kleppmann's Hermitage test suite.

### Joins, join algorithms, EXPLAIN and statistics

Candidates need the logical joins including semi and anti joins, the fan-out trap, and the three physical algorithms, plus the ability to read a plan where **estimated vs actual rows** is the key signal. CMU L13 covers nested loop (simple, block, index), sort-merge and hash join (including grace/partitioned), and L16–17 cover cost models and cardinality estimation ([CMU](https://15445.courses.cs.cmu.edu/fall2026/schedule.html)). Use The Index, Luke's [join chapter](https://use-the-index-luke.com/sql/join) ties nested loops to the ORM N+1 problem, and its [execution plans](https://use-the-index-luke.com/sql/explain-plan) section covers four engines.

| Concept | Follow-up / difference | Trick question |
|---|---|---|
| Semi / anti join | EXISTS/IN returns each left row once; NOT EXISTS or LEFT JOIN ... IS NULL | `NOT IN` with a NULL in the subquery returns zero rows |
| LEFT JOIN filter placement | ON vs WHERE | A right-table filter in WHERE silently becomes an inner join |
| Fan-out | One-to-many inflates SUM/COUNT | Pre-aggregate before joining |
| Range / as-of joins | SCD2 `BETWEEN valid_from AND valid_to`; ASOF JOIN in DuckDB/Snowflake | Which physical algorithm can do non-equi joins? Nested loop (and some sort-merge) |
| Nested loop vs hash vs sort-merge | Small outer + indexed inner; large unsorted equi-join (build/probe, spills); presorted or huge inputs | "Why did Postgres pick a nested loop on 10M rows?" Bad cardinality estimate |
| Spark equivalents | Broadcast hash, shuffle hash, sort-merge (default for large-large), AQE skew join | Bridge question in DE loops |
| EXPLAIN (ANALYZE, BUFFERS) | Seq/Index/Index Only/Bitmap scans; startup..total cost; loops; Rows Removed by Filter; Heap Fetches | MySQL `type=ALL`, "Using filesort", "Using temporary" |
| Statistics | Histograms, MCVs, n_distinct, extended stats (`CREATE STATISTICS`) | Parameter sniffing in SQL Server |

The Postgres "Using EXPLAIN" page (postgresql.org/docs/current/using-explain.html) is recommended but was not fetched.

### Window functions, CTEs and recursive CTEs

The core checklist covers several areas, mostly settled textbook material (default frames and Postgres 12 CTE inlining are domain knowledge, not re-fetched):
- Ranking differences: on values 100, 100, 90, ROW_NUMBER gives 1,2,3, RANK gives 1,1,3 and DENSE_RANK gives 1,1,2.
- **The default-frame trap**: with ORDER BY and no frame, the frame is `RANGE ... CURRENT ROW`, so running totals jump on ties and LAST_VALUE returns the current peer group.
- ROWS vs RANGE vs GROUPS.
- LAG/LEAD.
- Logical evaluation order, which explains why WHERE can't filter on a window function and why QUALIFY exists.
- Postgres 12+ inlining non-recursive CTEs unless they are marked `MATERIALIZED`.
- Recursive CTEs with termination and cycle detection.

Sources are CMU L02 "Modern SQL" (free), the ThoughtSpot ex-Mode tutorial (free), and unverified modern-sql.com, the Postgres window/WITH tutorials, and DataLemur.

### SQL interview patterns (no lesson yet)

A finite set of patterns covers most DE SQL rounds, and each has a canonical solution shape:
- **Top-N per group**: ROW_NUMBER partitioned by group, then filter. Ask about ties.
- **Dedup**: ROW_NUMBER by business key ordered by updated_at DESC, keep rn = 1.
- **Nth highest**: DENSE_RANK, returning NULL when it doesn't exist.
- **Gaps and islands**: `date - ROW_NUMBER()` as an island key, or LAG flags plus a running SUM.
- **Sessionization**: LAG gap > 30 min, then a running SUM of the flags.
- **Running totals and moving averages**: use an explicit ROWS frame.
- **Pivot**: `SUM(CASE ...)`, PIVOT, or FILTER.
- **Retention/cohort**: MIN month per user, then month difference, then COUNT DISTINCT divided by cohort size.
- **Median**: PERCENTILE_CONT vs PERCENTILE_DISC.
- **Self-joins**.
- **NULL semantics**: three-valued logic, `COUNT(*)` vs `COUNT(col)`, NULLs grouping together, NULLIF to avoid divide-by-zero, integer division.
- Date spines with generate_series.
- Anti-join "did A but not B".

The performance side of top-N and keyset pagination is in Use The Index, Luke's [Partial Results](https://use-the-index-luke.com/sql/partial-results). Practice sources, all unverified for December 2026, ranked: DataLemur (freemium, real FAANG-style questions), StrataScratch (freemium, company-tagged), LeetCode SQL 50 (free core, premium tags), the ThoughtSpot tutorial (free), and *Ace the Data Science Interview* (paid).

### NoSQL data models (no lesson yet)

Cassandra's docs give the most testable rules ([Cassandra modeling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html)):
- Model query-first.
- The partition key is hashed to pick a node, and clustering columns sort rows within a partition.
- There are no joins.
- Keep partitions under roughly **100,000 values and about 100 MB**.
- Materialized views are experimental.

The interview framing is "start relational unless you have a specific need": wide-column or DynamoDB for massive writes with known access patterns, document for nested aggregates, graph for multi-hop traversal, and key-value for caching. Trick questions:
- "Latest 10 messages per chat in Cassandra" is `PRIMARY KEY ((chat_id), sent_at) WITH CLUSTERING ORDER BY (sent_at DESC)`.
- "Why is a monotonically increasing HBase row key bad?" Region hotspots.
- "Is MongoDB schemaless?" It is schema-on-read, and validation is still possible.

Sources: Cassandra docs (free), DDIA 2e Ch3 and Ch7 (paid). These were not verified this session: MongoDB data-modeling docs, AWS DynamoDB best practices, *The DynamoDB Book* (DeBrie, paid), the HBase RowKey design guide, and Neo4j GraphAcademy.

## Modeling and warehousing: grain, history and pruning decide most answers

### Lifecycle, architectures, mesh vs fabric

The Reis & Housley framing is generation, storage, ingestion, transformation and serving, plus **six undercurrents**: security, data management, DataOps, data architecture, orchestration and software engineering. Some summaries list only four, which is incomplete ([Xebia](https://xebia.com/blog/fundamentals-of-data-engineering/)). The evolution story runs from warehouse to lake to lakehouse. The Lakehouse CIDR 2021 paper defines the components (object store, open format, transactional metadata layer, performance features) and showed a Parquet prototype competitive with cloud warehouses on TPC-DS ([CIDR paper](https://www.databricks.com/wp-content/uploads/2020/12/cidr_lakehouse.pdf)). Data mesh has four principles: domain ownership, data as a product, self-serve platform and federated computational governance ([Dehghani on martinfowler.com](https://martinfowler.com/articles/data-mesh-principles.html)). Data fabric has no vendor-neutral primary definition; it is an industry term from Gartner and vendors. The trick questions are "mesh vs fabric?" (organizational model vs metadata-driven integration technology), "is medallion a modeling method?" (no, you still model gold), and "50-person startup, would you build a mesh?" (probably not).

### Dimensional modeling (Kimball) and the exhaustive checklist

Kimball's four steps are process, **grain**, dimensions and facts. The technique groups to cover are basic facts, basic dimensions, conformed dimensions and the bus matrix, SCDs, hierarchies, advanced facts and advanced dimensions ([Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)). A quick heuristic: aggregate it and it's a fact; filter or group by it and it's a dimension ([dev.to guide](https://dev.to/datadriven/top-12-data-modeling-interview-questions-with-answers-9ja)).

| Concept | When to use | Trick |
|---|---|---|
| Grain | Declare before dims/facts; atomic is most flexible | Header totals on line rows double-count |
| Star vs snowflake | Star by default; columnar storage kills the storage argument for snowflaking | "Why does Kimball prefer star?" Fewer joins, user clarity |
| Surrogate vs natural/durable keys | Natural keys change, collide or get reused; SCD2 needs a key per version | Unknown-member row (-1) instead of NULL FKs |
| Conformed dimensions + bus matrix | Drill across facts | Fact-to-fact joins: avoid them, aggregate separately, then join on conformed dims |
| Degenerate, junk, role-playing, outrigger, mini-dimension | Order number on fact; bundled flags; order/ship/delivery date; dim-to-dim reference; fast-changing bands | Mini-dimension = SCD Type 4 |
| Bridge tables | Multivalued dims and ragged hierarchies, with weighting factors | Double counting without weights |
| Factless facts | Attendance; coverage ("on promotion but didn't sell") | How to query what did not happen |
| Late-arriving facts / dims | Look up the version effective at event time; inferred placeholder rows | Joining to current version gives wrong history |

Ranked sources: the Kimball techniques page (free); *The Data Warehouse Toolkit* 3rd ed. (paid; chapter mapping from memory, unverified); the DataExpert.io bootcamp (free); the Exponent data modeling course (paid with previews); DataCamp's question bank (free). One vendor claims the modeling round appears in 55% of DE loops; it is unverified and should not be quoted.

### Slowly changing dimensions, fact types and additivity

Kimball's official SCD definitions are: 0 retain original, 1 overwrite, 2 add row, 3 add prior-value column, 4 mini-dimension, 5 mini-dimension plus Type 1 outrigger, 6 Type 1 attributes on a Type 2 dimension, 7 dual Type 1 and Type 2 ([Kimball Type 2](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/)). Seniors stand out by raising row explosion and late-arriving placeholders ([dev.to SCD guide](https://dev.to/gowthampotureddi/slowly-changing-dimensions-scd-for-data-engineering-interviews-type-1-2-3-6-with-sql-dbt-b91)). dbt snapshots implement SCD2:
- The `timestamp` strategy is recommended; `check` is the alternative.
- Both miss intermediate changes between runs.
- `hard_deletes` can be ignore, invalidate or new_record (v1.9+).
- Snapshots are now configured in YAML.
- They **ignore `--full-refresh`** ([dbt snapshots](https://docs.getdbt.com/docs/build/snapshots)).

The three core fact types are transaction (insert-only event rows), periodic snapshot (an entity per period, dense) and accumulating snapshot (one row per process, updated at milestones, which means MERGE cost in a lakehouse). Factless facts are a fourth pattern. Additivity is a favorite trick area. Balances are **semi-additive**: sum across accounts, never across time. Ratios and distinct counts are **non-additive**: store the numerator and denominator, or use HLL sketches ([Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)).

### Data Vault and the methodology decision

Data Vault 2.0 is an insert-only integration layer. Hubs hold business keys, links hold relationships, and satellites hold history ([Teradata](https://www.teradata.com/insights/data-architecture/what-is-data-vault-modeling)). Hash keys replace sequences so all three can load in parallel ([Microsoft Tech Community](https://techcommunity.microsoft.com/t5/analytics-on-azure-blog/data-vault-2-0-modelling-on-synapse-data-warehouse/ba-p/4003349)). It needs star-schema information marts on top, and teams that skip that layer blame the architecture for slow queries ([dbt blog](https://docs.getdbt.com/blog/data-vault-with-dbt-cloud)). The checklist covers hash key vs hash diff, PIT and bridge tables, and multi-active and effectivity satellites. The trick question is "does Data Vault replace stars?" No, it sits underneath them. The Kimball vs Inmon vs Data Vault vs OBT decision framework is practitioner consensus, not a cited study. Data Vault shows up more in finance, insurance and consulting interviews than at big-tech companies.

### Semantic layer and wide tables

dbt open-sourced **MetricFlow under Apache 2.0** at Coalesce 2025, aligned with the Open Semantic Interchange spec ([dbt Labs blog](https://www.getdbt.com/blog/dbt-labs-affirms-commitment-to-open-semantic-interchange-by-open-sourcing-metricflow); [GitHub](https://github.com/dbt-labs/metricflow)). Third-party reporting says the hosted APIs remain paid, but that is unconfirmed ([Atlan](https://atlan.com/know/ai-agent/semantic-layer/metricflow-apache-2-license-dbt-semantic-layer/)). The concepts to know are semantic models (entities, dimensions, measures), the metric types (simple, ratio, cumulative, derived, conversion) and time spines. The comparison to know is semantic layer vs OBT: compute at query time from a single definition, or materialize joins in advance and duplicate the logic. The trick question is "ratio metrics?" The answer is sum(num)/sum(den) at the requested grain, never an average of ratios. The 2026 senior talking point is **semantic layers as the governed interface for AI text-to-SQL agents**. The dbt SL, Cube and LookML doc URLs are canonical but were not fetched.

### Partitioning, clustering and file layout

Partitioning, clustering and file layout all serve two goals: skip bytes and keep file counts sane.
- **Databricks liquid clustering** replaces partitioning and ZORDER for new tables. Keys can change without a rewrite, the limit is 4 keys, and `OPTIMIZE ... FULL` reclusters everything ([Databricks liquid clustering](https://docs.databricks.com/aws/en/delta/clustering)).
- BigQuery partitions on date and clusters on high-cardinality filters ([BigQuery best practices](https://docs.cloud.google.com/bigquery/docs/best-practices)).
- Snowflake micro-partitions are automatic at 50–500 MB uncompressed, and **clustering depth** measures overlap ([Snowflake micro-partitions](https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions)).

The checklist covers partitioning vs bucketing (directories vs hashed files that enable shuffle-free joins), over-partitioning leading to small files, and Z-order vs linear sort (Z-order loses effectiveness beyond 3–4 columns). It also covers small-file causes and fixes, Iceberg hidden partitioning, and the trick "partitioned by date but queries filter by customer_id". The 128 MB–1 GB target file size is practitioner standard and uncited.

### Table formats: Delta, Iceberg, Hudi

All three formats put ACID metadata over Parquet, but they store it differently:
- **Iceberg** spec v1–v3 are complete and v4 is in development ([Iceberg spec](https://iceberg.apache.org/spec/)). **Iceberg v3** adds binary deletion vectors (Roaring bitmaps in Puffin files, replacing v2 positional delete files), row lineage, the variant type, geography types, nanosecond timestamps and default values. Engine support varies, for example Redshift lacks v3 complex types ([Google Open Source blog](https://opensource.googleblog.com/2025/08/whats-new-in-iceberg-v3.html); [AWS blog](https://aws.amazon.com/blogs/big-data/accelerate-data-lake-operations-with-apache-iceberg-v3-deletion-vectors-and-row-lineage)).
- **Delta** uses an ordered log with checkpoints ([Delta PROTOCOL.md](https://github.com/delta-io/delta/blob/master/PROTOCOL.md)). Deletion vectors mark rows deleted without rewriting files ([Delta 3.0](https://delta.io/blog/delta-lake-3-0/)). **Delta 4.3 (June 2026)** adds experimental IcebergCompatV3, so DV-enabled tables can use UniForm ([Delta 4.3](https://delta.io/blog/2026-06-22-delta-4-3-release)).
- **Hudi** offers copy-on-write (rewrite files on update) vs merge-on-read (log files later compacted; snapshot, incremental and read-optimized queries) ([Hudi table types](https://hudi.apache.org/docs/table_types)).

The checklist covers:
- optimistic concurrency and atomic commit (put-if-absent vs catalog pointer swap);
- time travel and VACUUM/expire_snapshots;
- schema evolution by column IDs;
- partition evolution;
- CoW vs MoR across all three formats;
- positional vs equality deletes;
- maintenance;
- catalogs (Hive, Glue, the Iceberg REST spec, Polaris, Unity Catalog, Nessie);
- change feeds.

The trick question is "does time travel replace backups?" No. The 2026 answer to "Delta or Iceberg?" is that **catalog and engine ecosystem matter more than format**. Ranked sources: the Iceberg spec, Delta PROTOCOL.md, the Delta VLDB 2020 paper (URL not fetched), Hudi docs, the Google v3 blog, and *Apache Iceberg: The Definitive Guide* (paid, previously free via Dremio). Polaris and Unity Catalog status was not verified.

### MPP warehouse internals and cost

Each major warehouse has a primary architecture source:
- **Snowflake**: multi-cluster shared-data architecture ([SIGMOD 2016 paper](https://www.cs.cmu.edu/~15721-f24/papers/Snowflake.pdf)).
- **BigQuery**: Dremel execution trees with slots and mixers, Capacitor columnar storage on Colossus, and a separate in-memory shuffle tier ([Dremel VLDB 2020](https://www.vldb.org/pvldb/vol13/p3461-melnik.pdf); [Inside Capacitor](https://cloud.google.com/blog/products/bigquery/inside-capacitor-bigquerys-next-generation-columnar-storage-format)).
- **Redshift**: distribution AUTO/EVEN/KEY/ALL, where AUTO starts ALL for small tables and moves to EVEN ([Redshift distribution](https://docs.aws.amazon.com/redshift/latest/dg/c_choosing_dist_sort.html)), plus compound vs interleaved sort keys and Automatic Table Optimization ([AWS guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/query-best-practices-redshift/best-practices-tables.html)).

The classic trick is "why doesn't LIMIT 10 make my BigQuery query cheaper?" Bytes scanned depend on the columns read and partitions pruned. Snowflake's three caches (result 24h, warehouse local disk, metadata) were not fetched from Snowflake docs.

Cost levers follow the pricing model:
- **BigQuery on-demand** bills per byte (first 1 TiB per month free, up to 2,000 slots). Editions bill slot-hours ([BigQuery costs](https://docs.cloud.google.com/bigquery/docs/estimate-costs)).
- **Snowflake** auto-suspends after 10 minutes by default. Setting suspend too short can raise cost and loses the cache ([Datadog](https://www.datadoghq.com/knowledge-center/snowflake-cost-optimization/)), though Flexera recommends 60 seconds, a conflicting view.
- Snowflake cloud services are billed only above 10% of daily compute ([Snowflake Medium](https://medium.com/snowflake/best-practices-to-optimize-snowflake-spend-73b8f66d16c1)).

The trick is "bigger warehouse = more expensive?" Not if runtime halves. CMU 15-721 is the most underused free internals course. Lessons should teach cost mechanics and link to pricing pages rather than hard-code prices.

## Pipelines and governance: Airflow 3 and dbt changed the "correct" answers

### ETL, ELT, reverse ETL and incremental loads

ELT won in the cloud because bronze keeps raw data "for reprocessing and audit" ([Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)). The incremental technique interviewers want is a **high-watermark with overlap**; dbt's own example uses a 3-day lookback ([dbt incremental strategy](https://docs.getdbt.com/docs/build/incremental-strategy)). The trick list:
- Use `>=` plus dedup because of tied timestamps and late-committing transactions.
- An auto-increment id misses updates.
- Hard deletes are invisible to watermarks.
- Commit the watermark only after the data commit.
- "Is ELT always better?" No: PII compliance and very high raw volume can favor ETL.

### API ingestion

The depth expected: offset pagination drifts and is O(N), cursor tokens are stable, and keyset pagination needs a unique tie-breaker. Retry only 429, 5xx and timeouts, with **exponential backoff and full jitter**, and avoid retrying at every layer. Use idempotency keys, OAuth client-credentials vs authorization-code flows, and webhooks with HMAC verification, dedup on event id, and a reconciliation poll. Handle schema drift by landing raw, using `on_schema_change`, and adding registries and contracts. The AWS Builders' Library article on retries and jitter moved to AWS Builder Center ([new URL](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter); body not fetched). Stripe's pagination and idempotency docs are strong real-world references (unverified).

### Change data capture

Debezium's stable docs are at **3.7** ([Debezium PostgreSQL](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)). Know:
- the snapshot modes (`initial` default, `when_needed`, `no_data`, and others);
- incremental snapshots via signals in chunks of 1024 while streaming continues;
- the before/after/source/op envelope;
- that pgoutput does not capture DDL.

The **outbox pattern** writes an event row in the same DB transaction. The Outbox Event Router keys messages by `aggregateid` for per-aggregate ordering ([Outbox router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)). Interview items:
- query-based vs trigger-based vs log-based CDC;
- delete events followed by Kafka **tombstones** (domain knowledge; anchor unverified);
- per-key, not global, ordering;
- at-least-once delivery that needs idempotent MERGE by max LSN;
- the **inactive replication slot that fills the disk with WAL**;
- outbox vs dual write.

### Medallion, idempotency and backfills

Databricks says bronze stores raw data as string/VARIANT, recommends against writing silver directly from ingestion, and calls medallion "a recommended best practice but not a requirement" ([Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)). The three idempotent write patterns are partition overwrite, MERGE on a correct key, and delete-then-insert ([datadriven.io](https://datadriven.io/learn/pa_idempotency_intermediate), secondary). Idempotent writes make overlap safe but do not prove completeness ([dlt backfill](https://dlthub.com/discover/data-backfill)). The checklist covers:
- determinism (logical date, never `now()`);
- MERGE pitfalls: duplicate source keys, full target scans, deletes, out-of-order updates;
- Spark dynamic vs static partition overwrite, where static can wipe the table;
- chunked, concurrency-limited backfills;
- late-data lookbacks.

Maxime Beauchemin's "Functional Data Engineering" essay is the classic reference (URL unverified).

### Orchestration: Airflow 3, Dagster, Prefect

The latest release is **Airflow 3.4.1 (2026-12-11)**; 3.0.0 shipped 2025-04-22 ([Airflow release notes](https://airflow.apache.org/docs/apache-airflow/stable/release_notes.html)). Airflow 3 removed:
- **SubDAGs**;
- **SLAs**, replaced by Deadline Alerts;
- the SequentialExecutor;
- REST `/api/v1`;
- the context keys **`execution_date`, `prev_ds`, `next_ds`**;
- direct metadata-DB access from tasks.

Datasets became `airflow.sdk.Asset`. The webserver became `api-server` plus a separate `dag-processor`. **`catchup` now defaults to False**, and a bare cron uses CronTriggerTimetable with no data interval ([Upgrading to Airflow 3](https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html)). Scheduler-managed backfills and DAG versioning were announced 3.0 features, but the researchers did not confirm them on the upgrade page.

The rest of the Airflow checklist: operators vs sensors vs hooks, deferrable operators, XCom limits, trigger rules, pools, executors, and "orchestrator, not compute engine". For Dagster, the main contrast is **asset-centric vs task-centric**: software-defined assets, partitions, asset checks and declarative automation. For Prefect: dynamic Python flows and work pools. Ranked sources: the Airflow 3 upgrade guide (free, essential), Airflow docs, Astronomer guides, Dagster docs and Dagster University, and *Data Pipelines with Apache Airflow* 2nd ed. (paid; last four unverified).

### dbt

dbt's five incremental strategies are `append`, `merge` (append-like without `unique_key`), `delete+insert`, `insert_overwrite` and `microbatch` (event_time batches, parallel, on all major adapters except ClickHouse). Support varies, for example BigQuery has merge, insert_overwrite and microbatch only, and Postgres lacks insert_overwrite ([dbt incremental strategy](https://docs.getdbt.com/docs/build/incremental-strategy)). The checklist adds:
- the materializations: view, table, incremental, ephemeral, materialized_view, snapshot;
- ref vs source and source freshness;
- generic vs singular tests and **unit tests (dbt 1.8+)**;
- model contracts;
- Jinja `is_incremental()` and `{{ this }}`;
- slim CI with `state:modified+` and `--defer`.

Tricks: late data needs a lookback or microbatch `lookback`; a non-unique `unique_key` causes errors or duplicates; snapshot (SCD2) vs merge (SCD1). dbt Fusion engine status was not researched.

### Data quality, contracts and observability

Great Expectations is now **GX Core 1.25.0**, and 0.18.x is legacy ([GX docs](https://docs.greatexpectations.io/docs/core/introduction/)). Andrew Jones's *Driving Data Quality with Data Contracts* (Packt 2023, paid) is the contracts book ([O'Reilly](https://www.oreilly.com/library/view/driving-data-quality/9781837635009/)). The checklist covers:
- the quality dimensions, with one test per dimension;
- where to test, and block vs warn vs quarantine;
- the tools: dbt tests, GX, Soda, Lakeflow expectations, Deequ;
- producer-owned contracts and the emerging ODCS spec;
- the observability pillars (freshness, volume, schema, distribution, lineage);
- data SLOs.

The trick is "test vs monitor?" Tests catch known-unknowns and monitors catch unknown-unknowns. Soda and ODCS URLs were not fetched.

### Governance, security and privacy

Unity Catalog row filters and column masks are SQL UDFs, and **ABAC policies on governed tags** are Databricks' recommended approach at scale; table owners cannot override them ([Databricks row/column filters](https://docs.databricks.com/aws/en/tables/row-and-column-filters)). GDPR Art. 17 requires erasure "without undue delay", with listed exceptions ([gdpr-info.eu](https://gdpr-info.eu/art-17-gdpr/)). Delta deleted rows **remain in old files until VACUUM**, which has a 7-day default retention and does not run automatically ([Delta utility](https://docs.delta.io/latest/delta-utility.html)). OpenLineage models Dataset, Job and Run with facets, and Marquez is the reference implementation ([OpenLineage](https://openlineage.io/docs/)). The checklist adds:
- pseudonymization is still personal data, and unsalted hashing of emails is reversible, so use HMAC or tokenization;
- static vs dynamic masking;
- RBAC vs ABAC;
- envelope encryption;
- **crypto-shredding**;
- right-to-be-forgotten steps in a lake;
- catalogs;
- table-level vs column-level lineage.

The trick questions are "masking vs encryption vs tokenization?", "GDPR delete from Kafka?" and "does Delta DELETE remove data?" (the REORG PURGE detail for deletion vectors is unverified).

## Distributed systems and streaming: know the defaults that changed

### Spark

Spark docs are at **4.3.0**. AQE is on by default, with post-shuffle coalescing (64 MB advisory size), sort-merge to broadcast or shuffled-hash conversion, and skew splitting when a partition is **larger than 5x the median and larger than 256 MB**. The broadcast threshold is 10 MB and the broadcast timeout is 300 s. Hint priority is BROADCAST > MERGE > SHUFFLE_HASH > SHUFFLE_REPLICATE_NL. Storage Partition Join removes the shuffle for compatible V2 sources such as Iceberg ([Spark SQL performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning)). Databricks recommends relying on AQE over manual skew hints ([Databricks AQE](https://docs.databricks.com/optimizations/aqe)). The modern skew answer is: confirm AQE, read the Spark UI task distribution, broadcast if possible, and salt only for aggregation skew. The checklist also covers:
- driver vs executors, and job, stage and task;
- lazy evaluation;
- RDD vs DataFrame vs Dataset;
- Catalyst and Tungsten;
- narrow vs wide transformations;
- `shuffle.partitions = 200`;
- repartition vs coalesce vs writer `partitionBy`;
- cache vs checkpoint;
- the unified memory model;
- driver OOM from `collect()`;
- MapReduce basics. MIT 6.5840 Lab 1 implements MapReduce ([MIT 6.5840](https://pdos.csail.mit.edu/6.824/schedule.html)).

Sources: the Spark tuning page (free), the tuning and cluster-overview pages (free, unverified), *Learning Spark* 2nd ed. (paid; free Databricks PDF historically), and Databricks docs.

### Replication, consistency, CAP/PACELC, sharding, consensus

This is DDIA territory, plus MIT 6.5840 for Raft, linearizability, ZooKeeper and Spanner, and Jepsen for consistency-model precision ([Jepsen](https://jepsen.io/consistency)). The checklist:
- **Single-leader**: sync/async replication, failover split brain, log types.
- **Replication-lag fixes**: read-your-writes, monotonic reads, consistent prefix.
- **Multi-leader** conflicts: LWW loses data.
- **Leaderless quorums**: w + r > n is **still not linearizable**.
- **The consistency ladder**: linearizable, sequential, causal (the strongest model that stays available under partition), eventual.
- **Serializability vs linearizability.**
- **CAP** as C vs A *during* a partition, and **PACELC** (Cassandra PA/EL, Spanner PC/EC).
- **Sharding**: range vs hash vs consistent hashing, hot keys, local vs global secondary indexes.
- **Clocks and fencing tokens.**
- **Raft**, and quorum math (2f+1).
- **2PC blocking vs sagas vs outbox.**

For DE loops the most-tested subset is replication lag, hot keys, CAP/PACELC classification and 2PC vs saga/outbox; Raft details are senior or infra-heavy material. The Raft visualization, the Abadi PACELC paper, Kleppmann's "Please stop calling databases CP or AP" and microservices.io saga pages are recommended but were not fetched.

### Batch vs stream, Kafka, windows and delivery semantics

Spark Structured Streaming defaults to micro-batch, as low as **100 ms with exactly-once**. Continuous mode reaches about 1 ms but only at-least-once, and 4.3 adds a separate **Real-time Mode** ([Spark Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html)). Lambda vs Kappa is now history plus a reprocessing question; Akidau's posts give the vocabulary ([Streaming 101](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/); [Streaming 102](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-102/)).

**Kafka 4.0 (March 2025) removed ZooKeeper and runs KRaft-only**, which still holds in 4.3. The **KIP-848 broker-side rebalance protocol is GA** (consumers opt in with `group.protocol=consumer`), and share groups ("queues", KIP-932) arrived in early access ([Kafka 4.0 announcement](https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/); [Kafka 4.3 upgrade notes](https://kafka.apache.org/43/getting-started/upgrade/)). Share-group GA status as of December 2026 is unverified. The Kafka checklist:
- ordering is per partition only;
- adding partitions breaks key mapping;
- consumers beyond the partition count sit idle;
- commit-before vs commit-after processing;
- eager vs cooperative vs static membership;
- **RF=3, acks=all, min.insync.replicas=2**;
- log compaction and tombstones;
- tiered storage;
- Schema Registry compatibility;
- Connect, SMTs and DLQs;
- KStream vs KTable.

*Kafka: The Definitive Guide* 2e (2021) is still the best book but predates KRaft-only and KIP-848.

Flink 2.3 defines Watermark(t) as "event time has reached t". Multi-input operators take the **minimum** watermark, which is why **one idle partition stalls everything** ([Flink timely stream processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)). The windows checklist:
- tumbling, sliding and session windows;
- allowed lateness and side outputs;
- Spark `withWatermark` with append-mode waiting;
- state TTL and unbounded state growth;
- stream-stream joins needing watermarks on both sides;
- aligned vs unaligned checkpoints, and savepoints.

For delivery semantics, the formula to teach is **exactly-once = replayable source + checkpointed state + idempotent or transactional sink**. The idempotent producer dedups retries per partition ([Confluent EOS](https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/)). Transactions make offset commits atomic with output, and `read_committed` consumers see only committed data ([Confluent transactions](https://www.confluent.io/blog/transactions-apache-kafka/)). The trick question is "does Kafka EOS cover writes to Postgres?" No.

### Data system design (no lesson yet)

A real interviewer's format (Seattle Data Guy) escalates through three scenarios in 45–60 minutes: batch ETL scaled to 100 GB+, then 1–5 minute latency with Kafka and delivery semantics, then customer-facing analytics with concurrency and caching. It rewards questions before answers and penalizes tool name-dropping ([Seattle Data Guy](https://seattledataguy.substack.com/p/how-i-run-system-design-interviews)). The answer structure is:
1. Requirements (freshness, volume, accuracy, PII, cost).
2. Back-of-envelope math (100M DAU × 50 events ≈ 58k/s average).
3. Architecture.
4. Data model.
5. Deep dives (dedup, late data, skew, backfills, schema evolution, quality, cost).
6. Failure modes.

Practice prompts include a Netflix clickstream pipeline and an ad click aggregator ([Exponent](https://www.tryexponent.com/questions/4590/netflix-clickstream-data-pipeline); [Educative](https://www.educative.io/blog/ad-click-aggregator-system-design)). *System Design Interview Vol. 2* (ByteByteGo) and *Data Engineering Design Patterns* (Konieczny, O'Reilly 2025) are strong paid sources, but their details were not verified.

## AI and ML foundations: DE interviews focus on data-side failure modes

### Classical ML, generalization, metrics

The recommended path for DEs is StatQuest or MLCC for intuition, then Andrew Ng's ML Specialization courses 1–2 (about 95 hours across 3 courses; free audit, paid certificate), then Huyen's free Interviews Book for drilling (200+ questions) ([DeepLearning.AI](https://www.deeplearning.ai/courses/machine-learning-specialization/); [StatQuest](https://statquest.org/video_index.html); [ML Interviews Book](https://huyenchip.com/ml-interviews-book/)). Géron's October 2025 *Hands-On ML with Scikit-Learn and PyTorch* is a **new PyTorch title, not a 4th edition** of the TensorFlow book ([O'Reilly](https://www.oreilly.com/library/view/-/9798341607972)). fast.ai Part 1 is still the 2022 recording.

Checklist items are standard textbook material:
- **Paradigms**: supervised, unsupervised, self-supervised (how LLMs train), RL.
- **Regression vs classification**: logistic regression is a classifier.
- **Algorithm intuition**: linear and logistic regression, trees, random forests, boosting, k-means. Follow-up: **bagging (parallel, variance-reducing) vs boosting (sequential, bias-reducing)**.
- **Loss vs metric.**
- **Gradient descent** and the learning rate.
- **Overfitting fixes** and bias-variance.
- **L1 vs L2.**
- **Splits**: train, validation and test, plus **time-based and group splits**.
- **Cross-validation.**
- **Class imbalance.**
- **Data leakage**: the prime DE topic, covering target leakage, fitting a scaler before the split, temporal leakage, and duplicates across splits.

MLCC's metric guidance is concrete. Favor recall when false negatives cost more. F1 tracks the worse of precision and recall. With 1% positives, always predicting negative gives about 99% accuracy ([MLCC precision/recall](https://developers.google.com/machine-learning/crash-course/classification/precision-and-recall)). The follow-ups are ROC-AUC vs PR-AUC (use PR-AUC for rare positives) and RMSE vs MAE.

### Feature stores, embeddings and MLOps

Feature stores are the most DE-native ML topic. Feast's `get_historical_features` performs **point-in-time joins** looking backward from each entity row, with TTL relative to the row timestamp, and `filter_by_created_timestamp=True` keeps backfilled values from leaking ([Feast point-in-time joins](https://docs.feast.dev/getting-started/concepts/point-in-time-joins)). Its concepts are feature views, materialization and the registry ([Feast overview](https://docs.feast.dev/getting-started/concepts/overview)). Databricks announced Tecton joining it in August 2025, described as an asset acquisition; whether it has formally closed is unverified ([Databricks blog](https://databricks.com/blog/tecton-joining-databricks-power-real-time-data-personalized-ai-agents); [Fenwick](https://www.fenwick.com/insights/experience/fenwick-represents-databricks-in-acquisition-of-the-assets-of-tecton)). The checklist covers offline vs online store, point-in-time as an SCD2-style as-of join, **training-serving skew** with causes and fixes, and batch vs streaming vs on-demand features. The trick is "feature store vs a warehouse table?"

For neural nets and embeddings, DEs need intuition: neurons and activations (nonlinearity is why layers don't collapse), backprop as the chain rule, and epoch vs batch. word2vec skip-gram vs CBOW. **Cosine vs dot vs Euclidean** (dot equals cosine on normalized vectors). ANN indexes as the bridge to RAG.

For MLOps, the MLflow registry uses versions, tags and **movable aliases** such as `models:/MyModel@champion` in place of stages ([MLflow registry](https://mlflow.org/docs/latest/ml/model-registry/)). *Designing ML Systems* Ch8 defines covariate shift (P(X) changes) and label shift (P(Y) changes) ([O'Reilly ch08](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/ch08.html)). Key follow-ups:
- batch vs online vs streaming inference;
- shadow, canary, A/B and blue-green rollouts;
- **data drift vs concept drift** (P(Y|X) changes), detected with PSI, KS or JS divergence;
- scheduled vs triggered retraining;
- CI/CD/CT;
- Google's MLOps levels 0–2 (URL unverified).

Made With ML (free) is the code-first MLOps track ([Made With ML](https://madewithml.com/)).

### Tokenization, transformers, training and inference

Tokenization:
- **Byte-level BPE** starts from 256 byte values, so no input is ever unknown.
- Karpathy's notes trace spelling, arithmetic, non-English and whitespace quirks back to tokenization ([minbpe lecture](https://raw.githubusercontent.com/karpathy/minbpe/master/lecture.md)). A free text version is available ([fast.ai post](https://fast.ai/posts/2025-10-16-karpathy-tokenizers)).
- The DE angle is cost and chunk sizing in tokens, plus matching the tokenizer to the model.
- English runs about 0.75 words per token per OpenAI (canonical URL, unverified); measure with tiktoken rather than quoting per-language figures.

Transformers:
- Self-attention is softmax(QKᵀ/√d)V. Dividing by √d keeps the softmax from saturating ([Vaswani et al.](https://arxiv.org/abs/1706.03762)).
- The three families are encoder-only BERT (embeddings, classification), decoder-only GPT (generation) and encoder-decoder T5.
- Causal masking.
- Positional encoding: sinusoidal, then learned, then **RoPE** in most open-weight models.
- O(n²) attention cost and FlashAttention.
- Why transformers beat RNNs: parallel training and direct long-range links.

The learning path is 3Blue1Brown's attention chapter, which Simon Willison called the clearest explanation he had seen ([3Blue1Brown](https://www.3blue1brown.com/lessons/attention); [Willison](https://simonwillison.net/2024/Apr/11/3blue1brown)), then Alammar's illustrated posts, Karpathy's "Let's build GPT" and the Transformer Explainer (canonical URLs).

LLM training:
- Pretraining is next-token prediction.
- **Chinchilla**: about 20 tokens per parameter for compute-optimal training ([arXiv 2203.15556](https://arxiv.org/abs/2203.15556)).
- SFT, then **RLHF** (reward model + PPO; the 1.3B InstructGPT was preferred over the 175B GPT-3) vs **DPO** (preference pairs, no RL loop) ([InstructGPT](https://arxiv.org/abs/2203.02155); [DPO](https://arxiv.org/abs/2305.18290)).
- **LoRA/QLoRA** vs full fine-tuning ([LoRA](https://arxiv.org/abs/2106.09685); [QLoRA](https://arxiv.org/abs/2305.14314)).
- Distillation.
- Base vs instruct models.

The DE framing: **fine-tuning is mostly data engineering** (curation, dedup, PII, chat-template JSONL). GRPO-style reasoning RL should be mentioned only as "newer methods".

Inference:
- The context window counts input plus output tokens.
- **Lost in the middle**: recall drops for information placed mid-context ([arXiv 2307.03172](https://arxiv.org/abs/2307.03172)).
- **KV cache** and PagedAttention, with a 2–4x throughput gain ([vLLM](https://arxiv.org/abs/2309.06180)).
- **Prefill (compute-bound) vs decode (memory-bandwidth-bound)**, which is why TTFT and inter-token latency are separate metrics.
- Prompt caching.
- Temperature vs top-k vs top-p.
- Latency vs throughput: batch APIs suit DE enrichment jobs.
- Quantization.
- Hallucination ([Weng](https://lilianweng.github.io/posts/2024-07-07-hallucination/)).

### Prompting, RAG, agents/MCP and evals

The prompting answer pattern is "**knowledge problem, use RAG; behavior problem, prompt first, then fine-tune**". Supporting concepts: zero-shot vs few-shot, chain-of-thought, system prompts, and JSON-schema structured output ([Eugene Yan, LLM patterns](https://eugeneyan.com/writing/llm-patterns/); [Lewis et al. RAG](https://arxiv.org/abs/2005.11401)).

RAG is the most DE-heavy AI topic. Treat it as an ETL pipeline plus a retrieval service. Anthropic's Contextual Retrieval gives the best numbers: baseline top-20 failure was 5.7%, contextual embeddings cut it 35%, adding contextual BM25 cut it 49%, and adding reranking cut it 67% ([Anthropic](https://www.anthropic.com/news/contextual-retrieval)). One critique argues the gains shrink for teams already running hybrid search plus reranking. Index trade-offs:
- **HNSW**: fast, high recall, memory-heavy, incremental.
- **IVF**: clustered, cheaper, needs training and rebuilds.
- **PQ**: about 97% memory reduction in Pinecone's tests ([Pinecone Faiss series](https://www.pinecone.io/learn/series/faiss/)).
- pgvector HNSW needs no training. IVFFlat builds faster but must be rebuilt as data drifts ([Neon](https://neon.com/docs/ai/ai-vector-search-optimization); [DigitalOcean](https://docs.digitalocean.com/products/vector-databases/postgresql/concepts/vector-search/)).

The checklist adds:
- chunk-size trade-offs;
- bi-encoder vs cross-encoder reranking;
- BM25 hybrid for SKUs and error codes;
- pre-filter vs post-filter;
- content hashes and blue/green re-index when the embedding model changes;
- **ACL enforcement at retrieval, never in the prompt**;
- retrieval metrics (recall@k, MRR, nDCG) vs RAGAS generation metrics (faithfulness, context precision/recall) ([NVIDIA RAG metrics](https://docs.nvidia.com/nemo-platform/latest/documentation/evaluate-models/metrics/rag-metrics)).

RAGAS v0.2+ renamed its fields. The DeepLearning.AI RAG course (updated July 2026, about 26 hours, free audit) is the best structured course ([DeepLearning.AI RAG](https://www.deeplearning.ai/courses/retrieval-augmented-generation-rag)).

Agents and MCP:
- Tool calling is a model-API feature. MCP is a client-server protocol that exposes tools, resources and prompts to any host.
- Anthropic distinguishes **workflows** (predefined code paths) from **agents** (model-directed) and advises the simplest thing that works ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)).
- **MCP's 2026-07-28 revision** removes the session handshake (stateless core, with version and capabilities per request in `_meta`), adds issuer validation against OAuth mix-up attacks and a deprecation policy, and **deprecates Roots, Sampling and Logging** ([MCP blog](https://blog.modelcontextprotocol.io/posts/2026-07-28/); [spec](https://modelcontextprotocol.io/specification/2026-07-28)).
- A March/September cadence for future revisions appears only in a secondary Microsoft guide.
- Guardrails and prompt injection: see OWASP LLM Top 10 (canonical).

LLM evaluation:
- Start with error analysis on 20–50 outputs.
- **Validate judges with TPR/TNR, not raw agreement**: an always-"Pass" judge scores 95% agreement at a 5% error rate ([Husain & Shankar FAQ](https://hamel.dev/blog/posts/evals-faq/)).
- Judge biases are position, verbosity and self-enhancement ([Zheng et al.](https://arxiv.org/abs/2306.05685)).
- Golden datasets are versioned and grown from production failures.
- Offline CI evals vs online signals.
- Pairwise vs pointwise judging.
- Public benchmarks suffer contamination and saturation.

The framing for DE Academy is "**dbt tests for AI**".

## Gap map: 36 lessons, 12 missing topics

The table lists, for each existing lesson, the interview concepts it most likely lacks. A keyword scan of the lesson files found that **MVCC, KRaft/ZooKeeper, Airflow 3/execution_date, SCD Type 6, idle-partition watermarks, Kafka tombstones, hash/sort-merge join algorithms and HNSW appear nowhere**. Write skew, snapshot isolation, outbox, AQE, salting, semi-additive, deletion vectors and rerank already appear somewhere. Rows not backed by the scan are inferred from titles.

| Module / lesson | Most likely missing interview concepts |
|---|---|
| foundations / de-lifecycle | All six undercurrents mapped to concrete interview questions; reversible vs irreversible decisions; build vs buy/TCO |
| foundations / oltp-olap | HTAP examples and limits; time-series stores; "why not run analytics on prod" answer; replica vs CDC options |
| foundations / row-vs-column | Parquet row group/page/footer; encodings; page index and bloom filters; Avro schema resolution rules; codec splittability; ORC |
| foundations / normalization | BCNF and the 3NF-not-BCNF example; functional dependencies; the three anomalies; deliberate denormalization costs |
| foundations / indexes | Clustered vs non-clustered vendor grid (SQL Server/InnoDB/Postgres/Oracle); heaps; UUIDv4 PK penalty; INCLUDE and visibility map; partial/expression indexes; bitmap indexes; skip scan; "when an index is ignored" list; LSM vs B-tree. Hash/GIN/BRIN/covering exist only as one-line deep-dive rows |
| foundations / transactions-acid | Isolation level table vs engine reality (Postgres RR = SI, SERIALIZABLE = SSI, MySQL RR + gap locks); **MVCC, VACUUM, bloat**; lost update fixes; 2PL vs OCC; deadlocks; FOR UPDATE / SKIP LOCKED |
| foundations / sql-joins | Semi/anti joins; NOT IN NULL trap; ON vs WHERE in LEFT JOIN; as-of/range joins; **physical join algorithms and EXPLAIN reading** |
| foundations / window-functions | Default RANGE frame trap; ROWS vs RANGE vs GROUPS; LAST_VALUE pitfall; QUALIFY; logical evaluation order; recursive CTEs |
| foundations / lake-warehouse | Data mesh's four principles; mesh vs fabric; Inmon vs Kimball; "lake becomes swamp" causes |
| foundations / distributed-processing | AQE defaults and skew threshold; join-strategy hints; Storage Partition Join; repartition vs coalesce vs partitionBy; cache vs checkpoint; memory model; driver OOM |
| modeling / star-schema | Grain-first trick; bus matrix; junk/role-playing/outrigger/degenerate dims; bridge tables with weights; unknown-member row; factless coverage tables |
| modeling / scd | **Types 4–7** (Type 6 absent in scan); dbt snapshot hard_deletes and full-refresh immunity; MERGE SCD2; late-arriving dimensions; row explosion |
| modeling / fact-types | Accumulating-snapshot MERGE cost in lakehouses; distinct-count non-additivity with HLL; fact-to-fact join avoidance |
| modeling / data-vault | Hash key vs hash diff; PIT and bridge tables; need for information marts; when DV is overkill |
| modeling / semantic-layer | MetricFlow open-sourcing and OSI; metric types; ratio-at-grain rule; semantic layer as AI text-to-SQL interface |
| pipelines / etl-elt | Watermark tricks (>= plus dedup, late commits, deletes); EtLT; reverse ETL; full vs incremental reconciliation |
| pipelines / api-ingestion | Keyset vs cursor vs offset; full-jitter backoff; idempotency keys; OAuth flows; webhook HMAC and reconciliation |
| pipelines / cdc | Debezium snapshot modes and incremental snapshots; **tombstones**; per-key ordering; replication-slot WAL growth; heartbeats |
| pipelines / medallion | "Recommended, not required"; no direct silver writes; quarantine placement; dbt staging/marts equivalence |
| pipelines / idempotency | Three idempotent patterns; MERGE duplicate-key error; dynamic vs static partition overwrite; determinism via logical date |
| pipelines / orchestration | **Airflow 3**: removed SubDAGs/SLAs/execution_date, Assets, catchup=False, api-server; deferrable operators; Dagster asset-centric contrast |
| pipelines / dbt | Five incremental strategies incl. microbatch; adapter support differences; unit tests; contracts; slim CI |
| quality / data-quality | GX Core 1.x naming; test vs monitor; observability pillars; ODCS; block vs warn vs quarantine |
| quality / governance-security | ABAC on tags; HMAC vs unsalted hashing; crypto-shredding; Delta VACUUM for GDPR; OpenLineage model |
| quality / mcp-ai | MCP 2026-07-28 stateless core and deprecations; tool calling vs MCP; workflows vs agents; prompt injection and least privilege |
| quality / ai-workflow | Temperature-0/structured output for pipeline reproducibility; LLM batch cost via tokens; validating AI-generated SQL |
| quality / ai-data-pipelines | **HNSW vs IVF vs PQ**; hybrid BM25; contextual retrieval numbers; pre- vs post-filter; ACL at retrieval; re-embedding backfills; RAGAS metrics |
| storage / partitioning | Liquid clustering; clustering depth; bucketing joins; Z-order limits; hidden partitioning |
| storage / lakehouse | **Iceberg v3** DVs and row lineage; Delta 4.3 IcebergCompatV3; Hudi CoW/MoR query types; catalogs; time travel is not backup |
| storage / mpp-warehouse | Snowflake three caches; BigQuery slots/shuffle tier; Redshift distribution styles and DS_BCAST plan steps; LIMIT doesn't cut bytes |
| storage / replication-cap | PACELC; consistency ladder; quorum not linearizable; fencing tokens; Raft and 2f+1; 2PC vs saga |
| storage / cost-optimization | Pricing-model-specific levers; auto-suspend trade-off; cloud services 10% rule; bigger-warehouse trick; FinOps phases |
| streaming / batch-stream | Spark micro-batch vs continuous vs Real-time Mode; Kappa replay with tiered storage; decision table |
| streaming / kafka | **KRaft-only (Kafka 4)**; KIP-848; share groups; RF/acks/min.insync math; compaction and tombstones; partition increase breaks keys |
| streaming / windows-watermarks | Min-of-inputs watermark and **idle partition stall**; allowed lateness and side outputs; Spark append waits; state TTL |
| streaming / delivery-semantics | Zombie fencing via transactional.id; read_committed; EOS not covering external sinks; dedup within watermark |

Topics with no lesson at all should become new lessons, ordered by interview frequency:

| Recommended new lesson | Module | Core content | Best free source |
|---|---|---|---|
| SQL interview patterns | foundations | Top-N, dedup, gaps/islands, sessionization, retention, median, NULL traps | DataLemur / LeetCode SQL 50 (unverified) |
| Join algorithms and query plans | foundations | Nested loop/hash/sort-merge, EXPLAIN ANALYZE, statistics | CMU L13–17; Use The Index, Luke |
| Isolation levels and MVCC | foundations | Anomaly × level grid, SI vs SSI, VACUUM, locking | PostgreSQL isolation docs |
| NoSQL data models | storage | KV, document, wide-column partition/clustering keys, graph, DynamoDB | Cassandra modeling docs |
| Data system design | new "interviews" module | Three-scenario escalation, back-of-envelope math, deep dives | Seattle Data Guy post |
| ML basics and generalization | new "AI foundations" module | Paradigms, algorithms, leakage, splits, metrics | Google MLCC; StatQuest |
| Feature stores and MLOps | AI foundations | Point-in-time joins, online/offline, skew, registry, drift | Feast docs; MLflow docs |
| Embeddings and vector search | AI foundations | word2vec, cosine, ANN indexes | MLCC Embeddings; Pinecone Faiss series |
| Transformers and tokenization | AI foundations | BPE, attention, model families | Karpathy; 3Blue1Brown |
| LLM training and fine-tuning | AI foundations | Pretraining, SFT, RLHF vs DPO, LoRA, data curation | HF LLM Course |
| LLM inference and prompting | AI foundations | KV cache, prefill/decode, sampling, prompt vs RAG vs fine-tune | HF "How to generate"; Anthropic docs |
| LLM evaluation | AI foundations | Error analysis, golden sets, judge validation, offline/online | Husain & Shankar FAQ |

## What changed recently, and which links need checking

Six facts changed recently enough that interview-prep material on the web is often wrong:
- **DDIA 2e (2026) renumbered chapters**: Replication 5→6, Partitioning→Sharding Ch7, Transactions 7→8, Consistency & Consensus 9→10, Batch 10→11, Stream 11→12. The placement of "trouble with distributed systems" is disputed ([O'Reilly ch06](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch06.html)).
- **Airflow 3** (3.0 in April 2025, 3.4.1 in December 2026) removed SubDAGs, SLAs and `execution_date` and flipped catchup to False ([upgrade guide](https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html)).
- **Kafka 4.0** removed ZooKeeper, and KIP-848 is GA ([Kafka 4.0](https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/)).
- **Iceberg v3** added deletion vectors, row lineage and variant, with v4 in development ([Iceberg spec](https://iceberg.apache.org/spec/)).
- **MCP 2026-07-28** introduced a stateless core and deprecated Roots, Sampling and Logging ([MCP blog](https://blog.modelcontextprotocol.io/posts/2026-07-28/)). The researchers could not confirm whether a newer release candidate exists after late November 2026.
- Other moving targets: GX Core 1.25, Debezium 3.7, Spark 4.3, Delta 4.3, the PostgreSQL 19 docs, the MetricFlow license, and the Databricks–Tecton deal. Anthropic docs now live at platform.claude.com.

The following were cited from background knowledge or seen only as redirects, and **need a live check before publishing**:
- **SQL drill sites**: DataLemur, StrataScratch, LeetCode SQL 50, modern-sql.com.
- **Postgres pages**: "Using EXPLAIN" and the window/WITH tutorials.
- **NoSQL docs**: MongoDB, DynamoDB, HBase, Neo4j.
- **Books**: *Database Internals*; *The Data Warehouse Toolkit* chapter numbers and *Fundamentals of Data Engineering* chapter numbers; *Data Engineering Design Patterns*; ByteByteGo Vol. 2 chapter titles.
- **Streaming and Spark**: the Spark tuning and cluster-overview pages; the Kafka Design docs and Schema Registry compatibility page; the Flink windows and watermark-generation pages; the Kreps Kappa and "The Log" posts; the Flink EOS blog.
- **Distributed systems**: the Jepsen models page, raft.github.io, the Abadi PACELC paper, Kleppmann's CP/AP post, microservices.io sagas.
- **Warehouses and lakehouse**: the Snowflake persisted-results (cache) page; the Delta VLDB 2020 paper; Polaris/Unity Catalog status.
- **Semantic layer, pipelines and governance**: the dbt Semantic Layer, Cube and LookML docs; Astronomer, Dagster University and Prefect docs; Soda, ODCS, DataHub, Microsoft Fabric medallion; the Beauchemin essay; Stripe API docs; the AWS retries article body.
- **ML and AI**: the 3Blue1Brown chapter titles; Google's MLOps levels page; the Feast online/offline store pages; the OpenAI tokens help page; tiktokenizer; Alammar's posts; Karpathy's video URLs; CS224N/CS25; the Transformer Explainer; the OWASP LLM Top 10; the HF Agents Course; the RAGAS docs; MTEB.

All arXiv IDs (Vaswani, BERT, T5, RoPE, LoRA, QLoRA, DPO, InstructGPT, Chinchilla, vLLM, HNSW, RAGAS, Lost in the Middle) are stable canonical IDs that were not re-fetched.

## Conclusion

DE Academy doesn't need more topics so much as more contrast inside each lesson. Interviewers rarely ask "what is X". They ask "X vs Y, when each, and what breaks". The lessons that already exist would gain most from one standard block per lesson:
- a difference/when-to-use grid;
- three trick questions;
- a "what changed in 2025–2026" note.

That block fits the project's existing when-to-use and business-case standard. Writing the new grids should start with indexes, isolation and joins, which are the highest-frequency foundations gaps. Version-stamped facts should link to the primary doc instead of being restated, because Airflow, Kafka, Iceberg and MCP each changed interview-relevant defaults within the last 20 months and will keep changing.

The AI side is the larger strategic opportunity. The current three AI lessons begin at RAG and MCP, so learners meet vector indexes and agents before embeddings, attention or evaluation. A six-lesson AI foundations module fixes that ordering, and it can be framed as data engineering the whole way through: leakage and point-in-time joins, fine-tuning as dataset curation, RAG as an ETL pipeline with ACLs and backfills, and evals as "dbt tests for AI". This gives DE candidates a real advantage over generalists, because these are the parts of AI work where data engineering skill is what gets tested.
