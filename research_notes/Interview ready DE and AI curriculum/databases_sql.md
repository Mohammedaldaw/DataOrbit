# Database and SQL Fundamentals for Data Engineer Interviews

Researched 2026-12-16. Versions checked: PostgreSQL 19 docs ("current", released 2026-11-19), MySQL 8.4 LTS refman, SQL Server docs (ver17, updated 2026-10), CMU 15-445 Fall 2026, DDIA 2nd edition (Kleppmann and Riccomini, O'Reilly, Feb/Mar 2026).

Note for the report writer: each topic has a concept checklist (what interviewers probe, including "difference / when to use" follow-ups and trick questions) and a source list. Checklist items are standard textbook material. Items checked against a primary doc in this session cite it inline. Items without a citation are from general domain knowledge and appear under Inferences.

---

## Q0. Cross-cutting "spine" sources (use across all topics)

### Takeaway
Three spine sources cover almost all of this domain: DDIA 2e (concepts and tradeoffs), CMU 15-445 (internals), and Use The Index, Luke (practical indexing and SQL performance). Add the official docs for vendor specifics and DataLemur, StrataScratch or LeetCode for SQL drills.

### Cited Findings
- **Designing Data-Intensive Applications, 2nd ed.** (Kleppmann and Riccomini). O'Reilly lists it as February 2026; Kleppmann's site says March 2026. An audiobook is listed for July 2026. Paid. — [O'Reilly](https://www.oreilly.com/library/view/designing-data-intensive/9781098119058/); [Kleppmann blog](https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html)
  - 2e chapter numbering differs from 1e. Confirmed 2e chapters: Ch1 "Trade-Offs in Data Systems Architecture", **Ch3 data models and query languages** (relational vs document vs graph), **Ch4 "Storage and Retrieval"** (LSM, B-trees, column storage), **Ch5 "Encoding and Evolution"** (Avro, Protobuf, schema evolution), Ch6 Replication, **Ch7 "Sharding"** (renamed from "Partitioning"), **Ch8 "Transactions"**, Ch9 distributed-systems trouble, Ch10 consistency and consensus, Ch13 streaming philosophy. — [O'Reilly ch04](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch04.html), [ch05](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch05.html), [ch07](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch07.html), [ch08](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch08.html)
  - Mapping: the task brief cited "chapters 2, 3, 7", which are **1st-edition** numbers (1e Ch2 data models, Ch3 storage, Ch7 transactions). The **2e equivalents are Ch3, Ch4 and Ch8** (plus Ch5 for encoding). Use 2e numbering on the site.
- **CMU 15-445/645 Intro to Database Systems (Andy Pavlo), Fall 2026.** Free slides, notes and videos. Fall 2026 lecture videos are hosted on Panopto, not YouTube; the schedule has no YouTube links. Lectures: 01 Relational Model & Algebra, 02 Modern SQL, 03 Storage I, 04 Memory Mgmt, 05 Storage II, **06 Storage Models & Compression** (row vs column), **07 Hash Tables, 08–09 Indexes & Filters I/II**, 10 Index Concurrency Control, 11 Sorting & Aggregations, **13 Join Algorithms**, 14–15 Query Execution, **16–17 Query Planning & Optimization**, **18 Concurrency Control Theory, 19 2PL, 20 Timestamp Ordering, 21 MVCC**, 22–23 Logging and Recovery, 24 Distributed DBs. — [CMU 15-445 Fall 2026 schedule](https://15445.courses.cs.cmu.edu/fall2026/schedule.html); [course home](https://15445.courses.cs.cmu.edu/)
- **Use The Index, Luke (Markus Winand).** Free web edition of the paid book *SQL Performance Explained* (from about €9.95). Chapters: [Anatomy of an Index](https://use-the-index-luke.com/sql/anatomy), [The Where Clause](https://use-the-index-luke.com/sql/where-clause), [Testing & Scalability](https://use-the-index-luke.com/sql/testing-scalability), [The Join Operation](https://use-the-index-luke.com/sql/join), [Clustering Data](https://use-the-index-luke.com/sql/clustering) (index-only scans, index-organized/clustered tables), [Sorting & Grouping](https://use-the-index-luke.com/sql/sorting-grouping), [Partial Results](https://use-the-index-luke.com/sql/partial-results) (top-N, keyset pagination), [Insert/Delete/Update](https://use-the-index-luke.com/sql/dml) (index write cost), plus [Execution Plans](https://use-the-index-luke.com/sql/explain-plan) for Postgres, MySQL, SQL Server and Oracle, and a [Myth Directory](https://use-the-index-luke.com/sql/myth-directory). — [use-the-index-luke.com](https://use-the-index-luke.com/)
- **Mode SQL Tutorial**: mode.com/sql-tutorial now 301-redirects to ThoughtSpot (Mode was acquired). Use the new URL. — [redirect target](https://www.thoughtspot.com/sql-tutorial)

### Inferences
- Recommended spine for DE Academy lessons: DDIA 2e for the "why and tradeoffs" narrative, CMU 15-445 for the internals deep-dive, Use The Index, Luke for practical indexing and EXPLAIN, vendor docs for clustered-index specifics, and drill sites for SQL patterns.
- Other well-known sources not verified this session (check before publishing): *Database Internals* (Alex Petrov, O'Reilly 2019) Part I on B-trees and LSM; modern-sql.com (Winand, free, window functions and SQL-standard features with DB support matrices); DataLemur (datalemur.com, free SQL tutorial plus freemium questions, by Nick Singh, author of *Ace the Data Science Interview*); StrataScratch (freemium, real company questions); LeetCode "SQL 50" study plan (leetcode.com/studyplan/top-sql-50/, free tier); *SQL Antipatterns* (Karwin); Markus Winand's "Modern SQL" talks.

### Gaps
- Could not confirm the full 2e table of contents (Ch2, Ch11, Ch12 titles) or whether 2e adds a dedicated data-warehouse/columnar chapter. Kleppmann's post points to dataintensive.net. Verify before linking chapter numbers.
- Did not verify that DataLemur, StrataScratch, LeetCode and modern-sql URLs are still live in Dec 2026; they were live as of the knowledge cutoff.

---

## Q1. OLTP vs OLAP (HTAP, time-series)

### Takeaway
Interviewers want workload contrasts (point reads/writes vs large scans and aggregates), how storage layout follows the workload, and awareness of HTAP and time-series stores as hybrids.

### Cited Findings
- CMU 15-445 L06 "Storage Models & Compression" covers n-ary (row/NSM) vs decomposition (columnar/DSM) storage, the canonical OLTP vs OLAP mapping. — [CMU schedule](https://15445.courses.cs.cmu.edu/fall2026/schedule.html); [course overview](https://15445.courses.cs.cmu.edu/)
- DDIA 2e Ch4 "Storage and Retrieval" is the book treatment (1e Ch3 had "Transaction Processing or Analytics?" and "Column-Oriented Storage" sections). — [O'Reilly ch04](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch04.html)
- SQL Server offers both rowstore B+tree and columnstore indexes in one engine, a practical HTAP example ("does not apply to columnstore indexes"). — [Microsoft Learn](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/clustered-and-nonclustered-indexes-described)

### Inferences (concept checklist)
- OLTP: many short transactions, point lookups by key, normalized schema, row store, latency SLAs, high concurrency, ACID. Examples: Postgres, MySQL, SQL Server, Oracle.
- OLAP: few long queries scanning millions or billions of rows, aggregates, star/snowflake schema, columnar, compression, vectorized execution, MPP. Examples: Snowflake, BigQuery, Redshift, ClickHouse, Databricks SQL, DuckDB.
- Follow-ups: "Why not run analytics on the production DB?" (resource contention, locks, row-store scan cost; use a read replica, CDC into a warehouse, or a lakehouse). "OLTP vs OLAP data modeling?" (3NF vs dimensional). "Where does a data lake fit?"
- HTAP: one system serving both, e.g. TiDB (TiKV row plus TiFlash column replicas), SingleStore, SQL Server columnstore, AlloyDB columnar engine, Oracle In-Memory. Tradeoff: complexity and isolation of workloads. Trick question: "Is HTAP a replacement for a warehouse?" Usually not, for historical and multi-source analytics.
- Time-series stores (TimescaleDB hypertables/chunks, InfluxDB, ClickHouse MergeTree, Prometheus TSDB): append-mostly, time-partitioned, downsampling and retention policies, compression of monotonic timestamps (delta/delta-of-delta, Gorilla XOR).

### Gaps
- No primary-source HTAP survey fetched. CMU 15-721 (Advanced DB Systems) covers it but was not checked.

---

## Q2. Row vs columnar storage; Parquet, ORC, Avro, JSON/CSV; compression

### Takeaway
The core content is Parquet internals (row group > column chunk > page; footer metadata; encodings; min/max statistics, page index and bloom filters for skipping), Avro schema resolution, and the row-vs-column tradeoff.

### Cited Findings
- Parquet layout: the file starts and ends with the 4-byte magic "PAR1". Data is split into row groups, each holding one column chunk per column. File metadata (footer) sits after the data, followed by a 4-byte metadata length. "File metadata is written after the data to allow for single pass writing." Readers read the footer first to locate the column chunks they need. — [Parquet file format](https://parquet.apache.org/docs/file-format/)
- Parquet spec subpages, for deeper lesson material: [Data Pages](https://parquet.apache.org/docs/file-format/data-pages/), [Encodings](https://parquet.apache.org/docs/file-format/data-pages/encodings/), [Compression](https://parquet.apache.org/docs/file-format/data-pages/compression/), [Page Index](https://parquet.apache.org/docs/file-format/pageindex/), [Bloom Filter](https://parquet.apache.org/docs/file-format/bloomfilter/), [Metadata](https://parquet.apache.org/docs/file-format/metadata/), [Nested Encoding (Dremel rep/def levels)](https://parquet.apache.org/docs/file-format/nestedencoding/), [Nulls](https://parquet.apache.org/docs/file-format/nulls/), plus newer pages on [Variant shredding](https://parquet.apache.org/docs/file-format/types/variantshredding/), [Geospatial types](https://parquet.apache.org/docs/file-format/types/geospatial/) and [ALP encoding](https://parquet.apache.org/docs/file-format/data-pages/alpencoding/). — [Parquet docs index](https://parquet.apache.org/docs/file-format/)
- Parquet encodings:
  - PLAIN is the fallback.
  - RLE_DICTIONARY builds a per-column-chunk dictionary page plus integer indices; PLAIN_DICTIONARY is deprecated.
  - The RLE/bit-packing hybrid is used for repetition/definition levels, dictionary indices and booleans.
  - DELTA_BINARY_PACKED handles INT32 and INT64.
  - DELTA_LENGTH_BYTE_ARRAY stores lengths, then the concatenated bytes.
  - DELTA_BYTE_ARRAY uses front compression (prefix length plus suffix).
  - BYTE_STREAM_SPLIT splits value bytes into separate streams to help a later codec; it does not shrink data by itself.
  - If the dictionary grows too big, the writer "will fall back to the plain encoding".
  — [Parquet encodings](https://parquet.apache.org/docs/file-format/data-pages/encodings/)
- Avro schema resolution:
  - Fields are matched by **name**, so order can differ.
  - A writer field missing from the reader schema is ignored, so removed fields are safe.
  - A reader field missing from the writer schema takes its **default**. With no default it is an **error**, so add new fields with defaults.
  - Promotions: int→long/float/double, long→float/double, float→double, string↔bytes.
  - Aliases support renames. An enum symbol unknown to the reader falls to the reader's default.
  - Container file: magic "Obj1" and metadata holding `avro.schema` (JSON) and `avro.codec`. Blocks are separated by a 16-byte sync marker, which makes files splittable. Codecs: null and deflate are required; bzip2, snappy, xz and zstandard are optional.
  — [Avro 1.12 spec](https://avro.apache.org/docs/1.12.0/specification/)
- DDIA 2e Ch5 "Encoding and Evolution" covers forward vs backward compatibility and Avro, Protobuf and Thrift. — [O'Reilly ch05](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch05.html)

### Inferences (concept checklist)
- Row vs column: row is best for writing or reading whole records (OLTP, Avro for streaming/Kafka). Column is best for scanning a few columns over many rows: it reads less I/O, compresses better (similar values sit together) and allows vectorized execution. Columnar costs: expensive single-row updates, small-file problems, write buffering.
- Parquet interview points: row group size (commonly about 128 MB to 1 GB, matched to the block/object size), page size (about 1 MB), column pruning (projection pushdown), **predicate pushdown** using row-group min/max statistics, then the page index (column/offset index) for page-level skipping, then bloom filters for high-cardinality equality. Sorting or clustering data on filter columns makes statistics effective (Z-order, liquid clustering). Footer cost with many small files. Nested data via Dremel repetition/definition levels.
- Trick questions:
  - "Does predicate pushdown work on an unsorted high-cardinality column?" Min/max ranges overlap, so skipping is poor; bloom filters help only with equality.
  - "Why is SELECT * on Parquet slow?" It reads every column.
  - "Can you append to a Parquet file?" No; files are immutable and the footer is written last. That is why table formats (Delta, Iceberg, Hudi) exist.
- ORC: stripes (similar to row groups), row-index every 10k rows, built-in bloom filters, ACID in Hive. Parquet won broad ecosystem adoption (Spark, Iceberg/Delta defaults); ORC remains strong in Hive/Trino legacy.
- Avro vs Parquet: Avro is row-oriented with the schema embedded and evolution-friendly, good for Kafka and landing zones, and pairs with Schema Registry compatibility modes (BACKWARD, FORWARD, FULL, and the *_TRANSITIVE variants). Parquet suits analytics. Protobuf is matched by field tag numbers; Avro is matched by names.
- JSON/CSV: human-readable and universal, but no enforced schema, type ambiguity (CSV: everything is a string; quoting, embedded newlines, delimiters), verbose, slow to parse. Gzipped CSV/JSON is **not splittable**. JSON Lines is better than one JSON array.
- Compression codecs:
  - Snappy and LZ4: fast with a lower ratio; Snappy is the common Parquet default.
  - ZSTD: tunable, a good ratio at good speed; an increasingly common default.
  - GZIP: high ratio, slow, and not splittable for raw text (fine inside Parquet, because compression is per page).
  - Bzip2: splittable but very slow.
  - Key point: in columnar formats compression applies per page, so splittability depends on the container, not the codec.

### Gaps
- Did not fetch the ORC spec (orc.apache.org/specification) or the Parquet statistics/page-index page text. The statistics details in the checklist (min/max, null_count, the page index split into ColumnIndex and OffsetIndex) come from domain knowledge.

---

## Q3. Normalization (1NF–BCNF) and denormalization

### Takeaway
Expect definitions with a worked example for each normal form, the three anomalies, functional dependencies, BCNF vs 3NF, and a clear argument for when to denormalize (analytics, read-heavy, NoSQL query-first).

### Cited Findings
- Cassandra's official modeling guide makes the denormalization argument for NoSQL: there are no joins or foreign keys, data is duplicated across tables (one per query), and duplication and fast writes are traded for fast reads. — [Cassandra data modeling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html)
- CMU 15-445 L01 covers the relational model and algebra. — [CMU schedule](https://15445.courses.cs.cmu.edu/fall2026/schedule.html)

### Inferences (concept checklist)
- Functional dependency X→Y. Candidate key, superkey, prime attribute.
- Normal forms:
  - 1NF: atomic values, no repeating groups.
  - 2NF: 1NF plus no partial dependency on part of a composite key.
  - 3NF: 2NF plus no transitive dependency (non-key → non-key).
  - BCNF: for every non-trivial X→Y, X is a superkey.
  - Mention 4NF (multivalued dependencies) only briefly.
- Anomalies: update (changing data in many places), insert (can't add a fact without an unrelated fact), delete (losing a fact when deleting another).
- Trick questions:
  - "Can a table be 3NF but not BCNF?" Yes, with overlapping candidate keys. Classic example: (student, course, instructor) where instructor→course.
  - "Is a star schema normalized?" Dimensions are denormalized; facts are normalized relative to the dimensions.
  - "Snowflake vs star?"
- Deliberate denormalization: precomputed aggregates, materialized views, wide/OBT tables for BI, embedding in document DBs, duplication across query tables in Cassandra. Costs: write amplification, consistency drift, backfills. "How do you keep denormalized data consistent?" (CDC, triggers, batch rebuilds, idempotent pipelines).
- Good free sources to verify: CMU 15-445 earlier-semester "Database Design" lecture slides; Stanford "Databases" (Jennifer Widom) on edX/Stanford Online, covering relational design theory, FDs and BCNF.

### Gaps
- No authoritative normalization page was fetched this session. Recommend the Widom course or Silberschatz *Database System Concepts* Ch7 ("Relational Database Design"); URLs not verified.

---

## Q4. Indexes

### Takeaway
This is the topic where DE Academy is currently weakest. Interviewers expect B+tree mechanics, clustered vs non-clustered (and how that differs between SQL Server, InnoDB and Postgres), covering/INCLUDE and index-only scans, the leftmost-prefix rule, selectivity, partial/expression indexes, special index types (hash, bitmap, GIN, GiST, BRIN), write costs, when an index is ignored, and LSM vs B-tree.

### Cited Findings
- **SQL Server:**
  - Rowstore indexes are B+trees.
  - A clustered index "sort[s] and store[s] the data rows" by key. There is **only one per table**, because rows can be stored in only one order.
  - A table without one is a **heap**.
  - A nonclustered index is a separate structure whose entries hold a **row locator**: a RID pointer for a heap, or the **clustered index key** for a clustered table.
  - Nonkey columns can be **included** at the leaf level for "fully covered queries".
  - A PRIMARY KEY creates a clustered index by default unless one already exists (then it is nonclustered). A UNIQUE constraint creates a nonclustered index.
  - A full table scan can beat an index when the query returns a high percentage of rows.
  — [Microsoft Learn: Clustered and Nonclustered Indexes](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/clustered-and-nonclustered-indexes-described); deeper: [Index architecture and design guide](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide)
- **MySQL InnoDB:**
  - Every table has one clustered index that holds the row data. It is chosen as (1) the PRIMARY KEY, else (2) the first UNIQUE index whose key columns are all NOT NULL, else (3) a hidden **GEN_CLUST_INDEX** on a 6-byte monotonically increasing row ID.
  - Secondary index records store the index columns **plus the primary key**. A lookup is two-step: secondary index, then clustered index.
  - "If the primary key is long, the secondary indexes use more space, so it is advantageous to have a short primary key."
  — [MySQL 8.4: Clustered and Secondary Indexes](https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html)
- **PostgreSQL index types:**
  - **B-tree** (default): `< <= = >= >`, BETWEEN, IN, IS NULL, and left-anchored LIKE `'foo%'`. It can return sorted output.
  - **Hash**: `=` only; stores a 32-bit hash.
  - **GiST**: extensible (geometry, nearest-neighbor `<->`).
  - **SP-GiST**: non-balanced structures (quadtrees, k-d trees, radix trees).
  - **GIN**: inverted index for multi-valued data (arrays, jsonb, full-text).
  - **BRIN**: min/max per block range, for huge tables whose values correlate with physical order.
  - There is also a `bloom` extension.
  — [PostgreSQL 19: Index Types](https://www.postgresql.org/docs/current/indexes-types.html)
- **Index-only scans in Postgres:**
  - B-tree always supports them, GiST and SP-GiST for some operator classes, **GIN never**.
  - The query must reference only indexed columns.
  - Because Postgres stores visibility in the heap, it checks the **visibility map**. The heap is skipped only for all-visible pages, so index-only scans pay off on mostly static tables (depends on VACUUM).
  - `CREATE INDEX ... (x) INCLUDE (y)` creates covering payload columns. In a unique index, uniqueness applies only to the key columns. INCLUDE is supported by B-tree, GiST and SP-GiST.
  - Expression index plus `INCLUDE (x)` is a known trick. Partial indexes can still allow index-only scans.
  — [PostgreSQL 19: Index-Only Scans and Covering Indexes](https://www.postgresql.org/docs/current/indexes-index-only-scans.html)
- Postgres has no bitmap **index** type (not among the listed types); it builds in-memory bitmaps at execution time (Bitmap Index Scan, then Bitmap Heap Scan, with BitmapAnd/Or). Persistent bitmap indexes are an Oracle feature (and a data-warehouse feature generally). — [PostgreSQL Index Types](https://www.postgresql.org/docs/current/indexes-types.html) (absence from list); Oracle detail is domain knowledge.
- Use The Index, Luke chapter mapping:
  - [Anatomy](https://use-the-index-luke.com/sql/anatomy): leaf nodes, B-tree traversal, why "slow indexes" happen.
  - [Where Clause](https://use-the-index-luke.com/sql/where-clause): concatenated indexes and column order, functions, bind parameters, ranges, LIKE, partial indexes, obfuscated conditions.
  - [Clustering Data](https://use-the-index-luke.com/sql/clustering): index-only scan, index-organized tables (the clustered index penalty on secondary lookups).
  - [DML](https://use-the-index-luke.com/sql/dml): per-index write cost.
  — [use-the-index-luke.com](https://use-the-index-luke.com/)
- CMU 15-445 L07–L10 cover hash tables, B+trees, filters and index latching; DDIA 2e Ch4 covers LSM-trees vs B-trees. — [CMU schedule](https://15445.courses.cs.cmu.edu/fall2026/schedule.html); [DDIA 2e ch04](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch04.html)

### Inferences (concept checklist; fill the current gaps)
- **B-tree vs B+tree:** B+tree keeps values or pointers only in the leaves, with the leaves linked, which gives fast range scans. Height is about 3–4 levels for billions of rows, thanks to high fan-out.
- **Clustered vs non-clustered (the comparison grid the site lacks):**
  - SQL Server: the table *is* the clustered index (optional; else a heap). Nonclustered indexes point to the clustered key or a RID.
  - InnoDB: always clustered on the PK (implicit if none). Secondary indexes carry the PK, so a lookup costs two B-tree traversals. A wide or random PK (UUIDv4) causes page splits, fragmentation and bloated secondaries. Prefer an auto-increment or time-ordered ID (UUIDv7).
  - Postgres: always a heap. Every index is "secondary" and points to a TID (ctid). `CLUSTER` physically reorders once and is **not maintained** afterwards. BRIN relies on natural correlation.
  - Oracle: heap by default; an IOT (index-organized table) is the clustered equivalent.
  - Interview Q: "Why only one clustered index?" "What happens to secondaries when you update the clustering key?" (In InnoDB/SQL Server every secondary must be updated.) "Clustered index on a GUID: good or bad?"
- **Covering index / INCLUDE / index-only scan.** Key columns are searchable and ordered; INCLUDE columns are leaf-only payload. MySQL has no INCLUDE, but secondaries implicitly "include" the PK.
- **Composite indexes and the leftmost-prefix rule.** An index on (a,b,c) serves `a`, `a,b`, and `a,b,c` predicates, plus ORDER BY a,b. It does not serve `b` alone, except via skip scan (Oracle, MySQL 8.0.13+, and Postgres 18+ B-tree skip scan; verify the Postgres version). Column order: equality columns first, then the range column. Columns after a range condition are not used for seeking.
- **Selectivity and cardinality.** An index helps when it returns a small fraction of rows. Low-cardinality columns (gender, status) suit bitmap indexes in a warehouse or a partial index in OLTP. The optimizer relies on statistics (histograms, n_distinct, most-common values). Stale stats lead to bad plans (ANALYZE).
- **Partial / filtered indexes:** `WHERE status='pending'` (Postgres partial, SQL Server filtered). **Expression / function-based indexes:** `lower(email)`. MySQL 8 has functional key parts.
- **When indexes are NOT used (trick questions):**
  - Function or cast on the column (`WHERE YEAR(d)=2026`, implicit type conversion, `col + 1 = 5`).
  - Leading-wildcard LIKE `'%foo'`.
  - Leftmost prefix missing.
  - OR across different columns (may become a bitmap OR or a full scan).
  - Low selectivity, where a sequential scan is cheaper.
  - Small table.
  - Stale stats.
  - Collation mismatch.
  - `!=` / `NOT IN`.
  - `IS NULL` in engines that don't index NULLs: Oracle single-column B-tree indexes skip all-NULL keys, while Postgres and MySQL do index NULLs.
  - Parameter-sniffing plan reuse.
- **Write amplification and cost.** Every index slows INSERT/UPDATE/DELETE and takes space. Postgres HOT updates are possible only when no indexed column changes and the page has free space. Bulk loads: drop or disable indexes, load, rebuild.
- **Hash index:** equality only, no ranges or ordering. **Bitmap index** (Oracle, warehouses): low cardinality, fast AND/OR, bad under concurrent DML. **GIN:** jsonb `@>`, arrays, full-text. **GiST:** ranges, geometry, exclusion constraints. **BRIN:** append-only time-series tables, tiny size.
- **LSM-tree vs B-tree:**
  - LSM: memtable, WAL, immutable SSTables, compaction (size-tiered vs leveled), bloom filters per SSTable. Fast sequential writes; reads may hit many levels; space amplification and compaction stalls. Used by RocksDB, Cassandra, HBase, ScyllaDB, LevelDB.
  - B-tree: update in place, predictable reads, write amplification from page writes, better for read-heavy workloads and range scans.
  - RUM conjecture (read/update/memory tradeoff).
- Warehouse analogue: no B-trees in Snowflake or BigQuery. Pruning instead uses micro-partition or zone-map statistics plus clustering keys or partitioning. A good interview bridge: "How do you 'index' a data lake?" (partitioning, clustering/Z-order, Parquet statistics, bloom filters).

### Gaps
- Did not verify Postgres B-tree skip scan (believed added in PG18) or MySQL skip scan version numbers against docs. Mark as "verify" in lessons.
- Oracle bitmap index docs not fetched.

---

## Q5. Transactions, isolation, MVCC, locking

### Takeaway
Candidates must map anomalies to isolation levels and know that real engines deviate from the SQL standard. Postgres RR is snapshot isolation, its RU behaves like RC, and SERIALIZABLE is SSI. They should also explain MVCC vs 2PL, deadlocks, and optimistic vs pessimistic concurrency.

### Cited Findings
- PostgreSQL 19 isolation table (SQL standard vs PG): Read Uncommitted allows dirty reads "but not in PG". Read Committed allows non-repeatable reads, phantoms and serialization anomalies. Repeatable Read allows phantoms in the standard "but not in PG", and serialization anomalies remain possible. Serializable prevents all of them. — [PostgreSQL 19: Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
- Postgres treats READ UNCOMMITTED as READ COMMITTED, so dirty reads never occur. — [same](https://www.postgresql.org/docs/current/transaction-iso.html)
- Postgres REPEATABLE READ is implemented as **snapshot isolation** (snapshot taken at the first statement). Updating a row changed by a concurrent committed transaction fails with "could not serialize access due to concurrent update", and the app must retry. Before 9.1, SERIALIZABLE behaved this way. — [same](https://www.postgresql.org/docs/current/transaction-iso.html)
- Postgres SERIALIZABLE is **Serializable Snapshot Isolation (SSI)**. SIRead predicate locks never block and cannot deadlock. Conflicts abort one transaction with SQLSTATE 40001. The doc's example is a write-skew-like pattern: two transactions each SUM one class and insert into the other; under RR both commit, under SERIALIZABLE one aborts. Apps need generic retry logic. Tips: declare READ ONLY, keep transactions short; sequential scans take relation-level predicate locks. — [same](https://www.postgresql.org/docs/current/transaction-iso.html)
- CMU 15-445 L18 Concurrency Control Theory (serializability, conflict graphs), L19 Two-Phase Locking, L20 Timestamp Ordering (includes OCC), L21 MVCC, L22–23 Logging/Recovery (WAL, ARIES). — [CMU schedule](https://15445.courses.cs.cmu.edu/fall2026/schedule.html)
- DDIA 2e Ch8 "Transactions" is the canonical book treatment of weak isolation, lost updates, write skew and phantoms, plus serializability (actual serial execution, 2PL, SSI). — [O'Reilly ch08](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch08.html)

### Inferences (concept checklist)
- ACID:
  - Atomicity means all-or-nothing via undo/WAL, not concurrency.
  - Consistency means invariants, largely the application's job plus constraints.
  - Isolation means concurrency control.
  - Durability means WAL plus fsync plus replication.
  - Trick question: the "C" in ACID differs from the "C" in CAP (linearizability).
- Anomalies with concrete examples:
  - Dirty read.
  - Dirty write.
  - Non-repeatable (fuzzy) read.
  - Phantom: a new row matches the predicate.
  - Lost update: two read-modify-write cycles. Fixes: atomic `UPDATE x = x+1`, `SELECT ... FOR UPDATE`, compare-and-set/version column, or SERIALIZABLE.
  - Write skew: the on-call doctors example, where each checks "≥2 on call" and then removes themselves. Fixes: SERIALIZABLE, materializing the conflict, or FOR UPDATE on the rows read.
  - Read skew.
- Vendor defaults (commonly cited; verify): Postgres, Oracle and SQL Server default to READ COMMITTED. MySQL InnoDB defaults to REPEATABLE READ and uses next-key/gap locks to curb phantoms for locking reads. SQL Server has opt-in RCSI and SNAPSHOT isolation (row versioning in tempdb). Oracle's "SERIALIZABLE" is really snapshot isolation.
- MVCC:
  - Readers don't block writers and vice versa. Each row version has creator and deleter transaction IDs (Postgres xmin/xmax) plus a snapshot visibility rule.
  - Garbage: Postgres VACUUM, dead tuples and bloat, transaction-ID wraparound. MySQL and Oracle use undo logs.
  - Long-running transactions block cleanup.
- Locking:
  - Shared vs exclusive locks; row, page and table granularity; intention locks; lock escalation (SQL Server).
  - **2PL:** a growing phase, then a shrinking phase. **Strict 2PL** holds locks until commit; it guarantees conflict-serializability but risks deadlocks.
  - Deadlock detection via a wait-for graph (the DB kills a victim) vs prevention (wait-die, wound-wait, consistent lock ordering, timeouts).
- Optimistic vs pessimistic:
  - Optimistic (version column / ETag, validate at commit, retry): best for low contention.
  - Pessimistic (`SELECT ... FOR UPDATE`, `NOWAIT`, `SKIP LOCKED` for job queues): best for high contention.
- DE-specific follow-ups: idempotent loads, MERGE/upsert races, exactly-once vs transactions in data lakes (Delta/Iceberg optimistic concurrency with snapshot isolation on table metadata), and "what isolation do warehouses offer?"
- Extra sources to verify: Jepsen consistency models map (jepsen.io/consistency), free and authoritative; Berenson et al. "A Critique of ANSI SQL Isolation Levels" (1995), the origin of write skew and snapshot isolation; Kleppmann's Hermitage test suite (github.com/ept/hermitage), which compares isolation levels across databases.

### Gaps
- MySQL and SQL Server isolation docs not fetched this session; default levels are from domain knowledge.

---

## Q6. Joins, join algorithms, EXPLAIN, statistics

### Takeaway
Candidates need all logical join types including semi/anti joins and fan-out pitfalls, the three physical algorithms with their costs and when the optimizer picks each, and the ability to read an EXPLAIN plan (estimated vs actual rows is the key signal).

### Cited Findings
- CMU 15-445 L13 "Join Algorithms" (nested loop: simple, block, index; sort-merge; hash join: build/probe, grace/partitioned), L14–15 Query Execution, L16–17 Query Planning & Optimization (cost models, cardinality estimation, statistics/histograms). — [CMU schedule](https://15445.courses.cs.cmu.edu/fall2026/schedule.html)
- Use The Index, Luke [The Join Operation](https://use-the-index-luke.com/sql/join) covers nested loops (and the ORM N+1 problem), hash join and sort-merge from an indexing perspective. [Execution Plans](https://use-the-index-luke.com/sql/explain-plan) shows how to read plans in Postgres, MySQL, SQL Server and Oracle. — [use-the-index-luke.com](https://use-the-index-luke.com/)
- CMU L02 "Modern SQL" covers joins, aggregates, window functions and CTEs. — [CMU schedule](https://15445.courses.cs.cmu.edu/fall2026/schedule.html)

### Inferences (concept checklist)
- Logical joins:
  - INNER, LEFT/RIGHT OUTER, FULL OUTER, CROSS, SELF.
  - **Semi join** (`EXISTS` / `IN`) returns each left row at most once.
  - **Anti join** (`NOT EXISTS`, or `LEFT JOIN ... WHERE r.key IS NULL`).
  - Lateral / CROSS APPLY.
  - Equi vs non-equi / range joins (SCD2 `BETWEEN valid_from AND valid_to`).
  - As-of joins (DuckDB, Snowflake ASOF JOIN, kdb).
- Trick questions:
  - `NOT IN` with a NULL in the subquery returns zero rows. Use NOT EXISTS.
  - A filter on the right table in WHERE vs in ON for a LEFT JOIN (in WHERE it silently becomes an inner join).
  - **Fan-out / row explosion** with one-to-many joins inflates SUM/COUNT. Fix by pre-aggregating before joining or using COUNT(DISTINCT). Many-to-many causes double counting.
  - NULL keys never match in joins.
  - Duplicate keys in a dimension.
  - Row count of a LEFT JOIN ≥ the left table's count (if keys duplicate on the right).
- Physical algorithms:
  - **Nested loop:** O(N·M), or fast when the inner side has an index and the outer side is small. Supports any join predicate, including non-equi.
  - **Hash join:** builds a hash table on the smaller input and probes with the larger. Equi-joins only. Needs memory; spills to disk (grace hash). Usually best for large unsorted inputs. Blocking on build.
  - **Sort-merge:** sorts both sides, then merges. Good when inputs are already sorted (index or ORDER BY) or very large. Supports equi and some range joins.
  - Optimizer choice depends on estimated cardinalities, available indexes, sort order, memory (work_mem), and join type.
- Distributed versions (Spark): broadcast hash join (small table under a threshold, e.g. `spark.sql.autoBroadcastJoinThreshold`), shuffle hash, sort-merge (the Spark default for large-large), skew handling (salting, AQE skew join). Strong DE interview bridge.
- EXPLAIN reading:
  - Postgres: `EXPLAIN (ANALYZE, BUFFERS)`. Node types: Seq Scan, Index Scan, Index Only Scan, Bitmap Heap Scan, Nested Loop, Hash Join, Merge Join, Sort, HashAggregate. Read from inner to outer.
  - Cost = startup..total. Compare **estimated rows vs actual rows**; a large mismatch means stats or correlation problems. Watch loops, "Rows Removed by Filter", sorts spilling to disk, and "Heap Fetches" on index-only scans.
  - MySQL: `EXPLAIN FORMAT=TREE` / `EXPLAIN ANALYZE`; type (const, ref, range, index, ALL); Extra (Using index, Using filesort, Using temporary).
- Statistics: histograms, most-common values, n_distinct, correlation, extended/multivariate stats (`CREATE STATISTICS`), auto-analyze. Stale stats lead to wrong join order and wrong algorithm. Parameter sniffing in SQL Server.

### Gaps
- Postgres "Using EXPLAIN" page (postgresql.org/docs/current/using-explain.html) not fetched; recommended as a source (free, official).

---

## Q7. Window functions, CTEs, recursive CTEs

### Takeaway
Must-know areas: ranking differences (ROW_NUMBER vs RANK vs DENSE_RANK vs NTILE), frame semantics (ROWS vs RANGE vs GROUPS, the default-frame trap), LAG/LEAD, running and moving aggregates, FIRST_VALUE/LAST_VALUE pitfalls, logical evaluation order (why you can't filter on a window in WHERE; QUALIFY), CTE materialization, and recursive CTEs for hierarchies and series.

### Cited Findings
- CMU 15-445 L02 "Modern SQL" covers window functions, CTEs and recursive CTEs at the conceptual level. — [CMU schedule](https://15445.courses.cs.cmu.edu/fall2026/schedule.html)
- Mode's SQL tutorial (advanced section has window functions) moved to ThoughtSpot. — [thoughtspot.com/sql-tutorial](https://www.thoughtspot.com/sql-tutorial)

### Inferences (concept checklist)
- Ranking on values 100, 100, 90:
  - ROW_NUMBER gives 1,2,3 (arbitrary among ties unless the ORDER BY is deterministic).
  - RANK gives 1,1,3 (gaps).
  - DENSE_RANK gives 1,1,2.
  - Also PERCENT_RANK, CUME_DIST and NTILE(n).
- **Default frame trap:** with ORDER BY and no explicit frame, the frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. RANGE includes all peers (ties), so running totals "jump" on duplicate order keys. Use `ROWS` for a true row-by-row running total. LAST_VALUE then returns the current row's peer group, not the partition's last row; fix with `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.
- ROWS (physical offsets) vs RANGE (value offsets, e.g. `RANGE BETWEEN INTERVAL '7 days' PRECEDING AND CURRENT ROW` for a time-based moving average) vs GROUPS (peer groups). EXCLUDE clause.
- LAG/LEAD with offset and default (period-over-period, gaps, sessionization).
- Logical processing order: FROM/JOIN → WHERE → GROUP BY → HAVING → window functions → SELECT → DISTINCT → ORDER BY → LIMIT. So filter on windows with a subquery or CTE, or QUALIFY (Snowflake, BigQuery, Databricks, DuckDB, Teradata).
- Windowed aggregates vs GROUP BY: windows keep row granularity. Can't nest window functions directly. Named WINDOW clause.
- CTEs: readability. Materialization varies by engine (Postgres 12+ inlines non-recursive CTEs unless you write `MATERIALIZED`; others vary). CTE vs subquery vs temp table tradeoffs.
- Recursive CTEs: anchor UNION ALL recursive member, termination condition. Uses: org charts, bill of materials, graph traversal with cycle detection (`CYCLE` clause or a path array), generating date series. Trick question: an infinite loop without termination (MAXRECURSION in SQL Server).
- Recommended sources to verify: modern-sql.com pages on window functions/OVER, the FILTER clause, and WITH RECURSIVE (free, Winand); Postgres docs "Window Functions" tutorial (postgresql.org/docs/current/tutorial-window.html) and "WITH Queries" (queries-with.html); DataLemur's free SQL tutorial window-function chapters.

### Gaps
- Did not fetch modern-sql.com or the Postgres window/CTE pages this session; claims about default frames and Postgres 12 CTE inlining are from domain knowledge (well established).

---

## Q8. SQL interview patterns

### Takeaway
A finite set of patterns covers most DE SQL rounds: top-N per group, dedup, gaps and islands, sessionization, running totals and moving averages, pivot, retention/cohort, median and percentiles, self-joins, NULL semantics. Practice platforms with real company questions are the best preparation.

### Cited Findings
- Use The Index, Luke [Partial Results](https://use-the-index-luke.com/sql/partial-results) covers top-N queries, pagination with OFFSET vs keyset/seek, and window functions for pagination, which is the performance side of top-N. — [use-the-index-luke.com](https://use-the-index-luke.com/)

### Inferences (pattern checklist with canonical solution shape)
- **Top-N per group:** `ROW_NUMBER() OVER (PARTITION BY g ORDER BY x DESC)` and filter `rn <= N`. Ask about ties (RANK vs ROW_NUMBER). Alternatives: LATERAL plus LIMIT, QUALIFY.
- **Dedup:** ROW_NUMBER partitioned by the business key, ordered by updated_at DESC, keep rn=1. Contrast DISTINCT vs GROUP BY. For deletes in place, use ctid/rowid or a CTE DELETE.
- **Second-highest salary / Nth highest:** DENSE_RANK, or `MAX(salary) WHERE salary < (SELECT MAX…)`. Return NULL if none exists (a LeetCode classic).
- **Gaps and islands:** consecutive days or logins. `date - ROW_NUMBER()` gives a constant group key per island. Alternatively LAG to flag starts, then a running SUM of the flags. Variants: longest streak, consecutive seat numbers.
- **Sessionization:** LAG(ts) to compute the gap; flag a new session when the gap exceeds 30 min; take the running SUM of flags as session_id. Then compute per-session metrics.
- **Running totals and moving averages:** SUM() OVER with an explicit ROWS frame. Compare with a self-join (O(n²)).
- **Pivot / unpivot:** `SUM(CASE WHEN ... THEN ... END)` (portable), the PIVOT keyword (SQL Server, Snowflake, BigQuery), FILTER clause (Postgres).
- **Retention / cohort:** the cohort is the first activity month (MIN), joined to activity. The period index is the month difference. COUNT DISTINCT users per cohort × period, divided by cohort size. Day-N retention with a self-join on user and date + N.
- **Median / percentiles:** `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x)` (Postgres, Snowflake, SQL Server as a window); MEDIAN() in Snowflake and Oracle; APPROX_QUANTILES in BigQuery. Manual version: ROW_NUMBER asc and desc with COUNT. PERCENTILE_CONT (interpolated) vs PERCENTILE_DISC.
- **Self-joins:** employee earns more than manager, pairs of users, friend-of-friend, comparing rows to the previous row (LAG is usually better).
- **NULL semantics (trick questions):**
  - Three-valued logic. `NULL = NULL` is unknown.
  - `COUNT(*)` vs `COUNT(col)`. `AVG` ignores NULLs.
  - `NOT IN` with NULL.
  - NULLs in GROUP BY form one group.
  - NULL ordering (NULLS FIRST/LAST defaults differ by engine).
  - COALESCE vs ISNULL/IFNULL; NULLIF to avoid divide-by-zero.
  - `IS DISTINCT FROM`. UNIQUE constraints allow multiple NULLs in most engines (Postgres 15+ offers NULLS NOT DISTINCT).
  - Integer division (`1/2 = 0` in Postgres and SQL Server).
- Also common: year-over-year growth (LAG), percentage of total (`x / SUM(x) OVER ()`), histogram buckets, users who did A but not B (anti join), mutual friends, conditional aggregation, date spines to fill missing days (generate_series or a recursive CTE, then LEFT JOIN), SCD Type 2 queries, MERGE/upsert.
- Practice sources to verify (not fetched this session):
  - **DataLemur** (datalemur.com): free SQL tutorial plus about 200+ real FAANG-style questions; freemium.
  - **StrataScratch** (stratascratch.com): about 1000+ real company questions across SQL and Python, with company and difficulty filters; freemium.
  - **LeetCode Database / "SQL 50"** (leetcode.com/studyplan/top-sql-50/): free core set; premium for company tags.
  - **ThoughtSpot (ex-Mode) SQL tutorial**: free and beginner-to-advanced; good for analytics patterns.
  - **modern-sql.com**: free; standard features and engine support.
  - **Ace the Data Science Interview** (Singh and Huo): paid book with a SQL chapter.

### Gaps
- Question counts and pricing for DataLemur, StrataScratch and LeetCode were not verified for Dec 2026.

---

## Q9. NoSQL data models

### Takeaway
Candidates should explain the four families, the data-model fit and access patterns of each, and especially wide-column partition key vs clustering key design (query-first, denormalized, bounded partitions). They should justify choosing each over relational.

### Cited Findings
- Cassandra modeling:
  - **Query-first**: each query ideally reads a single table.
  - The **partition key** (first component of the primary key) is hashed to pick the node. **Clustering columns** sort rows within a partition.
  - There are no joins or foreign keys, so tables are denormalized per query.
  - Partitions should stay under roughly **100,000 values and about 100 MB**.
  - Use lightweight transactions sparingly. Materialized views are experimental (as of 4.0).
  — [Cassandra data modeling intro](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html); follow-on pages: [conceptual](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_conceptual.html), [queries](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_queries.html), [logical](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_logical.html), [physical](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_physical.html)
- DDIA 2e Ch3 (data models: relational vs document vs graph, schema-on-read vs schema-on-write) and Ch7 "Sharding" (key-range vs hash partitioning, hot spots, secondary indexes by document vs by term). — [O'Reilly ch07](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch07.html); [O'Reilly book page](https://www.oreilly.com/library/view/designing-data-intensive/9781098119058/)

### Inferences (concept checklist)
- **Key-value** (Redis, DynamoDB at its simplest, Memcached): O(1) get/put, caching, sessions, counters, rate limiters. No ad-hoc queries.
- **Document** (MongoDB, Couchbase, Firestore): nested JSON, schema-flexible, locality for whole-aggregate reads. Embed vs reference decision (1:few embed, 1:many or unbounded reference). Joins are weak ($lookup). Multi-document transactions exist in MongoDB 4.0+ but at a cost.
- **Wide-column** (Cassandra, ScyllaDB, HBase, Bigtable):
  - Cassandra: PRIMARY KEY ((partition cols), clustering cols). Range queries only on clustering columns within a partition. Filtering on non-key columns needs ALLOW FILTERING (anti-pattern) or secondary indexes/SAI. Tunable consistency (QUORUM; R + W > N). LSM storage, tombstones and their deletion pitfalls, TTLs, time-bucketing to bound partitions (e.g. `(sensor_id, day)`).
  - HBase/Bigtable: a single sorted row key, column families, row-key design to avoid hotspotting (salting, reversed timestamps, field promotion).
- **DynamoDB:** partition key plus sort key, GSIs and LSIs, single-table design, hot partitions, adaptive capacity.
- **Graph** (Neo4j/Cypher, Neptune, property graph vs RDF): many-to-many relationships, multi-hop traversal (fraud rings, recommendations, lineage). Index-free adjacency. Poor for aggregate scans.
- Also mention search (Elasticsearch/OpenSearch inverted index), time-series DBs, and vector DBs as specialized stores.
- When to choose (interview framing): start relational (Postgres) unless a specific need exists:
  - massive write throughput and linear scale with known access patterns → wide-column / DynamoDB;
  - flexible, nested, aggregate-oriented records → document;
  - relationship traversal → graph;
  - ultra-low-latency caching → KV.
  Tradeoffs: joins, ad-hoc analytics, transactions, consistency (CAP/PACELC). Polyglot persistence plus CDC into a warehouse for analytics.
- Trick questions:
  - "Design a Cassandra table for 'latest 10 messages per chat'": `PRIMARY KEY ((chat_id), sent_at) WITH CLUSTERING ORDER BY (sent_at DESC)`.
  - "Why is a monotonically increasing row key bad in HBase?" Region hotspot.
  - "Is MongoDB schemaless?" Schema-on-read; validation is still possible.
- Sources to verify: MongoDB data modeling docs (mongodb.com/docs/manual/data-modeling/), free; AWS DynamoDB best practices (docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html), free; Alex DeBrie *The DynamoDB Book*, paid; HBase reference guide "RowKey Design" (hbase.apache.org/book.html), free; Neo4j GraphAcademy, free courses.

### Gaps
- Only the Cassandra docs were fetched; MongoDB, DynamoDB, HBase and Neo4j sources are listed from domain knowledge and need URL verification.
