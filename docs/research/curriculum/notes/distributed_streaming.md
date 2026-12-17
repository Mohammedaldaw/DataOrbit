# Distributed Processing, Distributed Systems, Streaming and Data System Design: interview concepts and best sources (as of Dec 2026)

How to read the source tags:
- **[V]**: I fetched the page or saw it in search results during this session (Dec 2026).
- **[S]**: a standard, long-lived URL from my background knowledge that I did not fetch this session. Check it before publishing.

The concept checklists are what interviewers expect. Each item is anchored to the primary doc or book that covers it. Wording in the checklists is my own synthesis, not quotes.

---

## Q1. Spark / distributed processing: what must a candidate know, and where to learn it?

### Takeaway
Interviewers check two things. First, can you explain the execution model: driver, executors, DAG, stages, tasks, and shuffle boundaries. Second, can you tune it: partitions, skew, join strategy, AQE, caching and memory. Current Spark (4.x, docs at 4.3.0) turns AQE on by default and handles skew in sort-merge joins automatically. A modern answer starts with "check AQE first" before reaching for manual salting.

### Concept checklist (interview-level)
**Architecture**
- Driver (SparkContext/SparkSession, builds the DAG, schedules tasks) vs executors (JVMs that run tasks and hold cached blocks). Cluster manager: YARN, Kubernetes, standalone. Client vs cluster deploy mode.
- Job → stages (split at shuffle boundaries) → tasks (one task per partition per stage). The DAG scheduler builds the stages and the task scheduler launches the tasks.
- Lazy evaluation: transformations build a logical plan and nothing runs until an action (count, collect, write). Why it matters: whole-plan optimization and pipelining.
- RDD vs DataFrame vs Dataset:
  - RDD: low-level, no schema, no Catalyst optimization.
  - DataFrame: schema'd, optimized by Catalyst, runs through Tungsten.
  - Dataset: typed, Scala/Java only.
  - Follow-up: "When would you still use an RDD?" Answer: custom low-level partitioning or unstructured data, and rarely otherwise.
- Catalyst: analysis → logical optimization (predicate pushdown, column pruning, constant folding) → physical planning (cost-based) → code generation. Tungsten: off-heap binary memory format, cache-aware layout, whole-stage codegen. Know how to read `explain()` output: Exchange = shuffle, BroadcastHashJoin, SortMergeJoin.

**Transformations and shuffle**
- Narrow (map, filter, union; each child partition depends on one parent partition) vs wide (groupByKey, reduceByKey, join, distinct, repartition; needs a shuffle).
- Shuffle costs: disk I/O, serialization, network, a stage boundary, and spill. `reduceByKey` beats `groupByKey` because it combines map-side.
- `spark.sql.shuffle.partitions` defaults to 200. Interviewers ask why that is often wrong and how AQE coalescing fixes it.
- `repartition(n)` vs `coalesce(n)`:
  - `repartition`: full shuffle, can increase or decrease the partition count, even distribution.
  - `coalesce`: no shuffle, can only decrease, may leave partitions uneven.
  - `repartition(col)`: partitions by hash of the column.
  - Writer-side `partitionBy` is a different thing: it sets the directory layout on disk.
- Small-files problem on write, and how to control output file count and size.

**Joins**
- Broadcast hash join: the small side is shipped to every executor and there is no shuffle. Auto threshold `spark.sql.autoBroadcastJoinThreshold` = 10 MB (-1 disables). Driver memory limits and broadcast timeouts (300 s) cause failures.
- Sort-merge join: the default for large-large equi-joins. Both sides shuffle and sort.
- Shuffled hash join: both sides shuffle, then the smaller side is hashed per partition.
- Broadcast nested loop and cartesian: used for non-equi joins.
- Hints and their priority: BROADCAST > MERGE > SHUFFLE_HASH > SHUFFLE_REPLICATE_NL.
- Bucketing / Storage Partition Join: a pre-partitioned layout (e.g. Iceberg) lets the join skip the shuffle.

**Skew**
- Symptoms: one or a few long-running tasks in the Spark UI, spill, executor OOM.
- Causes: hot keys, null keys, a skewed partition column.
- Fixes, in order:
  1. AQE skew join (splits skewed partitions).
  2. Broadcast the small side.
  3. Filter or handle null keys separately.
  4. Salting: add a random suffix to the hot key, replicate the other side N times, aggregate in two phases.
  5. Isolate the hot keys and process them separately.

**AQE (Adaptive Query Execution)**
- Re-plans at stage boundaries using runtime statistics. Three features:
  1. Coalesces post-shuffle partitions.
  2. Converts sort-merge join to broadcast or shuffled hash join at runtime.
  3. Splits skewed partitions in a skew join.
- On by default.

**Caching and persistence**
- `cache()` = `persist(MEMORY_AND_DISK)` for DataFrames. Know the storage levels (MEMORY_ONLY, DISK_ONLY, _SER, replicated `_2`).
- When to cache: a DataFrame reused across several actions, or iterative ML.
- When not to: data used once, or memory pressure. `unpersist()` when done.
- Checkpointing truncates lineage; caching does not.

**Memory and tuning**
- Unified memory model: execution and storage share `spark.memory.fraction`, with user memory and reserved memory outside it. Executor memoryOverhead covers off-heap and Python memory.
- Executor sizing trade-off: fat vs thin executors, about 5 cores per executor as a rule of thumb.
- Dynamic allocation.
- Serialization: Kryo vs Java.
- File formats and pushdown: Parquet/ORC predicate and projection pushdown, partition pruning.
- Python UDFs vs built-in functions vs Pandas/Arrow UDFs.
- Spill, GC, and OOM in driver vs executor (`collect()` on big data → driver OOM).

**MapReduce basics**
- Map → shuffle/sort → reduce, plus combiners and the partitioner.
- Why Spark is faster: in-memory between stages, DAG instead of a chain of separate MR jobs, lazy whole-plan optimization.
- Fault tolerance through lineage recomputation (Spark) vs materializing intermediate output to HDFS (MR).

**Trick and follow-up questions**
- "Is `count()` a transformation?" No, it is an action.
- "Does `coalesce(1)` shuffle?" No, but it pushes all upstream work onto one task.
- "Why did my job have 200 tiny output files?"
- "Broadcast join OOM'd. Why?" The size estimate was wrong, or the table got bigger.
- "groupByKey vs reduceByKey."
- "How many tasks will this stage have?" One per partition.
- "What happens when an executor dies mid-stage?" Its tasks are retried and lost shuffle files are recomputed from lineage.

