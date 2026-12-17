# Lesson audit: the real gap map (Phase 1, 2026-12-16)

Every lesson was read in full: steps, `deep`, `rules`, `quiz`, `interview`, the story narration and the extras (knob and sources). Each one was compared with its topic checklist in `docs/research/curriculum/Interview ready DE and AI curriculum.md`. This file replaces the report's keyword-scan gap map.

## How to read this
- **Where it goes:** `[Step]` means a new or changed animated step (lesson flow v5, one idea per step). `[Deep]` means the Deep tab. `[Interview]` means the new Interview tab (30-second answer, X vs Y table, trick questions, rules). `[Quiz]` means a new quiz question.
- **Step budget:** lessons stay at about 8 to 11 steps. Anything bigger goes to a new lesson (see the end of this file).
- **Trick questions** are written as question, then a short answer. They feed the Interview tab and the FSRS review queue in Phase 2.
- **Facts checked live on 2026-12-16** (web search): Kafka 4.4.0 shipped on 2026-10-22, so the extras' Kafka 4.4 doc links are right and the report's "4.3 is latest" is out of date. PostgreSQL 18 added B-tree skip scan; it is cost-based and pays off only when the skipped leading column has few distinct values. MCP 2026-07-28 removed the `initialize` handshake and the session id: each request carries its version and capabilities in `_meta`, and `tools/list` results are cacheable (`ttlMs`, `cacheScope`).

## Cross-cutting findings
1. **"The 30-second answer" already exists** as each lesson's `interview` string. Phase 2 reuses it, rewritten to three sentences where needed, so nothing is duplicated.
2. **Rules of thumb are mostly good.** Keep them all except where a lesson below says otherwise. Some use em dashes (indexes, lake-warehouse, distributed-processing, data-vault, governance and others); that is fine in UI text, but tidy them while editing.
3. **No lesson has an X vs Y table in a consistent place.** Many have one inside a Deep "When to use which" section. Phase 2 moves or copies the comparison into the Interview tab, and the Deep tab keeps the longer version.
4. **English-only leftovers:** file header comments still say "English + Saudi Arabic" (foundations.js, modeling.js, pipelines.js, storage.js, streaming.js, quality-ai.js, every story-*.js, narration-foundations.js), and `docs/narration-style.md` still has an Arabic section and an Arabic voice line. The RAG lesson's Deep tab says "multilingual for Arabic!". Fix each one when its file is touched in Phase 3, and fix the style guide in Phase 2.
5. **`narration-*.js` files are superseded** by `story-*.js`, which loads last and overrides them. Edit only `story-*.js`. Do not delete the old files without the owner's say-so; just stop updating them.
6. **Voice is paused:** every narration line changed in Phase 3 plays silently with subtitles until the owner says "generate".

---

# Module 1: Foundations

## de-lifecycle
**Covered well:** five stages with owners, ingestion choice by freshness (knob), raw immutability, the schema-rename failure, undercurrents, Deep tables for stages and ingestion methods. All six undercurrents are listed in Deep (the steps name four).
**Missing, must have:**
- [Interview] The six undercurrents, each mapped to one concrete interview question (security: "how do you handle PII?"; DataOps: "how do you know a pipeline broke?"; and so on).
- [Deep] Reversible vs irreversible decisions (two-way vs one-way doors) and build vs buy with total cost of ownership. Interviewers use both to test seniority.
- [Step change] The undercurrents step says four. Add architecture and software engineering to the on-screen node label so the screen and Deep agree on six.
**Nice to have:** [Deep] data mesh vs fabric belongs in lake-warehouse, not here.
**Wrong or outdated:** none.
**Trick questions:**
- "Is orchestration a stage of the lifecycle?" No, it is an undercurrent that runs under every stage.
- "Which do you design first, ingestion or serving?" Serving: start from the consumer's question and freshness need, then work backwards.
- "A SaaS tool has a connector; when would you still build a custom puller?" When the connector can't do incremental loads, misses fields you need, or its cost at your volume is higher than owning the code.