### Cited findings
- Spark docs are at 4.3.0 (current "latest"). AQE is controlled by `spark.sql.adaptive.enabled` (default true). Its sub-features are coalescing post-shuffle partitions (advisory partition size 64 MB, initialPartitionNum defaults to `spark.sql.shuffle.partitions`=200), converting sort-merge to broadcast join, converting sort-merge to shuffled hash join, and skew join optimization. A partition counts as skewed when it is larger than 5x the median and larger than 256 MB. — [V] [Spark SQL Performance Tuning (latest, 4.3.0)](https://spark.apache.org/docs/latest/sql-performance-tuning)
- Join hints are BROADCAST, MERGE, SHUFFLE_HASH and SHUFFLE_REPLICATE_NL, with priority BROADCAST > MERGE > SHUFFLE_HASH > SHUFFLE_REPLICATE_NL. Spark does not guarantee a hinted strategy. `autoBroadcastJoinThreshold` = 10 MB (-1 disables). `broadcastTimeout` = 300 s. — [V] [Spark SQL Performance Tuning](https://spark.apache.org/docs/latest/sql-performance-tuning)
- Storage Partition Join avoids shuffles by using the existing layout of compatible V2 sources (e.g. Iceberg). It generalizes bucket joins, and when it applies the plan shows no Exchange before the join. — [V] [Spark SQL Performance Tuning](https://spark.apache.org/docs/latest/sql-performance-tuning)
- Caching: `dataFrame.cache()` / `spark.catalog.cacheTable`, `unpersist()`. In-memory columnar storage is compressed with batchSize 10000. — [V] [Spark SQL Performance Tuning](https://spark.apache.org/docs/latest/sql-performance-tuning)
- Databricks recommends relying on AQE skew-join handling rather than the manual skew hint. A skew-handled join shows `SortMergeJoin` with `isSkew=true` in the plan. — [V] [Databricks AQE docs](https://docs.databricks.com/optimizations/aqe)
- MIT 6.5840 opens with the MapReduce paper (2004) as lecture 1, and Lab 1 is implementing MapReduce. — [V] [MIT 6.5840 Spring 2026 schedule](https://pdos.csail.mit.edu/6.824/schedule.html)

### Best sources (Spark)
| Source | URL | Why | Cost |
|---|---|---|---|
| Spark SQL Performance Tuning (official) | https://spark.apache.org/docs/latest/sql-performance-tuning [V] | Authoritative AQE, join hints, broadcast and SPJ configs with current defaults | Free |
| Spark Tuning Guide (memory, serialization, GC) | https://spark.apache.org/docs/latest/tuning.html [S] | Memory model, Kryo, GC, level of parallelism | Free |
| Spark Cluster Mode Overview | https://spark.apache.org/docs/latest/cluster-overview.html [S] | Canonical driver/executor/cluster-manager glossary (job, stage, task) | Free |
| *Learning Spark, 2nd ed.* (Damji, Wenig, Das, Lee; O'Reilly 2020) | https://www.oreilly.com/library/view/learning-spark-2nd/9781492050032/ [S] | Ch.2–3 (concepts and Structured APIs), Ch.3 Catalyst, Ch.7 "Optimizing and Tuning Spark" (caching, join strategies, Spark UI), Ch.8 Structured Streaming. Databricks has historically given away a free PDF | Paid (free e-book via Databricks has been offered) |
| Databricks AQE / performance docs | https://docs.databricks.com/optimizations/aqe [V] | Practitioner explanation of AQE behavior and how to read plans | Free |
| Original MapReduce paper (Dean & Ghemawat, 2004) | via MIT 6.5840 schedule https://pdos.csail.mit.edu/6.824/schedule.html [V] | Interview staple for "explain MapReduce" | Free |

### Inferences
- The default AQE behavior (on, with skew split) changes the "how do you fix skew" answer. Strong candidates say: "first confirm AQE is on and look at the Spark UI task-time distribution. Then broadcast if possible. Salt only for aggregations, or when AQE can't split the skew (e.g. groupBy skew rather than join skew)."
- SPJ / bucketing with Iceberg is an emerging "senior" follow-up: how to avoid a shuffle entirely.

### Gaps
- I did not fetch the Spark tuning.html or cluster-overview pages, or the Learning Spark ToC, this session. The chapter pointers are from background knowledge.
- No authoritative published list of "most-asked Spark interview questions" exists. The checklist is a synthesis.

---

## Q2. Replication, consistency, CAP/PACELC, sharding, consensus, distributed transactions

### Takeaway
This is DDIA territory. The 2nd edition (Kleppmann and Riccomini, O'Reilly, early 2026) has been renumbered: replication is Ch.6, "problems in distributed systems" is Ch.8 per O'Reilly previews, consistency and consensus is Ch.10, batch is Ch.11 and stream is Ch.12. MIT 6.5840 (Spring 2026) is the best free deep course: Raft, linearizability, ZooKeeper, Spanner, distributed transactions. Jepsen is the reference for consistency-model precision.

### Concept checklist
**Replication**
- **Single-leader (leader-follower):**
  - Synchronous vs asynchronous vs semi-synchronous followers.
  - Adding followers from a snapshot plus the log position.
  - Failover issues: split brain, lost writes on async promotion, choosing the timeout.
  - Replication log types: statement-based, WAL shipping, logical (row-based), trigger-based. CDC builds on the logical log.
- **Replication lag anomalies and fixes:**
  - Read-your-writes (read-after-write): read from the leader for the user's own recent data, or track a timestamp/LSN.
  - Monotonic reads: stick each user to one replica.
  - Consistent prefix reads: an issue in sharded systems.
- **Multi-leader:**
  - Use cases: multi-datacenter, offline clients, collaborative editing.
  - Write conflicts and resolution: last-write-wins (data loss!), merge, CRDTs, application-level resolution.
  - Topologies: circular, star, all-to-all.
- **Leaderless (Dynamo-style: Cassandra, Riak, DynamoDB lineage):**
  - Quorums w + r > n (e.g. n=3, w=2, r=2).
  - Read repair and anti-entropy.
  - Sloppy quorums and hinted handoff.
  - Why w + r > n still isn't linearizable (concurrent writes, failed partial writes, clock-based LWW).
  - Detecting concurrent writes: version vectors.

**Consistency models (know the ladder)**
- **Linearizability (strong):** behaves like a single copy, with a real-time recency guarantee. Needed for leader election, locks, and uniqueness constraints. Cost: unavailable under partition, plus latency.
- **Serializability vs linearizability:** the classic trick question.
  - Serializability is a transaction isolation property: some serial order exists.
  - Linearizability is a recency guarantee on single objects.
  - Strict serializability is both.
- **Sequential consistency, causal consistency** (preserves happens-before; the strongest model that stays available under partition), **eventual consistency**.
- **Session guarantees:** read-your-writes, monotonic reads, monotonic writes, writes-follow-reads.

**CAP and PACELC**
- CAP: during a network Partition, choose Consistency (linearizability) or Availability.
- Common misconception: "pick 2 of 3." Partitions aren't optional, so CAP is really C vs A *during* a partition.
- Kleppmann's critique: CAP is too narrow to be useful for design.
- PACELC: if Partition → A vs C; Else → Latency vs Consistency.
  - Examples: Dynamo/Cassandra = PA/EL; Spanner/HBase-style = PC/EC.
  - Be ready to classify a system and to explain why tunable consistency blurs the label.

**Sharding / partitioning**
- **Key-range sharding:** good for range scans, risks hot spots (e.g. a timestamp key).
- **Hash sharding:** even spread, loses range queries.
- **Hash mod N:** bad because changing N moves almost every key.
- **Consistent hashing:** a ring with virtual nodes, so only about 1/N of keys move when a node is added.
- Fixed number of partitions (Kafka, Elasticsearch, Riak) vs dynamic splitting (HBase, Bigtable).
- **Hot spots / celebrity problem:** add a random prefix to hot keys (salting, as in Spark) at the cost of fan-out reads.
- **Secondary indexes:** local/document-partitioned (scatter-gather reads) vs global/term-partitioned (async index updates).
- **Request routing:** client-aware, routing tier, or any node + gossip. Coordination via ZooKeeper/etcd or built-in consensus (e.g. Kafka KRaft).
- Partitioning vs replication: the two are orthogonal and combined.

**Trouble with distributed systems**
- Unreliable networks, timeouts, partial failure.
- Unreliable clocks: time-of-day vs monotonic clocks, clock skew breaks last-write-wins.
- Process pauses (GC) and why leases need **fencing tokens**.
- Byzantine vs crash-stop vs crash-recovery fault models.

**Consensus**
- Problems consensus solves: leader election, atomic commit, total order broadcast, uniqueness/locks.
- Equivalence: linearizable compare-and-set = total order broadcast = consensus.
- FLP impossibility, at a high level.
- **Raft:** leader election with terms and randomized timeouts, log replication, commit on majority acknowledgement, safety (a leader must have all committed entries).
- Paxos: know the name and that Raft was designed for understandability.
- Quorum math: 2f+1 nodes tolerate f failures, which is why clusters have odd node counts (3 or 5).
- ZooKeeper / etcd as consensus-as-a-service.
- Kafka moved from ZooKeeper to KRaft, its own Raft-based metadata quorum.

**Distributed transactions**
- **Two-phase commit (2PC):**
  - Prepare/vote, then commit/abort, run by a coordinator.
  - Blocking problem: if the coordinator dies after prepare, participants are stuck "in doubt."
  - XA.
  - 2PC is not 2PL, a common confusion.
  - 3PC exists but isn't used in practice.
- **Sagas:** a sequence of local transactions with compensating actions. Choreography vs orchestration. No isolation, so semantic locks or countermeasures are needed.
- **Outbox pattern + CDC:** an alternative to dual writes.
- Spanner: TrueTime and external consistency.
- Idempotency keys.

**Trick and follow-up questions**
- "Is Cassandra CP or AP?" Tunable; LOCAL_QUORUM etc.
- "Does w + r > n give linearizability?" No.
- "Why 3 or 5 nodes and not 4?"
- "Leader-based vs leaderless: when to use each?"
- "How do you get read-your-writes with async replicas?"
- "Why is LWW dangerous?"
- "2PC vs saga?"
- "What is split brain and how do fencing tokens prevent it?"
- "Consistent hashing: what problem does it solve?"

### Cited findings
- DDIA 2nd edition by Martin Kleppmann and Chris Riccomini was published by O'Reilly in March 2026 per the author (O'Reilly lists Feb 2026). It runs 670 pages, paperback ISBN 9781098119065. — [V] [Kleppmann blog, DDIA 2e](https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html)
- O'Reilly preview pages for 2e show Ch.4 storage and retrieval, Ch.5 encoding and evolution, Ch.6 replication, Ch.8 problems in distributed systems, Ch.10 consistency and consensus, Ch.11 batch processing, Ch.12 stream processing, Ch.13 a philosophy of streaming systems, and Ch.14 doing the right thing. — [V] [O'Reilly DDIA 2e (ch06 preview)](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch06.html); [ch10](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch10.html); [ch12](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch12.html)
- 1st edition (2017) numbering, which the task brief uses: Ch.5 Replication, Ch.6 Partitioning, Ch.7 Transactions, Ch.8 Trouble with Distributed Systems, Ch.9 Consistency and Consensus, Ch.10 Batch, Ch.11 Stream. — [V] (seen in search results) [O'Reilly DDIA 1e](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/)
- MIT 6.5840 Spring 2026 lectures: MapReduce, GFS, Paxos, Raft (2 lectures), linearizability (Herlihy), ZooKeeper, distributed transactions (6.033 ch.9), Spanner, Chain Replication, FaRM (OCC), Memcached at Facebook, AWS Lambda (Marc Brooker), Ray, Bitcoin, PBFT. Labs: MapReduce, KV server, Raft (3A–3D), KV on Raft, Sharded KV. — [V] [MIT 6.5840 schedule](https://pdos.csail.mit.edu/6.824/schedule.html)
- Jepsen defines a consistency model as a safety property describing which histories are legal. Serializability requires equivalence to some total order of transactions. Models can be defined by the anomalies they forbid (e.g. G1a aborted read) or by the cycles they forbid in dependency graphs. The full hierarchy, with availability classes (totally available / sticky available / unavailable), is on the /consistency/models page. — [V] [Jepsen: Consistency](https://jepsen.io/consistency); models map [S] https://jepsen.io/consistency/models
- Kafka 4.0 supports only KRaft and ZooKeeper mode has been removed. This still holds in 4.3. — [V] [Kafka 4.0 release announcement](https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/); [Kafka 4.3 upgrade notes](https://kafka.apache.org/43/getting-started/upgrade/)

### Best sources
| Source | URL | Why | Cost |
|---|---|---|---|
| *Designing Data-Intensive Applications*, 2nd ed. (2026) | https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ [V] | The canonical interview book. 2e: Ch.6 replication, Ch.7 sharding (inferred), Ch.8 transactions/distributed problems (verify), Ch.10 consistency and consensus. 1e chapters 5–9 are equivalent if the learner owns 1e | Paid |
| MIT 6.5840 Distributed Systems (Spring 2026) | https://pdos.csail.mit.edu/6.824/schedule.html [V] | Free papers, notes and labs. Raft lab is the gold standard for understanding consensus. Lecture videos from past years are on YouTube [S] | Free |
| Raft paper and visualization | https://raft.github.io/ [S] | Interactive leader election and log replication, the fastest way to "get" Raft | Free |
| Jepsen consistency models | https://jepsen.io/consistency/models [S]; https://jepsen.io/consistency [V] | Precise hierarchy of linearizable, serializable, causal, etc., with availability under partition | Free |
| Abadi, "Consistency Tradeoffs in Modern Distributed Database System Design" (PACELC, IEEE Computer 2012) | https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf [S] | Primary source for PACELC | Free |
| Kleppmann, "Please stop calling databases CP or AP" | https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html [S] | Good nuance for CAP trick questions | Free |
| microservices.io Saga / Transactional Outbox patterns (Chris Richardson) | https://microservices.io/patterns/data/saga.html [S] | Clear choreography vs orchestration, compensation | Free |

### Inferences
- DE Academy lessons should cite DDIA by **topic name plus both editions' chapter numbers**, because learners own both. 1e→2e mapping: Replication 5→6; Consistency & Consensus 9→10; Batch 10→11; Stream 11→12.
- For DE interviews (vs SWE), the most-tested subset is: leader-follower plus replication lag (because of CDC and read replicas), partitioning/hot keys (Kafka, warehouses, Spark), CAP/PACELC classification, and 2PC vs saga/outbox. Raft details are usually asked only at senior or infra-heavy companies.

### Gaps
- I could not fetch the full DDIA 2e table of contents (O'Reilly returned 403). Where sharding and transactions fall in 2e (likely Ch.7 and Ch.8 or Ch.9) is **unconfirmed**. Search results conflict: Ch.8 is described as "problems that arise in distributed systems."
- I did not fetch the Jepsen models page, the Abadi paper, or raft.github.io this session.

---

## Q3. Batch vs streaming, Lambda vs Kappa, micro-batch vs true streaming

### Takeaway
Interviewers want a trade-off discussion: latency vs cost vs complexity vs correctness. "Streaming is a superset of batch" (Akidau) and Kappa (a single streaming path with replay from the log) are the modern framing. Spark Structured Streaming defaults to micro-batch (about 100 ms latency, exactly-once). Its continuous mode reaches about 1 ms but only at-least-once. Spark 4.x adds a new "Real-time Mode."

### Concept checklist
- **Bounded vs unbounded data.** Batch = bounded input, high throughput, simple reprocessing. Streaming = unbounded input, low latency, harder correctness (ordering, late data, state).
- **When to use batch:** daily reporting, backfills, large joins, cost-sensitive work, data where freshness of hours is OK.
- **When to use streaming:** fraud detection, alerting, real-time personalization, operational dashboards, CDC replication. Ask "what latency does the business need?" before proposing streaming.
- **Lambda architecture (Nathan Marz):** a batch layer (accurate, recomputed) plus a speed layer (approximate, real-time), merged in a serving layer. Downside: two codebases and logic drift.
- **Kappa architecture (Jay Kreps, 2014):** one streaming pipeline. To reprocess, replay the log (Kafka with long retention or tiered storage) into a new version of the job, then switch over.
- Unified engines (Beam, Flink, Spark) and lakehouse tables (Iceberg/Delta/Hudi incremental reads) blur the line.
- **Micro-batch (Spark Structured Streaming default):** small periodic batches. Simpler exactly-once, latency about 100 ms to seconds.
- **True / continuous streaming (Flink, Kafka Streams):** record-at-a-time, ms latency, rich per-key state and timers.
- Spark continuous processing mode: about 1 ms, at-least-once. Spark Real-time Mode: new in 4.x.
- Triggers and output modes in Spark: append / update / complete.
- **Trick questions:**
  - "Is micro-batch 'real' streaming?"
  - "Kappa: how do you reprocess 2 years of data?" Retention or tiered storage, plus replay throughput.
  - "Why might Lambda still be used?" Very expensive recomputation, or the batch layer as the source of truth for finance.

### Cited findings
- Structured Streaming runs on a micro-batch engine by default, with end-to-end latency as low as 100 ms and exactly-once guarantees. Continuous Processing (since Spark 2.3) reaches about 1 ms with at-least-once guarantees. The 4.3.0 guide has a separate "Real-time Mode" page. — [V] [Spark Structured Streaming guide 4.3.0](https://spark.apache.org/docs/latest/streaming/index.html); [Real-time Mode](https://spark.apache.org/docs/latest/streaming/real-time-mode.html)
- *Streaming Systems* (Akidau, Chernyak, Lax; O'Reilly 2018) grew out of the "Streaming 101" (Aug 2015) and "Streaming 102" (Jan 2016) posts. Ch.1 is titled "Streaming 101." — [V] [Streaming 101](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/); [Streaming 102](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-102/); [Streaming Systems book](https://www.oreilly.com/library/view/streaming-systems/9781491983867/)
- DDIA 2e has Ch.11 batch processing, Ch.12 stream processing and Ch.13 "a philosophy of streaming systems." — [V] [O'Reilly DDIA 2e ch13](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/ch13.html)

### Best sources
| Source | URL | Why | Cost |
|---|---|---|---|
| Akidau, Streaming 101 / 102 | https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/ ; https://www.oreilly.com/radar/the-world-beyond-batch-streaming-102/ [V] | The foundational vocabulary: bounded/unbounded, event vs processing time, what/where/when/how | Free |
| *Streaming Systems* (O'Reilly 2018) | https://www.oreilly.com/library/view/streaming-systems/9781491983867/ [V] | Ch.1–4 (streaming 101/102, windowing), Ch.5 exactly-once, Ch.6 streams and tables | Paid |
| Jay Kreps, "Questioning the Lambda Architecture" (2014) | https://www.oreilly.com/radar/questioning-the-lambda-architecture/ [S] | Primary source for Kappa | Free |
| Jay Kreps, "The Log: What every software engineer should know…" | https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying [S] | Why the log unifies batch and streaming | Free |
| DDIA 2e Ch.11–13 / 1e Ch.10–11 | (see Q2) | Batch (MapReduce, dataflow engines) and stream processing in one place | Paid |

### Inferences
- A good lesson framing is a decision table: required latency × correctness needs × team ops capacity × cost → batch / micro-batch / streaming. Treat "Lambda vs Kappa" as history plus a reprocessing question.

### Gaps
- I did not read the Spark Real-time Mode page contents, so its latency and guarantee specifics are unverified.
- I did not fetch the Kreps posts this session.

---

## Q4. Kafka

### Takeaway
Kafka is the most-asked streaming technology in DE interviews. Know the log/partition model deeply: ordering is per partition only, keys decide the partition, consumer-group parallelism is capped by the partition count, and durability comes from replication factor + ISR + acks + min.insync.replicas. Facts that changed recently:
- Kafka 4.0 (March 2025) removed ZooKeeper; it is KRaft-only.
- The KIP-848 consumer rebalance protocol is GA (opt in with `group.protocol=consumer`).
- Kafka 4.0 introduced "queues" (share groups, KIP-932) in early access.

### Concept checklist
- **Core model:**
  - Topic → partitions (an ordered, append-only, immutable log) → offsets (per partition).
  - A record = key, value, headers, timestamp.
  - Brokers and the cluster. The controller is now a KRaft quorum.
- **Keys and ordering:**
  - The default partitioner hashes the key (murmur2) mod the partition count. Same key → same partition → ordered.
  - No key → sticky partitioning.
  - **Ordering is guaranteed only within a partition.**
  - Adding partitions changes the key→partition mapping, which breaks ordering and co-partitioning.
  - Retries with `max.in.flight > 1` can reorder unless the producer is idempotent.
- **Consumers:**
  - Consumer groups: each partition is assigned to exactly one consumer in the group. Consumers beyond the partition count sit idle.
  - Different groups each get every record (pub/sub). Members of one group share the work (queue).
  - Offset commits are stored in `__consumer_offsets`. Auto vs manual commit. Commit-before vs commit-after processing gives at-most vs at-least once.
  - `auto.offset.reset` (earliest/latest).
  - Lag monitoring.
- **Rebalancing:**
  - Triggers: join/leave, crash (session.timeout / heartbeat), `max.poll.interval.ms` exceeded.
  - Eager (stop-the-world) vs cooperative incremental vs static membership (`group.instance.id`).
  - KIP-848 server-side protocol in 4.0.
- **Replication and durability:**
  - Replication factor (typically 3). Leader and follower replicas.
  - ISR (in-sync replicas). `min.insync.replicas` (typically 2).
  - `acks=0/1/all`. With `acks=all` + RF=3 + min.insync=2 you can lose 1 broker without data loss or write unavailability.
  - Unclean leader election trade-off (availability vs loss). High watermark: consumers only see committed records.
- **Retention:**
  - Time- or size-based delete (`retention.ms`, `retention.bytes`), applied segment by segment.
  - **Log compaction** (`cleanup.policy=compact`): keeps the latest value per key. A tombstone (null value) deletes the key. Uses: changelogs, CDC, KTables, `__consumer_offsets`.
  - compact+delete.
  - Tiered storage (KIP-405) for long retention, relevant to Kappa replay.
- **Producer internals:**
  - Batching (`linger.ms`, `batch.size`), compression.
  - Idempotence (`enable.idempotence`, on by default since 3.0 [S]). Transactions.
- **Schema Registry:**
  - Avro / Protobuf / JSON Schema. The wire format carries a schema ID.
  - Compatibility modes: BACKWARD (default), FORWARD, FULL, and the *_TRANSITIVE variants, plus NONE.
  - Subject naming strategies.
  - Follow-up: "Which change is backward-compatible?" Adding a field with a default, or deleting a field.
- **Kafka Connect:**
  - Source and sink connectors. Workers, distributed vs standalone mode.
  - Tasks, converters, Single Message Transforms (SMTs).
  - Dead-letter queue.
  - Debezium for CDC.
- **Kafka Streams:**
  - A library, not a cluster. KStream vs KTable vs GlobalKTable.
  - Stateful operations with RocksDB state stores backed by compacted changelog topics.
  - Repartition topics. Co-partitioning requirement for joins.
  - `processing.guarantee=exactly_once_v2`.
  - Comparison to Flink: Flink is a separate cluster with richer event-time handling, and it scales differently.
- **Trick questions:**
  - "How do you guarantee global ordering?" Use 1 partition, a throughput trade-off.
  - "Consumers > partitions?" The extra consumers sit idle.
  - "How many partitions should a topic have?"
  - "What happens when you increase partitions?"
  - "acks=all but min.insync=1, is it safe?" No.
  - "Kafka vs a queue (SQS/RabbitMQ)?" Replay, retention, consumer groups, ordering per partition.
  - "Is Kafka exactly-once end-to-end?" Only Kafka→Kafka with transactions, or with an idempotent/transactional sink.

### Cited findings
- Kafka 4.0 runs only in KRaft mode; ZooKeeper mode is removed. The next-generation consumer rebalance protocol (KIP-848) is GA in 4.0: brokers enable it and consumers opt in. The broker now manages partition assignment instead of the group leader, which avoids stop-the-world rebalances. — [V] [Kafka 4.0 release announcement](https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/); [Kafka 4.1 upgrade notes](https://kafka.apache.org/41/getting-started/upgrade/); [InfoQ on Kafka 4 KRaft](https://www.infoq.com/news/2025/04/kafka-4-kraft-architecture)
- Consumers opt into KIP-848 via `group.protocol=consumer`. Once groups use the new protocol, downgrade is limited to 3.4.1+. — [V] (secondary) [SoftwareMill: Kafka 4.0 released](https://softwaremill.com/apache-kafka-4-0-0-released-kraft-queues-better-rebalance-performance/)
- Kafka 4.3 is the current docs line and remains KRaft-only. — [V] [Kafka 4.3 upgrade notes](https://kafka.apache.org/43/getting-started/upgrade/)
- Confluent Developer offers free courses including Kafka 101, Kafka Internals, Flink 101, Flink SQL, Flink Table API, and Designing Event-Driven Microservices. The older catalog also included Connect 101 and Kafka Streams 101. — [V] [Confluent Developer courses](https://developer.confluent.io/courses/)

### Best sources
| Source | URL | Why | Cost |
|---|---|---|---|
| Apache Kafka documentation (Design section: persistence, replication/ISR, log compaction, delivery semantics) | https://kafka.apache.org/documentation/#design [S]; upgrade notes https://kafka.apache.org/43/getting-started/upgrade/ [V] | Primary source. The Design chapter is the single best interview read | Free |
| Confluent Developer courses (Kafka 101, Kafka Internals, Kafka Streams 101, Schema Registry 101, Kafka Connect 101) | https://developer.confluent.io/courses/ [V] | Short, accurate videos and exercises by Confluent engineers. Internals covers the replication protocol, consumer group protocol and transactions | Free |
| *Kafka: The Definitive Guide*, 2nd ed. (Shapira, Palino, Sivaram, Petty; O'Reilly 2021) | https://www.oreilly.com/library/view/kafka-the-definitive-guide/9781492043072/ [S] | Ch.3 producers, Ch.4 consumers/rebalance, Ch.6 internals (replication, compaction), Ch.7 reliability, Ch.8 exactly-once, Ch.9 Connect, Ch.14 Streams. Predates Kafka 4.0, so pair it with the 4.x upgrade notes. Confluent has historically offered it as a free e-book | Paid (free via Confluent) |
| Confluent Schema Registry docs: schema evolution and compatibility | https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html [S] | Authoritative compatibility-mode table | Free |
| Kafka Streams docs | https://kafka.apache.org/documentation/streams/ [S] | KStream/KTable, state stores, EOS | Free |

### Inferences
- Lessons should flag ZooKeeper as legacy. Interviewers at strong companies in late 2026 will expect "KRaft" and may ask about KIP-848 or share groups (queues for Kafka) as a "what's new" signal.
- *Kafka: The Definitive Guide* 2e (2021) is still the best book, but it is out of date on ZooKeeper and rebalancing.

### Gaps
- I did not fetch the Kafka Design docs or Schema Registry docs this session. The defaults stated (idempotence on by default since 3.0, BACKWARD default compatibility) come from background knowledge.
- I could not verify the share-groups (KIP-932) GA status as of Dec 2026.

---

## Q5. Event time, windows, watermarks, late data, state and checkpoints (Flink, Spark Structured Streaming)

### Takeaway
Akidau's "what / where / when / how" frame is the canonical mental model:
- What = transforms
- Where = windows (event time)
- When = triggers + watermarks
- How = accumulation / refinements

Flink's docs (2.3) define a watermark as Watermark(t): "event time has reached t." Operators with multiple inputs take the minimum watermark of their inputs. Checkpointing (Chandy-Lamport-style barriers in Flink, offset + state checkpoints in Spark) is what makes stateful exactly-once possible.

### Concept checklist
- **Time domains:**
  - Event time (when the event happened), ingestion time, processing time (when the operator sees it).
  - Skew between them. Why processing-time windows give wrong answers after outages or replays.
- **Windows:**
  - Tumbling: fixed, non-overlapping, e.g. per-minute counts.
  - Sliding/hopping: fixed size with a slide, overlapping, e.g. 5-min window every 1 min. One event lands in several windows.
  - Session: gap-based, per key, variable length, e.g. user sessions with a 30-min inactivity gap. Sessions merge when a late event bridges the gap.
  - Global windows + custom triggers. Count windows.
- **Watermarks:**
  - A heuristic assertion that no older events are expected.
  - Bounded-out-of-orderness strategy (e.g. 5 s).
  - Perfect vs heuristic watermarks.
  - Too slow = latency; too fast = dropped late data.
  - Parallel sources: min of the inputs, so one **idle partition stalls the watermark**. Fix: `withIdleness`.
  - Watermark alignment.
- **Late data:**
  - Flink: allowed lateness (the window refires), side outputs for very late data.
  - Spark: `withWatermark("ts", "10 minutes")` drops state older than the watermark. Late rows are dropped in append mode.
- **Triggers and output:**
  - Early/on-time/late firings.
  - Accumulating vs discarding vs retracting panes.
  - Spark output modes: append (finalized only after the watermark passes), update, complete.
- **State:**
  - Keyed state, operator state.
  - State backends: heap vs RocksDB (Flink).
  - Spark state store: HDFS-backed or RocksDB; transformWithState in Spark 4.
  - State TTL. Unbounded state growth is a common production failure.
  - Stream-stream joins need watermarks on both sides to bound state.
- **Checkpoints and savepoints:**
  - Flink: asynchronous barrier snapshotting (Chandy-Lamport variant). Aligned vs unaligned checkpoints.
  - Savepoints are manual, used for upgrades and rescaling.
  - Restart from the last checkpoint and replay the source from the stored offsets.
  - Spark: a checkpoint location holds offsets, commits and state. You can't change certain query parts and reuse the checkpoint.
- **Trick questions:**
  - "Why is my windowed aggregation producing no output?" Watermark not advancing: an idle partition, or append mode waiting for the watermark.
  - "Sliding vs session window for 'active users in last 5 min'?"
  - "How do you handle an event that arrives 2 days late?" Side output plus a batch correction or backfill.
  - "Event time vs processing time for billing?"

### Cited findings
- Flink 2.3 docs ("Timely Stream Processing"):
  - Processing time uses the operator machine's clock: lowest latency, but not deterministic.
  - Event time is embedded in records and progress depends on data.
  - Watermark(t) declares event time has reached t.
  - Each parallel source subtask generates watermarks. Multi-input operators (after keyBy, union) use the minimum of their inputs' event times.
  - Late elements are those arriving after the clock has passed their timestamp; allowed lateness is in the windows docs.
  - Window types are tumbling, sliding and session.
  — [V] [Flink: Timely Stream Processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)
- Spark Structured Streaming gets fault tolerance from checkpointing and write-ahead logs, and gives exactly-once in micro-batch mode. — [V] [Spark Structured Streaming guide](https://spark.apache.org/docs/latest/streaming/index.html)
- Streaming 102 covers the what/where/when/how of unbounded data processing. — [V] [Streaming 102](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-102/)

### Best sources
| Source | URL | Why | Cost |
|---|---|---|---|
| Flink docs: Timely Stream Processing; Windows; Generating Watermarks; Stateful Stream Processing; Checkpointing | https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/ [V]; windows https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/operators/windows/ [S]; stateful https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/stateful-stream-processing/ [S] | Clearest primary definitions, with diagrams | Free |
| Akidau Streaming 101/102 + *Streaming Systems* Ch.2–3 (watermarks), Ch.5 (exactly-once), Ch.7 (persistent state) | see Q3 [V] | Conceptual depth that transfers across engines | Free / Paid |
| Spark Structured Streaming guide: APIs (windows, watermarks, output modes, joins), Performance Tips | https://spark.apache.org/docs/latest/streaming/apis-on-dataframes-and-datasets.html [V – URL seen in ToC] | Spark-specific semantics (append vs update, state cleanup) | Free |
| Confluent "Flink 101" / Flink SQL courses | https://developer.confluent.io/courses/ [V] | Hands-on watermarks and windows in Flink SQL | Free |
| *Stream Processing with Apache Flink* (Hueske, Kalavri; O'Reilly 2019) | https://www.oreilly.com/library/view/stream-processing-with/9781491974285/ [S] | Ch.2 (time/state concepts), Ch.6 (time-based operators), Ch.7 (state and checkpoints). Older API, but the concepts are solid | Paid |

### Inferences
- The idle-partition watermark stall and unbounded state growth are the two most "experienced engineer" signals. Lessons should include both as failure stories.

### Gaps
- The Flink windows/watermark-generation pages and the Spark APIs subpage were not fully read. Details like `withIdleness` and Spark's exact late-data behavior come from background knowledge.

---

## Q6. Delivery semantics: at-most / at-least / exactly-once, idempotence, transactions, dedup

### Takeaway
"Exactly-once" really means exactly-once *effect*. Delivery is at-least-once, made idempotent or transactional. Kafka provides:
- the idempotent producer (per-partition dedup via producer ID + sequence numbers)
- transactions (atomic writes across partitions, including consumer offset commits)
- `read_committed` consumers

Together these give exactly-once for Kafka→Kafka read-process-write. End-to-end EOS to external systems needs an idempotent or transactional sink (upserts/MERGE, dedup keys, two-phase-commit sinks like Flink's).

### Concept checklist
- At-most-once: commit the offset before processing, so data can be lost. At-least-once: process, then commit, so duplicates are possible. Exactly-once: atomic state + output + offset, or idempotent writes.
- Where duplicates come from: producer retries, consumer crash before commit, rebalances, replays/backfills, upstream resends.
- **Idempotent producer:** `enable.idempotence=true`. Producer ID + per-partition sequence numbers. The broker drops duplicates and preserves order with up to 5 in-flight requests. Scope: one producer session, per partition.
- **Transactions:**
  - `transactional.id` with epoch fencing of zombie producers.
  - `sendOffsetsToTransaction` commits consumer offsets atomically with the output.
  - Consumers use `isolation.level=read_committed` (vs read_uncommitted). Transaction markers; the last stable offset.
- Kafka Streams `exactly_once_v2`. Flink `TwoPhaseCommitSinkFunction` / KafkaSink EXACTLY_ONCE, tied to checkpoints. Spark: idempotent sinks + checkpointed offsets; `foreachBatch` with a batchId for idempotent writes.
- **End-to-end exactly-once:** source must be replayable + processing state checkpointed + sink idempotent or transactional.
- **Dedup techniques:**
  - Deterministic event IDs (UUID at the source).
  - Dedup in state with a TTL (Spark `dropDuplicatesWithinWatermark`; Flink keyed state).
  - MERGE/upsert on a natural key in the warehouse/lakehouse. Primary-key tables.
  - Idempotency keys in APIs.
- **Trick questions:**
  - "Does Kafka EOS cover writing to Postgres?" No, not by itself.
  - "Is the idempotent producer enough for exactly-once?" Only for producer retries, not for consumer reprocessing.
  - "How do you dedup in a daily batch?" ROW_NUMBER over the key ordered by ingestion time.
  - "What's a zombie producer?"

### Cited findings
- `enable.idempotence=true` gives exactly-once, in-order, per-partition delivery without duplicates from retries, with negligible overhead per Confluent. — [V] [Confluent: Exactly-once semantics are possible](https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/)
- Kafka transactions target read-process-write apps. An offset commit is just a write to a topic, so atomic multi-partition writes give atomic read-process-write. `read_committed` consumers see only committed transactional messages; `read_uncommitted` reads everything in offset order. — [V] [Confluent: Transactions in Apache Kafka](https://www.confluent.io/blog/transactions-apache-kafka/); [Confluent delivery semantics docs](https://docs.confluent.io/kafka/design/delivery-semantics.html)
- Kafka Streams uses transactional producer capabilities (since 0.11.0.0) for exactly-once processing when consuming and producing to Kafka. Kafka 2.5 simplified EOS (the basis of exactly_once_v2). — [V] [Confluent delivery semantics](https://docs.confluent.io/kafka/design/delivery-semantics.html); [Confluent: Simplified robust EOS in Kafka 2.5](https://www.confluent.io/blog/simplified-robust-exactly-one-semantics-in-kafka-2-5/)
- Spark micro-batch provides exactly-once; continuous mode is at-least-once. — [V] [Spark Structured Streaming guide](https://spark.apache.org/docs/latest/streaming/index.html)

### Best sources
| Source | URL | Why | Cost |
|---|---|---|---|
| Confluent: "Exactly-Once Semantics Are Possible" (Narkhede, 2017) | https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/ [V] | The canonical explainer | Free |
| Confluent: "Transactions in Apache Kafka" | https://www.confluent.io/blog/transactions-apache-kafka/ [V] | Mechanics: transaction coordinator, markers, fencing | Free |
| Confluent docs: Message Delivery Guarantees | https://docs.confluent.io/kafka/design/delivery-semantics.html [V] | Concise at-most/at-least/exactly-once reference | Free |
| Flink blog: "An overview of end-to-end exactly-once processing in Apache Flink" (2018) | https://flink.apache.org/2018/02/28/an-overview-of-end-to-end-exactly-once-processing-in-apache-flink-with-apache-kafka-too/ [S] | Two-phase-commit sink tied to checkpoints | Free |
| *Streaming Systems* Ch.5 "Exactly-Once and Side Effects" | https://www.oreilly.com/library/view/streaming-systems/9781491983867/ [V] | How Dataflow, Flink and Spark achieve it | Paid |

### Inferences
- Lessons should teach the formula **"exactly-once = replayable source + checkpointed state + idempotent/transactional sink"**. It is the answer interviewers want to hear.

### Gaps
- I did not fetch the Flink EOS blog this session.

---

## Q7. Data-engineering system design interviews

### Takeaway
DE system design differs from backend design: throughput over latency, append-heavy writes, analytical access patterns, and correctness (late data, dedup, backfills). A common real interview format (Seattle Data Guy) escalates through three scenarios in 45–60 min:
1. a simple batch ETL for a small e-commerce site, then scale to 100 GB+
2. tighten latency to 1–5 minutes, which forces Kafka/streaming with questions on delivery semantics and late data
3. serve pre-computed analytics to a customer-facing app, which raises concurrency, caching and freshness

Interviewers reward clarifying questions and *why*, not tool-listing.

### Recommended answer structure (synthesis)
1. **Clarify requirements:**
   - Functional: what metrics or questions, who consumes them.
   - Non-functional: freshness/latency SLA, volume (events/sec, bytes/day, peak vs average), retention, accuracy (exact vs approximate), late-data tolerance, compliance/PII, cost.
2. **Back-of-envelope math:** e.g. 100M DAU × 50 events = 5B events/day ≈ 58k/s average, about 3× at peak. ~1 KB/event ≈ 5 TB/day raw, less after compression.
3. **High-level architecture:** sources → ingestion (SDK/collector → Kafka/Kinesis) → processing (stream: Flink/Spark SS; batch: Spark/dbt) → storage (lake/lakehouse Iceberg/Delta on object storage; warehouse Snowflake/BigQuery/Redshift; OLAP for real-time Druid/Pinot/ClickHouse) → serving (BI, APIs, reverse ETL, ML features).
4. **Data model:** events schema, Schema Registry. Bronze/silver/gold (medallion). Star schema, facts/dimensions, SCD2. Partitioning and clustering keys.
5. **Deep dives:**
   - Dedup and exactly-once
   - Late/out-of-order data (watermarks plus a daily batch reconciliation)
   - Skew and hot keys
   - Backfills and reprocessing (Kappa replay or batch re-run, idempotent partition overwrite)
   - Schema evolution
   - Data quality checks and contracts
   - Orchestration (Airflow/Dagster), SLAs, monitoring/lineage
   - Cost
6. **Trade-offs and failure modes:** what breaks at 10× volume, region failure, consumer lag, small files, warehouse cost explosion.

### Common prompts
- Clickstream / user-activity analytics pipeline (DAU/MAU, sessions, funnels). Described as among the most-asked DE design scenarios at consumer-internet companies.
- Real-time dashboard / metrics (e.g. orders per minute, ad-click aggregation with dedup and fraud filtering).
- Design a data warehouse for a company (e-commerce/ride-share): dimensional model, ingestion from OLTP via CDC, SCDs.
- Netflix-style viewing/clickstream pipeline. Ad click aggregator. Two years of clickstream in a lake (storage layout, partitioning, compaction).
- Customer-facing analytics / embedded metrics (serve from OLAP or a cache, not the warehouse directly).
- CDC from a production DB to a lakehouse. A feature store / ML feature pipeline. Log ingestion and alerting.

### Cited findings
- Seattle Data Guy's DE system-design format:
  - Three escalating scenarios in 45–60 minutes: simple ETL → 100 GB+ scale (Parquet vs CSV, Iceberg/Delta vs Parquet, warehouse vs lakehouse) → streaming at 1–5 min latency (Kafka internals, delivery semantics, late data) → customer-facing analytics (concurrency, caching, freshness).
  - The interviewer looks for depth (internals, failure modes) and breadth (trade-offs), and for questions before answers.
  - Red flags: tool-name-dropping and memorized surface answers.
  — [V] [Seattle Data Guy: How I Run System Design Interviews for Data Engineers](https://seattledataguy.substack.com/p/how-i-run-system-design-interviews)
- DE system design optimizes for throughput over latency, append-heavy writes over random updates, and analytical access over point lookups. A typical round is 45–60 min covering an end-to-end pipeline. — [V] (search snippet) [Educative: Data engineer system design interview questions](https://www.educative.io/blog/data-engineer-system-design-interview-questions)
- Clickstream pipeline design is described as one of the most-asked scenarios in 2026 DE interviews at consumer-internet companies. — [V] (search snippet; vendor claim, not independently verified) [DataDriven: Clickstream pipeline interview questions](https://datadriven.io/clickstream-pipeline-interview-questions)
- Worked clickstream→lakehouse walkthroughs exist: DesignGurus (requirements through cost, idempotency, late data, backfills; paid course) and a 7-step Substack framework. — [V] (search snippets) [DesignGurus DE system design](https://www.designgurus.io/blog/data-engineering-system-design); [ssagi Substack: clickstream lakehouse](https://ssagi.substack.com/p/data-engineering-system-design-clickstream)
- Practice prompts exist for a "Netflix clickstream data pipeline" (Exponent) and an ad click aggregator (Educative). — [V] (search results) [Exponent question](https://www.tryexponent.com/questions/4590/netflix-clickstream-data-pipeline); [Educative ad click aggregator](https://www.educative.io/blog/ad-click-aggregator-system-design)

### Best sources
| Source | URL | Why | Cost |
|---|---|---|---|
| Seattle Data Guy, "How I Run System Design Interviews for Data Engineers" | https://seattledataguy.substack.com/p/how-i-run-system-design-interviews [V] | Real interviewer's rubric and escalation format | Free |
| DDIA 2e (whole book; Ch.12–13 streaming philosophy for pipeline design) | see Q2 [V] | Reasoning foundation for every trade-off | Paid |
| ByteByteGo / *System Design Interview Vol. 2* (Alex Xu, Sahn Lam): "Ad Click Event Aggregation" and "Metrics Monitoring" chapters | https://bytebytego.com/ [S] | The best-known worked streaming-aggregation designs (Kafka + Flink, dedup, watermarks, reconciliation). Backend-flavored but directly reusable | Paid |
| *Data Engineering Design Patterns* (Bartosz Konieczny; O'Reilly 2025) | https://www.oreilly.com/library/view/data-engineering-design/9781098165826/ [S] | Pattern catalog: idempotency, dedup, late data, backfill, data quality. Maps directly to deep-dive questions | Paid |
| *Fundamentals of Data Engineering* (Reis & Housley; O'Reilly 2022) | https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/ [S] | Data engineering lifecycle framing for structuring answers | Paid |
| DataExpert.io (Zach Wilson) bootcamp/free YouTube; Start Data Engineering (Joseph Machado) blog | https://www.dataexpert.io/ [S]; https://www.startdataengineering.com/ [S] | Practitioner content on pipeline design, idempotent backfills, SCDs. Free blog plus paid bootcamps | Mixed |

### Inferences
- A DE Academy "system design" module should teach the three-scenario escalation as its spine (batch → streaming → serving) and attach the Kafka, EOS, watermark and Spark-skew lessons as the "deep dive" drills each scenario triggers.

### Gaps
- I could not access igotanoffer's DE system design article (403). I found no Start Data Engineering or DataExpert.io system-design-specific pages via search, so their URLs are listed from background knowledge [S].
- I did not verify the ByteByteGo Vol. 2 chapter titles or the *Data Engineering Design Patterns* ISBN/URL this session.
- No authoritative, company-by-company list of DE design prompts was found. Vendor claims (DataDriven) are marketing-adjacent.