## oltp-olap
**Covered well:** workload contrast with numbers, prod-scan danger, warehouse load, the flip side (warehouse can't take orders), time-series step, Deep side-by-side, replica and HTAP follow-ups.
**Missing, must have:**
- [Interview] "Why not run analytics on prod?" as a full answer: lock and IO contention, row-store scan cost, so use a replica, CDC into a warehouse, or HTAP.
- [Deep] HTAP limits, with SQL Server columnstore as a concrete one-engine example (rowstore B-tree plus columnstore index).
- [Deep] Time-series specifics: time partitioning (chunks), retention and downsampling, delta-of-delta (Gorilla) compression.
**Nice to have:** [Deep] real-time OLAP (ClickHouse, Pinot, Druid) vs warehouse for user-facing analytics; it is one row today.
**Wrong or outdated:** the "about 0.5 s per insert" metric is fine as long as it stays labelled "about"; keep it.
**Trick questions:**
- "Does HTAP replace a warehouse?" Usually not: a warehouse still integrates many sources and years of history.
- "Is a read replica enough for analytics?" For light reporting; heavy scans still lag replication and the schema is still normalized.
- "Why not a plain Postgres table for GPS pings?" At scale you need time chunking, cheap retention drops and time-series compression.

## row-vs-column
**Covered well:** layouts, projection, compression (dictionary, RLE, delta), min/max row-group skipping, the write flip side, the sort-before-write rule, Deep Parquet tree and format table.
**Missing, must have:**
- [Step] Parquet anatomy as structure: file, row groups, column chunks, pages, footer written last and read first. One step, drawn as nested zones (today it is only a `pre` block in Deep).
- [Interview] "Can you append to a Parquet file?" (no, footer last, which is why table formats exist) and "projection vs predicate pushdown".
- [Deep] Avro schema resolution: match by field name, new reader fields need a default; Avro vs Protobuf (names vs field tags); Schema Registry BACKWARD, FORWARD, FULL.
- [Deep] Codec and splittability: gzip CSV is not splittable; compression inside Parquet is per page, so any codec is fine there. Snappy and LZ4 are fast, ZSTD balanced, GZIP dense and slow.
**Nice to have:** [Deep] page index and bloom filters as the next levels of skipping after min/max; encodings list (PLAIN, RLE_DICTIONARY with PLAIN_DICTIONARY deprecated, DELTA_BINARY_PACKED, BYTE_STREAM_SPLIT); ORC vs Parquet.
**Wrong or outdated:** none.
**Trick questions:**
- "Does predicate pushdown help on an unsorted high-cardinality column?" Barely: every row group's min/max overlaps. Sort or cluster first.
- "Is a gzipped CSV splittable?" No. Gzip inside Parquet is fine because each page is compressed on its own.
- "Which schema change is backward compatible in Avro?" Adding a field with a default.

## normalization
**Covered well:** the three anomalies with a story, 1NF to 3NF steps, the one-update payoff, join cost, deliberate denormalization, keys in Deep.
**Missing, must have:**
- [Step] BCNF with the classic 3NF-but-not-BCNF example: (student, course, instructor) where instructor determines course. One step after 3NF.
- [Deep] Functional dependencies as the formal basis ("X determines Y"), so the normal forms are stated properly.
- [Interview] "Is a star schema normalized?" (dimensions are deliberately denormalized) and when to denormalize (read-heavy marts, event payloads, NoSQL one table per query).
**Nice to have:** [Deep] Cassandra's query-first modeling as the extreme of denormalization (link to the planned NoSQL lesson).
**Wrong or outdated:** Deep says BCNF is "rarely needed beyond naming it". That undersells it; interviewers ask for the example. Replace with the example.
**Trick questions:**
- "Can a table be in 3NF but not BCNF?" Yes, with overlapping candidate keys, for example instructor determines course.
- "Is a star schema normalized?" No, its dimensions are denormalized on purpose.
- "Does normalization save disk?" Usually yes, but the real reason is that each fact lives once, so updates can't contradict.

## indexes (Phase 3 pilot)
**Covered well:** sequential scan pain, B-tree walk with numbers, composite order, write cost, three "index ignored" traps, EXPLAIN, Deep index types and warehouse note.
**Missing, must have (pilot plan, about 11 steps):**
- [Step] Clustered vs heap: in SQL Server and MySQL InnoDB the table is the clustered B-tree, sorted by the key; in Postgres the table is a heap and every index is separate. One clustered index per table because rows have one physical order.
- [Step] What a secondary index points to: InnoDB stores the primary key, so a lookup is two B-tree walks; Postgres stores a TID (ctid); SQL Server stores the clustered key, or a RID on a heap.
- [Step] Covering index and index-only scan: INCLUDE columns sit in the leaves only; the query never touches the table. Postgres caveat: pages not marked all-visible (VACUUM) still cost heap fetches.
- [Step change] Composite step: keep it, and state the leftmost-prefix rule fully, equality first, range last. Add skip scan in one clause (see Wrong).
- [Step] Partial and expression indexes: `WHERE status = 'pending'` and `lower(email)`. Shows the fix for the function trap.
- [Step change] Split "index ignored" into: function or cast on the column, leading wildcard, low selectivity. Add selectivity and statistics as the reason the planner picks a scan.
- [Interview] Vendor grid: SQL Server, MySQL InnoDB, Postgres, Oracle (table storage, what a secondary points to, consequence).
- [Interview] Random UUIDv4 primary keys in InnoDB cause page splits and bloated secondaries; prefer sequential ids or UUIDv7.
- [Deep] Index type table rewritten as a comparison: B-tree, hash (equality only), bitmap (Oracle persistent, low-cardinality warehouse filters; Postgres builds bitmaps only at run time), GIN (jsonb, arrays, full text; no index-only scans), GiST, BRIN (naturally ordered append-only data).
- [Deep] LSM-tree vs B-tree: memtable, WAL, SSTables and compaction vs update in place; why Cassandra and RocksDB write fast and read through levels. Deep and Interview only; the planned NoSQL lesson animates it.
- [Deep] Write cost detail: Postgres HOT updates happen only if no indexed column changes; bulk loads drop indexes, load, then rebuild.
**Nice to have:** [Deep] IS NULL behaviour by engine (Oracle single-column B-trees skip all-NULL keys); OR across columns; collation mismatch; SQL Server parameter sniffing.
**Wrong or outdated:** the composite step and quiz say an index on (customer_id, created_at) "can't help" a query on created_at alone. Since PostgreSQL 18 (verified), MySQL 8.0.13 and long before in Oracle, a skip scan can use it, but it pays off only when the leading column has few distinct values. customer_id has millions, so the takeaway holds; reword it to "can't help efficiently, because customer_id has millions of values".
**Trick questions:**
- "Why only one clustered index per table?" The rows can be physically sorted only one way.
- "Index on (a, b), query filters on b only?" Usually not used; a skip scan can help only when a has few distinct values.
- "Postgres index-only scan, but EXPLAIN shows heap fetches. Why?" Those pages aren't all-visible yet; VACUUM updates the visibility map.
- "Why did the planner ignore my index?" Low selectivity, stale statistics, a function or cast on the column, or a small table.
- "WHERE YEAR(order_date) = 2026 with an index on order_date?" Can't seek; rewrite as a range, or add an expression index.

## transactions-acid
**Covered well:** crash mid-transfer, atomicity, commit, consistency via CHECK, the lost-update race with both fixes, durability via WAL, the DE angle (atomic loads, WAL feeds CDC), Deep isolation table with the Postgres behaviour stated precisely, use-case table.
**Missing, must have:**
- [Interview] "Is ACID's C the same as CAP's C?" No: ACID C is invariants; CAP C is linearizability.
- [Interview] Optimistic vs pessimistic: a version column or ETag vs `SELECT ... FOR UPDATE`; `SKIP LOCKED` for job queues; which fits low vs high contention.
- [Deep] Deadlocks: wait-for graph detection; avoid with a consistent lock order and short transactions.
- [Deep] Engine defaults: Postgres, SQL Server and Oracle default to READ COMMITTED; MySQL InnoDB defaults to REPEATABLE READ with next-key locks. Mark as "check your engine's docs" (domain knowledge, not fetched).
- Move MVCC, the full anomaly grid, snapshot isolation vs SSI and write skew to the new **Isolation levels and MVCC** lesson; link to it from here.
**Nice to have:** [Deep] lakehouse transactions as optimistic concurrency on table metadata.
**Wrong or outdated:** none found.
**Trick questions:**
- "2PL vs 2PC?" Two-phase locking is a concurrency-control protocol; two-phase commit is a distributed commit protocol.
- "Does a transaction stop two requests both reading 300 and both withdrawing 200?" Not under READ COMMITTED; you need FOR UPDATE, a conditional update or a stricter level.
- "Why load a table with DELETE plus INSERT in one transaction?" Readers see the old day or the new day, never half.

## sql-joins
**Covered well:** inner vs left with the "never ordered" case, fan-out with numbers, aggregate before join, row-count test, Deep join types (semi and anti included), gotchas (NULL keys, WHERE on a LEFT JOIN).
**Missing, must have:**
- [Step] ON vs WHERE in a LEFT JOIN: a right-table filter in WHERE turns it into an inner join. It is in Deep and the quiz, but it is the most-asked trap, so it earns a step.
- [Step] Semi and anti join: EXISTS returns each customer once; NOT EXISTS for "never did X". Includes the NOT IN NULL trap.
- [Interview] As-of and range joins: SCD2 `BETWEEN valid_from AND valid_to`, ASOF JOIN in DuckDB and Snowflake.
- Physical join algorithms and EXPLAIN go to the new **Join algorithms and EXPLAIN** lesson; link to it.
**Nice to have:** [Deep] fact-to-fact joins: aggregate each to a conformed grain first.
**Wrong or outdated:** none.
**Trick questions:**
- "NOT IN (subquery) and the subquery has one NULL?" Returns zero rows; use NOT EXISTS.
- "LEFT JOIN payments ... WHERE p.method = 'card'. What happened to unpaid orders?" They vanished; move the condition to ON.
- "Revenue went up after adding a join; how do you find it?" Compare row counts before and after; a many-side table fanned out.

## window-functions
**Covered well:** events to latest state, GROUP BY contrast, ROW_NUMBER dedupe, LAG durations, running totals and RANK, Deep ranking table, QUALIFY, cost note, tie-breaker quiz.
**Missing, must have:**
- [Step] The default-frame trap: with ORDER BY and no frame clause, the frame is RANGE up to the current row, so running totals jump on ties and LAST_VALUE returns the current row's peer. Show tied days on screen.
- [Deep] ROWS vs RANGE vs GROUPS with one example each.
- [Interview] Logical evaluation order (FROM, WHERE, GROUP BY, HAVING, window, SELECT, ORDER BY) explains why WHERE can't filter a window result and why QUALIFY exists.
- [Deep] CTEs: Postgres 12+ inlines non-recursive CTEs unless marked MATERIALIZED; recursive CTEs need a termination condition and cycle detection.
**Nice to have:** the SQL patterns (gaps and islands, sessionization, retention) belong in the new **SQL interview patterns** lesson.
**Wrong or outdated:** none.
**Trick questions:**
- "Values 100, 100, 90: ROW_NUMBER, RANK, DENSE_RANK?" 1,2,3; 1,1,3; 1,1,2.
- "LAST_VALUE(x) OVER (ORDER BY day) returns the current row's value. Why?" The default frame ends at the current row; use ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.
- "Why can't I write WHERE rn = 1?" Window functions are computed after WHERE; use a subquery or QUALIFY.

## lake-warehouse
**Covered well:** warehouse strengths, non-tabular data, lake, swamp causes, lakehouse via table formats, multi-engine, real-world mix, Deep comparison and use cases, separation of storage and compute.
**Missing, must have:**
- [Interview] Data mesh: four principles (domain ownership, data as a product, self-serve platform, federated computational governance). Mesh vs fabric: an organizational model vs a metadata-driven integration technology; fabric has no vendor-neutral definition.
- [Deep] Inmon vs Kimball: enterprise 3NF warehouse feeding marts vs bus of conformed star schemas.
- [Deep] The lakehouse paper's definition: object store, open format, transactional metadata layer, performance features (CIDR 2021).
**Nice to have:** [Interview] "50-person startup, would you build a mesh?" Probably not.
**Wrong or outdated:** none.
**Trick questions:**
- "Is medallion a data modeling method?" No, it is a layering of trust; you still model gold.
- "Mesh vs fabric?" Mesh is how teams own data; fabric is integration technology driven by metadata.
- "What turns a lake into a swamp?" No transactions, no schema enforcement, no catalog or ownership.

## distributed-processing
**Covered well:** driver, partitions, narrow vs wide, shuffle, skew with AQE and salting, Deep vocabulary, broadcast, "do you even need Spark", engine choice table.
**Missing, must have:**
- [Step] Broadcast join as an animated step: the small city table copied to every executor, so the big table never shuffles (today it is only in the habit line and Deep).
- [Deep] AQE defaults (Spark 4.3 docs): coalescing post-shuffle partitions, sort-merge to broadcast or shuffled hash at run time, skew split when a partition is larger than 5 times the median and larger than 256 MB; broadcast threshold 10 MB; hint priority BROADCAST, MERGE, SHUFFLE_HASH, SHUFFLE_REPLICATE_NL.
- [Interview] repartition vs coalesce vs writer `partitionBy`; cache vs checkpoint; driver OOM from `collect()`; `spark.sql.shuffle.partitions` default 200.
- [Deep] Job, stage, task; RDD vs DataFrame vs Dataset; Catalyst and Tungsten in one line each.
**Nice to have:** [Deep] Storage Partition Join for Iceberg; unified memory model.
**Wrong or outdated:** the shuffle step's narration says "every Riyadh row must move to the same machine", but the metric says "partial sums, ~MB", and that is what Spark does for a sum: a partial aggregate on each executor before the shuffle. Reword the narration and the shuffle-step label so only partial sums move. Keep the general rule (shuffles move data by key).
**Trick questions:**
- "Modern answer to skew?" Confirm AQE is on, read task times in the Spark UI, broadcast if one side is small, salt only for aggregation skew.
- "repartition vs coalesce?" repartition shuffles to any count; coalesce merges partitions without a full shuffle, so it can only reduce.
- "Why does `collect()` crash the job?" It pulls every row to the driver's memory.

---

# Module 2: Modeling

## star-schema
**Covered well:** process, grain first with the double-count example, additive measures, dimensions, surrogate keys, star vs snowflake with join counts, conformed dimensions, Deep four steps, additivity, star vs snowflake vs OBT.
**Missing, must have:**
- [Step] Dimension patterns in one step, drawn on the star: degenerate (order number on the fact), junk (bundled flags), role-playing (order date, delivery date from one dim_date).
- [Deep] Bus matrix: processes as rows, conformed dimensions as columns.
- [Interview] Unknown-member row (key -1) instead of NULL foreign keys; fact-to-fact joins avoided by aggregating separately then joining on conformed dims.
- [Deep] Bridge tables with weighting factors for many-valued dimensions (an order with two promos).
**Nice to have:** [Deep] outrigger, mini-dimension (link to SCD Type 4).
**Wrong or outdated:** none.
**Trick questions:**
- "Order header has a delivery fee; the fact is at line grain. Where does the fee go?" Allocate it to lines or keep a separate header-grain fact; never repeat it on every line.
- "Why does Kimball prefer star over snowflake?" Fewer joins and clearer for users; columnar storage removes most of snowflaking's space saving.
- "A fact row arrives with no matching customer. What key?" The unknown-member row, never NULL.

## scd
**Covered well:** Type 1, 2, 3 with a story, facts pointing at the right version, as-of queries, loading with a hash compare, dbt snapshot with `dbt_valid_to_current`, Deep table of Types 0 to 7 with the Kimball Type 4 note.
**Missing, must have:**
- [Step] Type 6 (Type 2 rows plus a current-value column), shown on the restaurant table: report by "city then" or "city now".
- [Deep] dbt snapshot details: `hard_deletes` = ignore, invalidate or new_record (v1.9+); snapshots ignore `--full-refresh`; both strategies miss changes that happen between runs.
- [Interview] Late-arriving dimensions: look up the version valid at event time; inferred placeholder row when the dimension hasn't arrived.
- [Interview] Row explosion: Type 2 on a fast-changing attribute; fix with a mini-dimension.
**Nice to have:** [Deep] MERGE-based SCD2 SQL for warehouses without dbt.
**Wrong or outdated:** none.
**Trick questions:**
- "Does `dbt run --full-refresh` rebuild snapshots?" No, snapshots ignore it, because history can't be rebuilt from current state.
- "Joining facts to the current dimension version: what breaks?" History: October sales move to the new city.
- "The fact arrives before its new dimension version. What do you load?" An inferred member row, updated when the real one lands.

## fact-types
**Covered well:** four types with rows on screen, semi-additive balance with the wrong sum shown, Deep comparison and snapshot SQL.
**Missing, must have:**
- [Step] Non-additive measures: distinct counts and ratios. Show that daily unique customers don't sum to a weekly count; store numerator and denominator, or an HLL sketch.
- [Interview] Accumulating snapshot cost: every milestone is an update, which means MERGE work and file rewrites in a lakehouse.
**Nice to have:** [Deep] factless coverage table ("on promotion but didn't sell") query pattern.
**Wrong or outdated:** none.
**Trick questions:**
- "Can you sum daily active users to get weekly active users?" No, distinct counts are non-additive; use HLL sketches or recount.
- "Average of daily ratios vs ratio of totals?" Ratio of totals: sum(numerator)/sum(denominator).
- "Why is an accumulating snapshot expensive in a lakehouse?" Each milestone updates an existing row, so files get rewritten.

## data-vault
**Covered well:** hubs, satellites, links, a new source as a satellite, marts on top, Deep blocks and star vs vault.
**Missing, must have:**
- [Step change] Hash key vs hash diff on screen: the hash key identifies the business key; the hash diff detects attribute changes in a satellite.
- [Deep] PIT (point-in-time) and bridge tables: query-assist tables that make the vault fast to read.
- [Interview] Hash keys allow hubs, links and satellites to load in parallel (no sequence lookups); when Data Vault is overkill.
**Nice to have:** [Deep] multi-active and effectivity satellites.
**Wrong or outdated:** the hub's business key is the customer's phone number. Phone numbers change and get reused, so a reviewer would flag it. Use a customer number from the source as the business key; the phone becomes a satellite attribute.
**Trick questions:**
- "Does Data Vault replace star schemas?" No, it sits underneath them; analysts read star marts.
- "Hash key vs hash diff?" The key identifies the entity; the diff tells you whether descriptive attributes changed.
- "Why do teams say Data Vault is slow?" They skipped the information marts and queried the raw vault.

## semantic-layer
**Covered well:** three numbers for one metric, define once, change once, one big table as an output, Deep options.
**Missing, must have:**
- [Step] Ratio metric at grain: sum(numerator)/sum(denominator) at the requested grain, never an average of ratios. Show the wrong and right numbers.
- [Deep] MetricFlow concepts: semantic models (entities, dimensions, measures), metric types (simple, ratio, cumulative, derived, conversion), time spine.
- [Interview] 2026 talking point: the semantic layer as the governed interface for AI text-to-SQL agents.
- [Deep] dbt open-sourced MetricFlow under Apache 2.0 at Coalesce 2025, aligned with the Open Semantic Interchange spec (report, sourced). Whether the hosted APIs stay paid is unconfirmed, so don't claim it.
**Nice to have:** [Deep] Cube and LookML compared in one row each.
**Wrong or outdated:** the Deep metric YAML puts a rolling 30-day window into a simple metric's filter with `dateadd(..., current_date)`. MetricFlow's idiom for "in the last 30 days" is a cumulative metric with a window. Check the dbt docs and rewrite it before Phase 3 sign-off.
**Trick questions:**
- "How do you compute conversion rate by month?" Sum conversions over sum visits per month, not the average of daily rates.
- "Semantic layer vs one big table?" One definition computed at query time vs joins materialized ahead with logic copied.
- "Why give an AI agent a semantic layer instead of raw tables?" It asks for governed metrics by name instead of writing joins it can get wrong.

---

# Module 3: Pipelines

## etl-elt
**Covered well:** ETL vs ELT with the lost-detail cost, raw replay, PII trade-off, mixed reality, Deep side-by-side, reverse ETL.
**Missing, must have:**
- [Step] High-watermark with overlap as the incremental technique: `>=` plus dedup, a lookback window (dbt's example uses three days), watermark committed only after the data commit.
- [Interview] Watermark traps: tied timestamps and late-committing transactions; an auto-increment id misses updates; hard deletes are invisible.
- [Deep] EtLT (light transforms such as PII hashing in flight) and full vs incremental reconciliation.
**Nice to have:** [Interview] "Is ELT always better?" No: compliance and very high raw volume can favour ETL.
**Wrong or outdated:** none.
**Trick questions:**
- "Why `>=` and not `>` on the watermark?" Rows with the same timestamp as the last one can arrive late; `>=` plus dedup keeps them.
- "Incremental by auto-increment id: what do you miss?" Every update to an existing row.
- "When do you save the watermark?" After the data has committed, never before.

## api-ingestion
**Covered well:** full pull pain, watermark, cursor pagination, 429 and 401 handling, overlap plus dedupe, raw landing, secrets, a robust Python sketch, managed vs custom table.
**Missing, must have:**
- [Step change] Retry step: exponential backoff with full jitter, so a thousand clients don't retry in lockstep; retry only 429, 5xx and timeouts; don't retry at every layer.
- [Interview] Offset vs cursor vs keyset pagination: offset drifts and gets slower with depth; keyset needs a unique tie-breaker.
- [Deep] Webhooks: verify the HMAC signature, dedup on event id, keep a reconciliation poll. Idempotency keys for POSTs.
- [Deep] OAuth client-credentials (machine to machine) vs authorization-code (on behalf of a user).
**Nice to have:** [Deep] schema drift: land raw, `on_schema_change`, contracts.
**Wrong or outdated:** none.
**Trick questions:**
- "Why add jitter to backoff?" Without it, all clients retry at the same moments and hit the API in waves.
- "Webhooks or polling?" Both: webhooks for speed, a periodic poll to catch missed events.
- "Keyset pagination on created_at only: what breaks?" Rows with equal timestamps get skipped or repeated; add the id as a tie-breaker.

## cdc
**Covered well:** query-based blind spots, the log, Debezium events, per-key ordering in Kafka, MERGE sink, snapshot then stream, slot WAL growth, outbox in Deep.
**Missing, must have:**
- [Step] Deletes become a delete event followed by a tombstone (null value) so compacted topics drop the key. Report marks the anchor unverified: confirm in the Debezium docs before building.
- [Deep] Debezium snapshot modes (`initial` default, `when_needed`, `no_data`, others) and incremental snapshots via signals while streaming continues; pgoutput does not capture DDL.
- [Interview] Outbox vs dual write; per-key, not global, ordering; at-least-once delivery means an idempotent MERGE that keeps the max LSN per key.
- [Deep] Heartbeats to keep an idle slot's WAL position moving.
**Nice to have:** [Deep] trigger-based CDC as the third option.
**Wrong or outdated:** none.
**Trick questions:**
- "Why is dual write (DB update plus Kafka publish) unsafe?" One can succeed and the other fail; the outbox writes both in one transaction.
- "The connector was down for a weekend. What happened to Postgres?" The slot held WAL, and the disk can fill.
- "Is CDC exactly-once?" No, it is at-least-once; the sink must be idempotent.

## medallion
**Covered well:** bronze, silver, gold with rows, quarantine, events to current state, replay, privacy deletes with crypto-shredding, Deep "when not".
**Missing, must have:**
- [Interview] Medallion is "a recommended best practice but not a requirement" (Databricks docs); dbt staging, intermediate and marts is the same idea.
- [Deep] Databricks recommends not writing silver directly from ingestion; bronze holds raw values (string or VARIANT).
**Nice to have:** [Deep] where quarantine lives (silver side table) and who reviews it.
**Wrong or outdated:** Deep says "DELETE, then expire old snapshots so files are physically removed". Right for Iceberg. For Delta it is VACUUM (7-day default retention, not automatic), and with deletion vectors a REORG ... APPLY (PURGE) is also needed first. Verify the REORG step in the Delta docs, then state both formats precisely.
**Trick questions:**
- "Is medallion a modeling method?" No, it is a layering of trust; gold still needs a dimensional model.
- "Does Delta DELETE remove the data?" Not physically: old files stay until VACUUM after the retention period.
- "Small team on a warehouse: do you need three physical layers?" No: raw, staging, marts does the same job with fewer copies.

## idempotency
**Covered well:** retry duplicates with numbers, the definition, partition overwrite, MERGE, logical date vs now(), parallel backfills, Deep patterns and delivery guarantees.
**Missing, must have:**
- [Step] Spark static vs dynamic partition overwrite: static mode with an overwrite can wipe every partition; set `partitionOverwriteMode=dynamic`. Show the table emptying.
- [Interview] MERGE pitfalls: duplicate source keys cause an error or nondeterminism; full target scans; out-of-order updates need a version check.
- [Deep] Idempotent writes make overlap safe but don't prove completeness; add row-count reconciliation. Chunked, concurrency-limited backfills.
**Nice to have:** [Deep] Beauchemin's "functional data engineering" framing (URL unverified, cite by name only).
**Wrong or outdated:** none.
**Trick questions:**
- "MERGE fails with 'multiple source rows matched'. Why?" The source has duplicate keys; dedupe first.
- "Is an idempotent job automatically correct?" No; it is safe to repeat, but you still check completeness.
- "INSERT OVERWRITE in Spark wiped the table. Why?" Static partition overwrite mode; use dynamic.

## orchestration
**Covered well:** tasks and dependencies, DAG definition, parallel starts, waiting on parents, retries with backoff, quality gate, rerun failed part, Deep code and use-case table.
**Missing, must have:**
- [Step] Airflow 3 changes on screen: SubDAGs, SLAs and `execution_date` removed; datasets became Assets; `catchup` defaults to False; webserver became api-server plus dag-processor.
- [Interview] Asset-centric (Dagster software-defined assets) vs task-centric (Airflow tasks).
- [Deep] Operators vs sensors vs hooks; deferrable operators (free the worker while waiting); XCom is for small metadata; trigger rules; pools.
**Nice to have:** [Deep] Prefect: dynamic Python flows, work pools.
**Wrong or outdated:**
- Deep vocabulary lists "SLA: expected finish time; alert when missed". Airflow 3 removed SLAs and replaced them with Deadline Alerts. Also remove the `sla` tag.
- Deep says "Data-aware scheduling: dataset/asset" and the table says "Airflow datasets": Airflow 3 calls them Assets.
- The run step says the 02:00 run is "for yesterday's date" with `ds = 2026-11-22`. In Airflow 3 a bare cron uses CronTriggerTimetable with no data interval, so the logical date is the trigger time (11-23 02:00). Either show `CronDataIntervalTimetable` in the DAG code or change the screen and narration to match. Verify in the Airflow 3 upgrade guide before writing.
**Trick questions:**
- "Where did SLAs go in Airflow 3?" Removed; use Deadline Alerts.
- "Should a 2-hour Spark job run inside an Airflow worker?" No, the orchestrator triggers it on Spark or the warehouse.
- "Why do deferrable operators exist?" A sensor waiting for hours holds a worker slot; deferring hands the wait to the triggerer.

## dbt
**Covered well:** models as SELECTs, ref and the DAG, layers, tests, slim CI with `state:modified+`, incremental models, Deep layout, materializations, commands, "when not dbt".
**Missing, must have:**
- [Step] The incremental strategies on one screen: append, merge, delete+insert, insert_overwrite, microbatch (event-time batches, parallel). Note adapter differences (BigQuery has merge, insert_overwrite and microbatch only; Postgres has no insert_overwrite).
- [Step change] Incremental step: add a lookback to the `is_incremental()` filter so late rows aren't missed.
- [Deep] Unit tests (dbt 1.8+) vs data tests; model contracts; generic vs singular tests; source freshness; `--defer` for slim CI.
- [Deep] Materializations table: add `materialized_view` and `snapshot`.
**Nice to have:** [Deep] dbt Fusion engine (status not researched; leave out until checked).
**Wrong or outdated:**
- The YAML in this lesson and in data-quality uses `tests:`. Since dbt 1.8 the documented key is `data_tests:` (`tests:` still works as an alias). Switch to `data_tests:`.
- The incremental filter uses `>` max(updated_at) with no lookback, which misses late or tied rows. Fix it on screen.
**Trick questions:**
- "Incremental model with a non-unique unique_key?" Errors or duplicates.
- "How do you handle late data in an incremental model?" A lookback window, or microbatch with `lookback`.
- "Snapshot vs incremental merge?" Snapshot keeps history (SCD2); merge overwrites (SCD1).

---

# Module 4: Storage

## partitioning
**Covered well:** full-scan cost, partitions, pruning with numbers, the function trap, over-partitioning, small files and compaction, clustering inside partitions, Deep comparison and hidden partitioning.
**Missing, must have:**
- [Step] "Partitioned by date but queries filter by customer_id": pruning does nothing; cluster on customer_id. The flip side the lesson lacks.
- [Deep] Partitioning vs bucketing: folders vs a fixed number of hashed files that allow shuffle-free joins.
- [Deep] Liquid clustering (Databricks): replaces partitioning and ZORDER for new tables, keys can change without a rewrite, up to 4 keys. Snowflake clustering depth; BigQuery partition plus cluster guidance.
- [Interview] Z-order loses effectiveness beyond about 3 to 4 columns.
**Nice to have:** [Deep] small-file causes list (streaming micro-batches, over-partitioning, many writers).
**Wrong or outdated:** the clustering step says "Delta calls it Z-order". Databricks now recommends liquid clustering for new Delta tables. Say both.
**Trick questions:**
- "Table partitioned by date, queries filter by customer. Fix?" Cluster or sort by customer inside the partitions.
- "Partition by user_id for fast user lookups?" No: millions of tiny partitions; cluster or bucket instead.
- "Why does a streaming table get slow over a week?" Small files; schedule compaction.

## lakehouse
**Covered well:** why files aren't tables, metadata layer, atomic commit, snapshot isolation and OCC, CoW vs MoR, time travel, multi-engine, maintenance, Deep metadata tree and format table.
**Missing, must have:**
- [Step] Iceberg v3 deletion vectors: a bitmap of deleted row positions (Roaring bitmaps in Puffin files), replacing v2 positional delete files. One step after CoW vs MoR.
- [Deep] Catalogs: Hive, Glue, Iceberg REST spec, Polaris, Unity Catalog, Nessie (Polaris and Unity status unverified, so name them without status claims).
- [Interview] "Delta or Iceberg in 2026?" The catalog and engine ecosystem matter more than the format; Delta UniForm and IcebergCompatV3 (experimental in Delta 4.3) bridge them.
- [Deep] Iceberg v3 also adds row lineage, the variant type, geography types, nanosecond timestamps and default values; engine support varies. Hudi query types: snapshot, incremental, read-optimized.
**Nice to have:** [Deep] positional vs equality deletes; schema evolution by column id; partition evolution.
**Wrong or outdated:** the format table says Iceberg row changes are "CoW + MoR" without deletion vectors; add v3 deletion vectors.
**Trick questions:**
- "Does time travel replace backups?" No: snapshots expire and live in the same storage and account.
- "Two writers commit at once. What happens?" Optimistic concurrency: one commit wins, the other re-checks and retries.
- "What does an Iceberg v3 deletion vector replace?" Positional delete files.

## mpp-warehouse
**Covered well:** contention, separation of storage and compute, workload isolation, micro-partition pruning, scale up vs out, auto-suspend and result cache, Deep three layers and vendor table.
**Missing, must have:**
- [Step] "Why doesn't LIMIT 10 make my BigQuery query cheaper?" Bytes billed depend on columns read and partitions pruned. Show the bytes metric unchanged.
- [Deep] BigQuery internals: Dremel execution tree, slots, Capacitor columnar storage on Colossus, separate shuffle tier. Redshift distribution AUTO, EVEN, KEY, ALL and sort keys.
- [Interview] "Is a bigger warehouse more expensive?" Not if the runtime halves: credits per second scale with size.
**Nice to have:** [Deep] Snowflake's three caches (result, warehouse local disk, metadata); the report could not fetch the Snowflake page, so verify before stating durations.
**Wrong or outdated:** "you pay per second while they run": Snowflake bills per second with a 60-second minimum each time a warehouse resumes. Add the minimum.
**Trick questions:**
- "SELECT * ... LIMIT 10 in BigQuery on-demand: cheap?" No: you pay for every byte of every column read.
- "XL warehouse finishes in 10 minutes, M takes 40. Which costs more?" XL is 4 times the rate for a quarter of the time, so about the same, and you get the answer sooner.
- "Auto-suspend at 10 seconds?" Each resume bills at least 60 seconds and loses the local cache.

## replication-cap
**Covered well:** leader and replicas, lag bug, read-your-writes, failover with RPO and RTO, sync vs async, CAP with a business choice, Deep terms including PACELC, use-case table.
**Missing, must have:**
- [Step] Leaderless quorums: w + r > n with n = 3 shown; still not linearizable.
- [Deep] Consistency ladder: linearizable, sequential, causal (the strongest that stays available under partition), eventual. Serializability vs linearizability.
- [Interview] PACELC examples (Cassandra PA/EL, Spanner PC/EC); "please stop calling databases CP or AP" framing.
- [Deep] Split brain and fencing tokens; Raft majority (2f + 1 nodes survive f failures); 2PC blocking vs saga vs outbox.
**Nice to have:** [Deep] monotonic reads and consistent prefix as the other replication-lag fixes; multi-leader conflicts and why last-write-wins loses data.
**Wrong or outdated:** none.
**Trick questions:**
- "w + r > n: is the system linearizable?" No, races and sloppy quorums still allow stale reads.
- "Serializable vs linearizable?" Serializable is about transactions as if run one at a time; linearizable is about single objects reflecting the latest write in real time.
- "How many nodes does Raft need to survive two failures?" Five.

## cost-optimization
**Covered well:** visibility first, tagging, idle compute, the expensive dashboard, storage tiers, habits, Deep levers and query-history SQL.
**Missing, must have:**
- [Step change] Auto-suspend step: note the trade-off. Too short loses the warehouse cache and each resume bills a 60-second minimum; Snowflake's default when created through the UI is longer (verify the exact default in the docs before stating a number).
- [Interview] Levers by pricing model: BigQuery on-demand bills bytes scanned (first 1 TiB a month free), editions bill slot-hours; Snowflake bills credits per second; cloud services billed only above 10% of daily compute (report, secondary source; verify).
- [Deep] FinOps phases: inform, optimize, operate.
**Nice to have:** [Deep] link to pricing pages instead of quoting prices.
**Wrong or outdated:** none.
**Trick questions:**
- "Bigger warehouse equals bigger bill?" Not if runtime falls in proportion.
- "First move when the bill jumps?" Attribute cost by tag and query before changing anything.
- "Can partitioning reduce BigQuery cost?" Yes, pruned partitions aren't scanned or billed.

---

# Module 5: Streaming

## batch-stream
**Covered well:** batch strengths, streaming need, streaming costs, micro-batch, Deep table and Lambda vs Kappa.
**Missing, must have:**
- [Step change] Micro-batch step: Spark Structured Streaming micro-batches can run as low as about 100 ms with exactly-once; continuous mode reaches about 1 ms but only at-least-once; newer Spark adds a Real-time Mode. Verify the Real-time Mode version in the Spark 4.3 docs.
- [Interview] Kappa reprocessing by replaying the log (tiered storage makes long replays cheap); a decision table "what does a delay cost?".
**Nice to have:** [Deep] lakehouse streaming tables as the modern Lambda replacement.
**Wrong or outdated:** the narration and screen say micro-batch means "every one to five minutes". Spark triggers can be far shorter. Reword to "seconds or less, depending on the trigger".
**Trick questions:**
- "Lambda vs Kappa?" Two code paths (batch plus speed) vs one streaming path that reprocesses by replay.
- "Is Spark Structured Streaming real streaming?" By default it is micro-batch with exactly-once; continuous and real-time modes trade guarantees for lower latency.
- "When is streaming the wrong choice?" When nobody acts on the data faster than the next batch.

## kafka
**Covered well:** log vs queue, partitions, keys, per-partition ordering, consumer groups, offsets, rebalance, many groups, Deep vocabulary, settings with idempotence defaults and share groups.
**Missing, must have:**
- [Step] Durability math: replication factor 3, `acks=all`, `min.insync.replicas=2`, so one broker can fail without losing confirmed writes; with two down, producers get errors instead of silent loss.
- [Deep] Kafka 4.0 removed ZooKeeper; Kafka runs KRaft-only (true in 4.4). KIP-848 broker-side rebalance protocol is GA (`group.protocol=consumer`).
- [Interview] Adding partitions breaks the key-to-partition mapping; consumers beyond the partition count sit idle (classic groups); log compaction keeps the latest value per key, tombstones delete.
- [Deep] Eager vs cooperative vs static membership; Connect, SMTs and dead-letter queues; KStream vs KTable.
**Nice to have:** [Deep] tiered storage; share groups status in 4.4 (verify GA before claiming).
**Wrong or outdated:** none. Extras' Kafka 4.4 links are correct (4.4.0 released 2026-10-22).
**Trick questions:**
- "Does Kafka still need ZooKeeper?" No; since 4.0 it is KRaft-only.
- "You add partitions to a keyed topic. What breaks?" Keys map to different partitions, so per-key order breaks across the change.
- "RF=3, min.insync.replicas=2, acks=all, two brokers down?" Writes fail with not-enough-replicas instead of being acknowledged unsafely.

## windows-watermarks
**Covered well:** windows (tumbling, sliding, session), event vs processing time, watermarks with allowed lateness, side output, checkpoints, Deep Flink SQL.
**Missing, must have:**
- [Step] The idle-partition stall: a multi-input operator takes the minimum watermark, so one silent partition freezes every window. Fix: idleness timeout (`withIdleness`).
- [Interview] Spark `withWatermark` in append mode emits a window only after the watermark passes, so results arrive late by design.
- [Deep] State TTL and unbounded state growth; stream-stream joins need watermarks on both sides; aligned vs unaligned checkpoints; savepoints for upgrades.
**Nice to have:** [Deep] allowed lateness vs watermark delay (Flink has both).
**Wrong or outdated:** the checkpoint step says after a restore "no event lost, none counted twice". That holds for Flink's state and for transactional sinks; a plain dashboard sink can receive a window result twice. Add "inside Flink" or show a transactional sink.
**Trick questions:**
- "All windows stopped closing but data still flows. Why?" One idle partition is holding the minimum watermark back.
- "Watermark delay of 30 s: is anything later than that lost?" It goes to allowed lateness or a side output if configured; otherwise it is dropped.
- "Why does Spark append mode show results late?" A window is emitted only once the watermark passes its end.

## delivery-semantics
**Covered well:** at-most-once and at-least-once with money on screen, idempotent consumer in the same transaction, idempotent producer, engine exactly-once and its limit, Deep tables.
**Missing, must have:**
- [Step] The formula on screen: exactly-once = replayable source + checkpointed state + idempotent or transactional sink.
- [Interview] Kafka transactions: `transactional.id` fences zombie producers; consumers must use `read_committed` to skip aborted data.
- [Deep] Dedup within a watermark window for streams without a unique-key table.
**Nice to have:** none.
**Wrong or outdated:** none.
**Trick questions:**
- "Does Kafka exactly-once cover writes to Postgres?" No; the external write needs its own idempotency.
- "What is a zombie producer?" An old instance that wakes up after a new one took over; transactional.id fencing rejects it.
- "Consumers see records from aborted transactions. Why?" They use the default `read_uncommitted`.

---

# Module 6: Quality and AI

## data-quality
**Covered well:** why bad data is worse, checks after every load, block vs warn, quarantine, volume anomaly, contracts, Deep checks, response table, tools.
**Missing, must have:**
- [Step] Test vs monitor: tests catch known failures you wrote rules for; monitors catch unknown ones (freshness, volume, schema, distribution, lineage as the observability pillars).
- [Deep] Producer-owned contracts and the emerging ODCS spec (URL unverified, name only); data SLOs.
- [Deep] Tool names current: Great Expectations is now GX Core (1.x); 0.18 is legacy.
**Nice to have:** [Deep] Lakeflow expectations, Deequ in one row each.
**Wrong or outdated:** the lesson calls completeness, uniqueness, validity, consistency, timeliness and volume "six dimensions of quality". The usual six dimensions (DAMA UK) include **accuracy**, not volume; volume is an observability signal. Replace volume with accuracy in the dimensions step and keep volume in the anomaly step as a monitor.
**Trick questions:**
- "Test vs monitor?" Tests catch the failures you predicted; monitors catch the ones you didn't.
- "Every row passes every rule, but revenue is down 90%. Which check catches it?" A volume or distribution monitor.
- "Who should own a data contract?" The producing team, enforced in their CI.

## governance-security
**Covered well:** PII risk under PDPL, classification, roles, dynamic masking, row-level security, encryption and audit, residency, retention, Deep controls and a masking policy.
**Missing, must have:**
- [Step] Masking vs encryption vs tokenization on the same phone number, side by side.
- [Interview] Pseudonymized data is still personal data; an unsalted hash of an email is reversible by guessing, so use HMAC with a secret or tokenization.
- [Deep] RBAC vs ABAC: Unity Catalog ABAC policies on governed tags are Databricks' recommended approach at scale; row filters and column masks are SQL UDFs.
- [Deep] Crypto-shredding and the right-to-be-forgotten steps in a lake (link to medallion). Delta deleted rows remain in old files until VACUUM (7-day default, not automatic). OpenLineage model: dataset, job, run with facets; table vs column lineage.
**Nice to have:** [Deep] envelope encryption.
**Wrong or outdated:** none.
**Trick questions:**
- "Is a SHA-256 of an email anonymous?" No, anyone with a list of emails can hash and match; it is pseudonymous at best.
- "How do you delete a customer from Kafka for GDPR?" Compacted topic plus a tombstone, short retention, or crypto-shredding.
- "Masking vs tokenization?" Masking hides on read; tokenization replaces the value with a token you can reverse only through a vault.

## mcp-ai
**Covered well:** the context gap, MCP client and server, discovery, an incident investigation across three servers, guardrails with prompt injection, Deep blocks, "when not".
**Missing, must have:**
- [Step change] Discovery step: under the 2026-07-28 spec there is no session handshake. Each request carries its protocol version and capabilities in `_meta`, and `tools/list` results are cacheable (`ttlMs`). Rewrite "when a session starts" accordingly (verified live).
- [Interview] Tool calling vs MCP: tool calling is a model-API feature; MCP is a client-server protocol that exposes tools, resources and prompts to any host.
- [Interview] Workflows vs agents (predefined code paths vs model-directed), and "start with the simplest thing that works" (Anthropic, Building effective agents).
- [Deep] 2026-07-28 also deprecates Roots, Sampling and Logging and adds issuer validation against OAuth mix-up attacks.
**Nice to have:** [Deep] OWASP LLM Top 10 items most relevant to data agents.
**Wrong or outdated:** "When a session starts, the client asks each server which tools it offers" (steps, story and narration files): outdated since the 2026-07-28 spec removed the initialize handshake and session id.
**Trick questions:**
- "Does MCP 2026-07-28 still have sessions?" No, the core is stateless; each request carries version and capabilities.
- "Tool calling vs MCP?" One is how a model asks to call a function; the other is the protocol that serves those functions from any system to any host.
- "How do you stop prompt injection from table data?" Data never grants permissions: least-privilege credentials and human approval for writes.

## ai-workflow
**Covered well:** fast-and-wrong trap, context, plan first, tests as the contract, review, best uses, hard rules, Deep prompt and checklist.
**Missing, must have:**
- [Interview] Reproducibility in pipelines that call an LLM: temperature 0 and JSON-schema structured output; still validate every row.
- [Deep] Token cost for LLM enrichment jobs: count tokens, use batch APIs for offline work.
- [Deep] Validating AI-generated SQL: run EXPLAIN, compare row counts, reconcile totals.
**Nice to have:** none.
**Wrong or outdated:** none.
**Trick questions:**
- "Temperature 0 makes an LLM deterministic?" Mostly, not guaranteed; validate outputs with a schema.
- "When is an LLM the wrong tool in a pipeline?" When a deterministic rule or SQL can do the job.
- "Who owns AI-written SQL in production?" You do; review and tests decide.

## ai-data-pipelines
**Covered well:** RAG need, ingest and PII stripping, chunking, embeddings and store, retrieval, freshness and permissions, evaluation, Deep pipeline and "when RAG vs not".
**Missing, must have:**
- [Step] Hybrid retrieval and reranking: BM25 for exact terms (SKUs, error codes) plus vectors, then a cross-encoder reranker. Anthropic's Contextual Retrieval numbers: baseline top-20 failure 5.7%; contextual embeddings cut failures 35%, adding contextual BM25 49%, adding reranking 67%.
- [Deep] Vector index trade-offs: HNSW (fast, high recall, memory-heavy, incremental), IVF (clustered, needs training and rebuilds), PQ (compression); pgvector HNSW needs no training, IVFFlat must be rebuilt as data drifts.
- [Interview] ACL enforcement at retrieval, never in the prompt; pre-filter vs post-filter; blue-green re-index when the embedding model changes.
- [Deep] Retrieval metrics (recall@k, MRR, nDCG) vs generation metrics (faithfulness, context precision and recall).
**Nice to have:** [Deep] bi-encoder vs cross-encoder in one line.
**Wrong or outdated:** Deep says "Model choice (multilingual for Arabic!)". English-only rule: reword to "a multilingual model if your documents are multilingual".
**Trick questions:**
- "Vector search can't find error code E-4012. Why?" Embeddings blur exact tokens; add BM25 hybrid search.
- "Where do you enforce document permissions in RAG?" In the retrieval filter, never in the prompt.
- "You switched embedding models. Can old and new vectors live in one index?" No; re-embed everything into a new index and swap.

---

# Final list of new lessons, confirmed against the audit

All 12 lessons from the report are confirmed. In each case the audit found the topic either missing or too big to fit in an existing lesson without breaking the step budget:

| New lesson | Module | Why it can't live in an existing lesson |
|---|---|---|
| SQL interview patterns | foundations | window-functions covers ROW_NUMBER, LAG, RANK; gaps and islands, sessionization, retention, median, NULL traps and date spines are a full lesson |
| Join algorithms and EXPLAIN | foundations | sql-joins is logical only; nested loop, hash and sort-merge plus reading a plan (estimated vs actual rows) need their own animated steps |
| Isolation levels and MVCC | foundations | transactions-acid has one Deep table; the anomaly grid, snapshot isolation vs SSI, write skew, MVCC versions and VACUUM need about 9 steps |
| NoSQL data models | storage | nothing covers key-value, document, wide-column (partition and clustering keys) or graph; also the home for the LSM-tree animation |
| Data system design | new "interviews" module | a cross-cutting format (requirements, back-of-envelope math, architecture, deep dives, failure modes); fits no single topic |
| ML basics and metrics | new "AI foundations" module | no ML basics anywhere; leakage and time-based splits are the DE angle |
| Feature stores and MLOps | AI foundations | ai-data-pipelines mentions feature stores in one bullet; point-in-time joins and training-serving skew need steps |
| Embeddings and vector search | AI foundations | RAG uses embeddings without explaining them; HNSW and IVF need animation |
| Transformers, attention, tokenization | AI foundations | not covered |
| LLM training (pretraining, SFT, RLHF vs DPO, LoRA) | AI foundations | not covered |
| Inference and prompting (KV cache, prefill vs decode, sampling, prompt vs RAG vs fine-tune) | AI foundations | not covered |
| LLM evaluation | AI foundations | ai-data-pipelines has one evaluation step; judge validation with TPR and TNR, golden sets and offline vs online evals are a full lesson |

**Order inside AI foundations:** ML basics, embeddings and vector search, transformers, LLM training, inference and prompting, feature stores and MLOps, LLM evaluation. That way the existing RAG and MCP lessons (quality module) come after their foundations. Phase 4 should link them in the concept map.

**Not added:** no further lessons. Raft and consensus stay in replication-cap Deep (senior material). Kafka durability goes in the kafka lesson, Parquet internals in row-vs-column and Airflow 3 in orchestration.
