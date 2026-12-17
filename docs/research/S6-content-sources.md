# S6 — Trustworthy sources for lesson content (DE, AI/ML, DS) + trust rubric

Committee member S6 · researched 2026-11-24 · scope: where lesson *facts* should come from, how to grade a source, what to avoid, and a spot-check of three existing lessons.

The site currently has **36 lessons in 6 modules** (from `js/lessons/*.js`):

| Module | Lessons |
|---|---|
| 01 Foundations (`foundations.js`, `foundations2.js`) | de-lifecycle, oltp-olap, row-vs-column, normalization, indexes, transactions-acid, sql-joins, window-functions, lake-warehouse, distributed-processing |
| 02 Modeling (`modeling.js`) | star-schema, scd, fact-types, data-vault, semantic-layer |
| 03 Pipelines (`pipelines.js`) | etl-elt, api-ingestion, cdc, medallion, idempotency, orchestration, dbt |
| 04 Storage (`storage.js`) | partitioning, lakehouse, mpp-warehouse, replication-cap, cost-optimization |
| 05 Streaming (`streaming.js`) | batch-stream, kafka, windows-watermarks, delivery-semantics |
| 06 Quality & AI (`quality-ai.js`, module id `quality`) | data-quality, governance-security, mcp-ai, ai-workflow, ai-data-pipelines |

---

## 1. Source-trust rubric

Score each source 1–5 on each of six criteria. Add up the scores. Then apply the hard rules.

| # | Criterion | 5 (best) | 3 | 1 (worst) |
|---|---|---|---|---|
| R1 | **Primacy**: how close to the origin of the fact | Spec, official docs, or the original paper by the system's authors | Respected textbook or survey that cites primaries | Blog summarising other blogs |
| R2 | **Author expertise** | Built the system, or is a recognised researcher or educator in the field | Experienced practitioner with a public track record | Anonymous or SEO byline |
| R3 | **Review** | Peer-reviewed venue (OSDI, SOSP, VLDB, SIGMOD, CIDR, NeurIPS), or a book with technical reviewers and errata | Edited publication or course material | No review |
| R4 | **Recency / versioning** | Docs pinned to a version, or a stated edition and date that matches the tech's current behaviour | Older but the concept is stable (e.g. 2004 MapReduce for concepts) | Undated, or describes removed behaviour (e.g. ZooKeeper-era Kafka ops) |
| R5 | **Vendor neutrality** | Neutral (academia, ASF, standards body) | Vendor docs for that vendor's own product, which are authoritative for its behaviour | Vendor marketing about competitors or "best practice" that funnels to a product |
| R6 | **Citations / verifiability** | Cites primaries; claims can be tested (code, benchmarks) | Some references | No references; claims can't be checked |

**Trust score (1–5) used in the Sources table:** 5 = total ≥ 27. 4 = 22–26. 3 = 17–21. 2 = 12–16. 1 = below 12.

**Hard rules**

1. **Behavioural facts** come from the official docs of the **version named in the lesson**: defaults, config names, isolation semantics, API syntax. Books and papers explain *why* things work; the docs settle *what* the software does today.
2. **Concept facts** need one canonical book or paper plus one second independent source: definitions, trade-offs, history.
3. **Vendor docs are primary for their own product only.** Databricks may define how Delta behaves. It is not a neutral source for "lakehouse beats warehouse". Label such claims as vendor framing.
4. **Version-stamp volatile facts in the lesson's `deep` notes.** Example: "Kafka 4.x: `enable.idempotence` defaults to true". Recheck them on each major release. Volatile facts are anything about defaults, pricing, limits or LLM/AI tooling.
5. **AI/LLM content goes stale fastest.** Prefer specs (MCP), standards (NIST, OWASP) and courses with a dated term. Treat model-capability claims as having a 6–12 month half-life.
6. **Never cite a page that wasn't opened.** Re-verify URLs when a lesson is edited.

---

## 2. Best sources per module

Trust scores are in the Sources table (section 5). ★ = the anchor source for the module.

### 01 Foundations (lifecycle, OLTP/OLAP, row vs column, normalization, indexes, ACID, joins, windows, lake vs warehouse, distributed processing)

- ★ **Kleppmann & Riccomini, *Designing Data-Intensive Applications*, 2nd ed.** (O'Reilly, March 2026, ~670 pp). The 2nd edition is **released**. Use it instead of the 2017 1st edition. It covers storage engines, column storage, transactions and isolation anomalies (write skew, lost update), replication and partitioning.
- ★ **Reis & Housley, *Fundamentals of Data Engineering*** (O'Reilly, June 2022). Source for the "DE lifecycle" lesson framing. It is tool-agnostic.
- **PostgreSQL official docs**: transaction isolation, explicit locking (`FOR UPDATE`), WAL. Current is PostgreSQL 19 (released 2026-11-19). Primary source for every ACID, isolation and index behaviour claim.
- **CMU 15-445/645 Intro to Database Systems** (Fall 2026, Jignesh Patel). Earlier semesters were taught by Andy Pavlo and have recorded lectures. Covers storage, indexes (B+trees), joins, concurrency control and recovery.
- **Markus Winand, *Use The Index, Luke*** (free web edition of *SQL Performance Explained*). Best practitioner source for indexes and SQL performance across Postgres, MySQL, Oracle, SQL Server and Db2.
- Papers (distributed processing): **MapReduce** (Dean & Ghemawat, OSDI 2004), **GFS** (SOSP 2003), **Spark RDDs** (Zaharia et al., NSDI 2012), **Dremel** (VLDB 2010) for columnar nested storage and the row-vs-column lesson.
- **Apache Spark docs** (4.3.0) for any Spark API or behaviour claim.

### 02 Modeling (star schema, SCD, fact types, data vault, semantic layer)

- ★ **Kimball & Ross, *The Data Warehouse Toolkit*, 3rd ed.** (Wiley, 2013), plus the **Kimball Group "Dimensional Modeling Techniques"** index. This is the canonical definition list: SCD types 0–7, fact table types (transaction, periodic snapshot, accumulating snapshot, factless), conformed dimensions, mini-dimensions.
- **dbt docs: snapshots** (SCD2 implementation; YAML config in v1.9+) and **dbt Semantic Layer / MetricFlow** (semantic-layer lesson). These are vendor docs, but primary for dbt behaviour.
- Data Vault: Dan Linstedt & Michael Olschimke, *Building a Scalable Data Warehouse with Data Vault 2.0* (Morgan Kaufmann, 2015) is the canonical book. *Not opened in this review; verify before citing.*
- DDIA 2e chapters on data models, as a cross-check.

### 03 Pipelines (ETL/ELT, API ingestion, CDC, medallion, idempotency, orchestration, dbt)

- ★ *Fundamentals of Data Engineering* (ingestion, orchestration, transformation chapters).
- **Apache Airflow docs** (3.4.0). Airflow 3 changed a lot from Airflow 2 (e.g. the DAG versioning and Task SDK model), so pin the version in lessons.
- **dbt docs** (models, tests, snapshots, incremental models).
- **PostgreSQL WAL docs** and DDIA 2e (change data capture, event sourcing) for CDC. Debezium docs are primary for log-based CDC tooling.
- **Medallion**: the Databricks glossary is the originating source, but it is **vendor framing** (score 3). Teach it as a convention, not a standard, and pair it with neutral layering concepts from FoDE and Kimball (staging, integration, presentation).
- **Jay Kreps, "The Log"** (LinkedIn Engineering, 2013). The essay behind log-centric integration. *The direct URL returned 404 when fetched; locate a working copy before citing.*

### 04 Storage (partitioning, lakehouse, MPP warehouse, replication/CAP, cost optimisation)

- ★ **DDIA 2e** (replication, partitioning/sharding, consistency models; it gives a careful critique of how CAP is misused).
- **Lakehouse paper**: Armbrust, Ghodsi, Xin, Zaharia, CIDR 2021. Peer-reviewed, but written by Databricks founders, so treat its comparative claims with vendor caution.
- **Delta Lake paper** (Armbrust et al., PVLDB 13(12), 2020, pp. 3411–3424) and **Delta Lake docs**.
- **Apache Iceberg table spec** (docs at 1.12.0). Primary source for snapshot, manifest and atomic metadata-swap claims.
- **Bigtable** (OSDI 2006), **Spanner** (OSDI 2012; TrueTime, external consistency), **Dremel** (VLDB 2010). Concept background for MPP and columnar designs.
- **Jepsen analyses**. The most credible independent evidence on what distributed databases actually guarantee. Use them for "real systems violate claims" examples.
- Cost optimisation: the vendor's own pricing and docs pages (BigQuery, Snowflake, S3) only, with a date stamp. Never third-party "save 90%" posts.

### 05 Streaming (batch vs stream, Kafka, windows and watermarks, delivery semantics)

- ★ **Apache Kafka docs** (4.4). The Design section covers delivery semantics and per-partition ordering. The Producer configs give the current defaults.
- **Kafka paper**: Kreps, Narkhede, Rao, NetDB 2011.
- **KIP-932 "Queues for Kafka"** (share groups, accepted). Needed to keep the "consumers ≤ partitions" rule accurate.
- **Dataflow Model paper** (Akidau et al., PVLDB 8, 2015) and **Akidau, "Streaming 101"** (O'Reilly Radar, 2015). The foundations of event time, watermarks and windowing. The book *Streaming Systems* (Akidau, Chernyak, Lax, 2018) expands them.
- **Apache Flink docs** (2.3): event time and watermarks. **Spark Structured Streaming guide** (4.3.0) covers exactly-once via checkpointing and WAL.

### 06 Quality & AI (data quality, governance/security, MCP & AI, AI workflow, AI data pipelines)

- Data quality and governance: FoDE (undercurrents chapters); dbt tests docs; **NIST AI RMF 1.0 + Generative AI Profile (NIST-AI-600-1, July 2024)** for AI governance; **OWASP Top 10 for LLM Apps (2025)** for prompt injection, data leakage and excessive agency.
- MCP lesson: **Model Context Protocol specification** (current revision 2026-07-28). It is the only primary source. Hosts, clients and servers; resources, prompts and tools; elicitation; consent principles.
- AI workflow: **Anthropic, "Building effective agents"** (Dec 2024). Vendor-authored, but a widely cited workflow-vs-agent distinction. **Chip Huyen, *AI Engineering*** (O'Reilly, 2025).
- AI data pipelines: **Sculley et al., "Hidden Technical Debt in ML Systems"** (NeurIPS 2015). Chip Huyen, *Designing Machine Learning Systems* (2022).

### Planned module: AI / ML engineering

| Need | Source |
|---|---|
| Deep-learning theory | ★ Goodfellow, Bengio, Courville, *Deep Learning* (MIT Press 2016, free HTML). Older; pair it with Bishop & Bishop. ★ C. Bishop & H. Bishop, *Deep Learning: Foundations and Concepts* (Springer 2024; free online version). Bishop, *PRML* (2006, free PDF) for probabilistic foundations. |
| Transformers / LLMs | Vaswani et al., *Attention Is All You Need* (arXiv 1706.03762, NeurIPS 2017). Stanford **CS336 Language Modeling from Scratch** (Spring 2026, Hashimoto & Liang). Karpathy **Neural Networks: Zero to Hero**. Jurafsky & Martin, *Speech and Language Processing* 3rd ed. draft (latest 2026-08-19). |
| Computer vision | Stanford **CS231n** (Spring 2026). |
| Practical DL | **fast.ai Practical Deep Learning for Coders** (Part 1, 2022; some library APIs dated). |
| ML systems / MLOps | ★ Chip Huyen, *Designing Machine Learning Systems* (2022). *AI Engineering* (2025). Google **Rules of ML** (Zinkevich). Sculley et al. 2015. |
| AI safety / governance | NIST AI RMF + GenAI profile; OWASP LLM Top 10 2025 (a 2026 list and an Agentic Top 10 are also linked from the same site). |
| Protocols | MCP spec (version-pinned). |

### Planned module: Data science / statistical learning

| Need | Source |
|---|---|
| Core statistical learning | ★ James, Witten, Hastie, Tibshirani (+ Taylor), *ISLR2* / *ISLP* (Python). PDFs are linked from statlearning.com. Stanford **CS229** (Summer 2026 offering). |
| Applied ML API facts | **scikit-learn User Guide** (1.9.1). Primary for estimator behaviour and defaults. |
| Gentle intro | **Google Machine Learning Crash Course** (refreshed; covers LLMs, production ML and fairness). |
| Probability / Bayesian | Bishop *PRML*. |

### Interview preparation (reputable)

- **DDIA 2e** is the single most-cited system-design reference for data roles.
- **CMU 15-445** lectures for database internals questions.
- **DataLemur** (Nick Singh, author of *Ace the Data Science Interview*) for SQL and DS questions tagged by company.
- **Chip Huyen, *Machine Learning Interviews Book*** (free; 200+ questions).
- **DataTalksClub Data Engineering Zoomcamp** (free, 9 weeks: Docker/Terraform, orchestration, BigQuery, dbt, Spark, Kafka) for hands-on portfolio work.
- **Kimball techniques index** for dimensional modelling questions. Interviewers use its exact terminology (SCD types, grain, conformed dimensions).

---

## 3. Sources to avoid (or downgrade)

| Category | Why | What to do instead |
|---|---|---|
| SEO tutorial and content-farm sites (generic "Top 50 interview questions" pages, AI-generated listicles, Medium/Dev.to posts with no author track record) | Copy one another, carry errors over (e.g. "SCD Type 4 = history table"), are undated, cite nothing | Kimball techniques, official docs |
| Vendor comparison and marketing pages ("Lakehouse vs warehouse", "X is 10× faster than Snowflake", the medallion pitched as a standard) | Funnel to a product; benchmarks are chosen to favour it | Peer-reviewed paper + Jepsen + vendor docs only for the vendor's own behaviour |
| Unversioned or old docs (Kafka ≤ 2.x ZooKeeper-era guides, Airflow 1.x/2.x tutorials, dbt pre-1.9 snapshot syntax, Spark 2.x RDD-first tutorials) | Defaults and APIs have changed (e.g. Kafka idempotence is now on by default; Airflow 3) | Docs pinned to the current version |
| DDIA **1st edition** (2017) as the only reference | Superseded by the 2nd edition (2026) | DDIA 2e |
| LLM-generated answers (including ChatGPT/Claude output) as a citation | Not a source; may hallucinate | Use only to find primaries, then open them |
| Leaked "real interview question" dumps and paywalled brain-dump sites | Unverifiable; may breach NDAs | DataLemur, MLIB, Zoomcamp |
| Wikipedia as the final word | Good for orientation but secondary and changeable (e.g. its SCD Type 4 definition differs from Kimball's) | Follow its references to the primaries |
| Vendor-authored "papers" used as neutral evidence (the Lakehouse CIDR paper and Delta paper are peer-reviewed but written by Databricks) | Conflict of interest on comparative claims | Cite them for design facts; get comparisons from neutral sources |

---

## 4. Spot-check of three lessons

The check covered the `say`, `deep`, `quiz` and `rules` text against the primary sources opened. Verdict: **mostly accurate; 2 substantive errors and 4 precision/staleness issues.** Nothing was changed in the site.

### 4.1 `transactions-acid` (foundations2.js)

Correct:
- PostgreSQL's default level is Read Committed.
- Repeatable Read still allows serialization anomalies (write skew).
- Serializable prevents all anomalies, but transactions may fail and must be retried.
- WAL is flushed before commit and replayed (REDO) after a crash.
- `FOR UPDATE` locks the row and makes the other writer wait.

Problems:
1. **Error (step "Isolation: two phones at once").** The step says "use a stricter isolation level, so the second transfer waits and then sees the real balance." That's wrong for Postgres. Under Repeatable Read or Serializable, the second updater waits and then **fails** with `could not serialize access due to concurrent update`, and the app must retry. Only `SELECT … FOR UPDATE` under Read Committed waits and then returns the updated row. Suggested fix: "…or use a stricter isolation level, where the second transfer fails with a serialization error and must be retried."
2. **Incomplete (deep table).** In PostgreSQL, Repeatable Read also prevents **phantom reads**, and it prevents lost updates by raising that serialization error. The table lists only "+ non-repeatable reads". Add "phantoms (in Postgres), lost updates (by aborting)".
3. **Narrative inconsistency.** Step 5 introduces `CHECK (balance >= 0)`, then step 6 shows the wallet reaching −100 SAR. With that constraint the second update would be rejected. Also, `UPDATE … SET balance = balance - 200` under Read Committed re-checks the row after waiting. The race comes from the *app-side* read-then-check. Suggest saying "without the constraint" in step 6, or showing the app computing an absolute new balance.

### 4.2 `scd` (modeling.js)

Correct: definitions of Types 0, 1, 2, 3 and 6 (Type 6 = 1+2+3); facts store the surrogate key valid at event time; "don't SCD2 fast-changing attributes" (Kimball recommends a mini-dimension).

Problems:
1. **Error / conflation (deep "All the types").** Type 4 is shown as "Separate history / mini-dimension". Kimball defines **Type 4 only as "Add mini-dimension"**. The "separate history table" meaning is a non-Kimball usage that circulates on secondary sites. The table also omits **Types 5 and 7**, which Kimball lists (5 = mini-dimension + Type 1 outrigger; 7 = dual Type 1 and Type 2 dimensions). Interviewers who use Kimball terms may probe this.
2. **dbt precision.** The lesson says to use 9999-12-31 for open rows and that "dbt snapshots do this for you". By default dbt sets **`dbt_valid_to` to NULL** for current rows. A far-future date needs the `dbt_valid_to_current` config (dbt v1.9+).
3. **Stale syntax.** The `{% snapshot %}` block with `config(... strategy='check' ...)` is the pre-1.9 style. dbt now documents YAML snapshot config and **recommends the `timestamp` strategy**, with `check` for sources that have no reliable `updated_at`.

### 4.3 `kafka` + `delivery-semantics` (streaming.js)

Correct against the Kafka 4.4 docs:
- Keyed records are hashed to a partition.
- Partitions are totally ordered, with no global order across a topic.
- Each partition is consumed by exactly one consumer per consumer group.
- Commit-then-process gives at-most-once; process-then-commit gives at-least-once.
- At-least-once is the default.
- Exactly-once comes via Kafka Streams and transactions.
- `acks=all` and idempotent producers work as described.

Problems:
1. **Staleness.** "a group can't have more active consumers than partitions" is true for classic **consumer groups**. Kafka now also has **share groups** (KIP-932, "Queues for Kafka", accepted), where "the number of consumers in a share group can exceed the number of partitions". Add a one-line caveat to the rule and quiz explanation.
2. **Defaults.** In current Kafka, `enable.idempotence` defaults to **true** and `acks` defaults to **all**. The lesson presents them as settings you must turn on. Rephrase as "keep the defaults (`acks=all`, idempotence on) and don't override them". `min.insync.replicas=2` and RF 3 are still explicit choices.

---

## 5. Sources table (all opened 2026-11-24 unless noted)

| Title | URL | Type | Trust 1–5 | Why |
|---|---|---|---|---|
| Kleppmann, "Designing Data-Intensive Applications 2e" (author announcement) | https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html | Book (author page) | 5 | Confirms the 2nd ed., March 2026, with Chris Riccomini; canonical DDIA reference |
| PostgreSQL docs: Transaction Isolation | https://www.postgresql.org/docs/current/transaction-iso.html | Official docs (PG 19) | 5 | Primary for isolation levels and serialization errors |
| PostgreSQL docs: Explicit Locking | https://www.postgresql.org/docs/current/explicit-locking.html | Official docs | 5 | Primary for `SELECT FOR UPDATE` semantics |
| PostgreSQL docs: WAL Introduction | https://www.postgresql.org/docs/current/wal-intro.html | Official docs | 5 | Primary for durability and REDO; states PG 19 release date |
| Kimball Group: Dimensional Modeling Techniques | https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/ | Canonical methodology | 5 | Original authors; SCD types 0–7 |
| Kimball Group: SCD Type 4 | https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-4/ | Canonical methodology | 5 | Defines Type 4 as a mini-dimension |
| Kimball Group: The Data Warehouse Toolkit, 3rd ed. | https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/ | Book | 5 | Kimball & Ross, Wiley 2013 |
| Fundamentals of Data Engineering (O'Reilly) | https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/ | Book | 4 | Lifecycle framing, tool-agnostic. *Page returned 403 to the fetcher; details confirmed via search listing* |
| Chip Huyen: Books | https://huyenchip.com/books/ | Books (author page) | 4 | Lists *AI Engineering* (2025), *Designing ML Systems* (2022), *ML Interviews* |
| Chip Huyen: ML Interviews Book | https://huyenchip.com/ml-interviews-book/ | Interview prep | 4 | Free; 200+ graded questions; expert author |
| Goodfellow, Bengio, Courville: Deep Learning | https://www.deeplearningbook.org/ | Book (free) | 4 | Canonical DL theory; 2016, so pre-transformer era |
| Bishop & Bishop: Deep Learning: Foundations and Concepts | https://www.bishopbook.com/ | Book (free online) | 5 | Modern, rigorous; errata maintained |
| Bishop: Pattern Recognition and Machine Learning | https://www.microsoft.com/en-us/research/publication/pattern-recognition-machine-learning/ | Book (free PDF) | 5 | Classic probabilistic ML |
| An Introduction to Statistical Learning (ISLR/ISLR2/ISLP) | https://www.statlearning.com/ | Book (PDFs) | 5 | Canonical DS text, R and Python editions |
| Jurafsky & Martin: Speech and Language Processing 3e draft | https://web.stanford.edu/~jurafsky/slp3/ | Book (draft) | 5 | NLP/LLM text; draft updated 2026-08-19 |
| MapReduce (OSDI 2004) | https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/ | Paper | 5 | Foundational; peer-reviewed |
| The Google File System (SOSP 2003) | https://research.google/pubs/the-google-file-system/ | Paper | 5 | Foundational distributed storage |
| Bigtable (OSDI 2006) | https://research.google/pubs/bigtable-a-distributed-storage-system-for-structured-data/ | Paper | 5 | Wide-column foundation |
| Dremel (VLDB 2010) | https://research.google/pubs/dremel-interactive-analysis-of-web-scale-datasets-2/ | Paper | 5 | Columnar nested storage; basis of BigQuery and Parquet ideas |
| Spanner (OSDI 2012) | https://research.google/pubs/spanner-googles-globally-distributed-database-2/ | Paper | 5 | Global consistency, TrueTime |
| Resilient Distributed Datasets (NSDI 2012) | https://www.usenix.org/conference/nsdi12/technical-sessions/presentation/zaharia | Paper | 5 | Spark's foundation |
| The Dataflow Model (PVLDB 2015) | https://research.google/pubs/the-dataflow-model-a-practical-approach-to-balancing-correctness-latency-and-cost-in-massive-scale-unbounded-out-of-order-data-processing/ | Paper | 5 | Event time, watermarks, windows |
| Akidau: Streaming 101 | https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/ | Article (expert) | 4 | Author of the Dataflow model; accessible |
| Kafka: a Distributed Messaging System for Log Processing (NetDB 2011) | https://www.odbms.org/2011/01/kafka-a-distributed-messaging-system-for-log-processing/ | Paper (listing) | 4 | Original Kafka paper by its creators; workshop venue |
| Lakehouse (CIDR 2021) | https://vldb.org/cidrdb/2021/lakehouse-a-new-generation-of-open-platforms-that-unify-data-warehousing-and-advanced-analytics.html | Paper | 4 | Peer-reviewed; vendor-authored (Databricks), so downgraded for comparative claims |
| Delta Lake (PVLDB 13, 2020) | https://www.vldb.org/pvldb/vol13/p3411-armbrust.pdf | Paper | 4 | Peer-reviewed; vendor-authored |
| Attention Is All You Need | https://arxiv.org/abs/1706.03762 | Paper | 5 | Transformer origin |
| Hidden Technical Debt in ML Systems (NIPS 2015) | https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems | Paper | 5 | Canonical ML-systems risk paper |
| Apache Kafka: Producer configs (4.4) | https://kafka.apache.org/44/configuration/producer-configs/ | Official docs | 5 | Current defaults (`enable.idempotence=true`, `acks=all`) |
| Apache Kafka: Design (4.4) | https://kafka.apache.org/44/design/design/ | Official docs | 5 | Delivery semantics, ordering, consumer groups |
| KIP-932: Queues for Kafka | https://cwiki.apache.org/confluence/display/KAFKA/KIP-932%3A+Queues+for+Kafka | Design proposal (ASF) | 5 | Share groups; consumers can exceed partitions |
| Apache Iceberg: Spec | https://iceberg.apache.org/spec/ | Spec | 5 | Primary for table-format semantics (docs 1.12.0) |
| Delta Lake docs | https://docs.delta.io/ | Official docs | 4 | Primary for Delta behaviour; Linux Foundation project with Databricks roots |
| Apache Spark docs (4.3.0) | https://spark.apache.org/docs/latest/ | Official docs | 5 | Primary for Spark behaviour |
| Spark Structured Streaming guide | https://spark.apache.org/docs/latest/streaming/index.html | Official docs | 5 | Exactly-once via checkpoint + WAL |
| Apache Flink docs (2.3) | https://nightlies.apache.org/flink/flink-docs-stable/ | Official docs | 5 | Primary for Flink |
| Flink: Timely stream processing (event time/watermarks) | https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/ | Official docs | 5 | Watermark definition |
| Apache Airflow docs (3.4.0) | https://airflow.apache.org/docs/apache-airflow/stable/index.html | Official docs | 5 | Primary; Airflow 3 era |
| dbt docs: Snapshots | https://docs.getdbt.com/docs/build/snapshots | Official docs (vendor) | 4 | Primary for dbt; NULL `dbt_valid_to` default; `dbt_valid_to_current` |
| dbt docs: Semantic Layer | https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl | Official docs (vendor) | 4 | MetricFlow semantic layer; paid-tier feature |
| Databricks: Medallion architecture glossary | https://www.databricks.com/glossary/medallion-architecture | Vendor glossary | 3 | Originates the term, but it's marketing framing |
| scikit-learn User Guide (1.9.1) | https://scikit-learn.org/stable/user_guide.html | Official docs | 5 | Primary for estimator behaviour |
| Model Context Protocol: Specification | https://modelcontextprotocol.io/specification/latest | Spec | 5 | Only primary source for MCP (rev. 2026-07-28) |
| Anthropic: Building effective agents | https://www.anthropic.com/engineering/building-effective-agents | Vendor engineering essay | 3 | Influential workflow-vs-agent framing; vendor-authored |
| NIST AI Risk Management Framework | https://www.nist.gov/itl/ai-risk-management-framework | Standard (gov) | 5 | AI RMF 1.0 + GenAI profile (NIST-AI-600-1) |
| OWASP Top 10 for LLM Applications 2025 | https://genai.owasp.org/llm-top-10/ | Community standard | 4 | Widely adopted LLM security taxonomy |
| Google: Rules of Machine Learning | https://developers.google.com/machine-learning/guides/rules-of-ml | Practitioner guide | 4 | Zinkevich; battle-tested ML engineering advice |
| Google: Machine Learning Crash Course | https://developers.google.com/machine-learning/crash-course | Course | 4 | Free, refreshed; vendor-hosted but neutral content |
| CMU 15-445/645 Intro to Database Systems | https://15445.courses.cs.cmu.edu/ | Course | 5 | Top DB internals course (Fall 2026, Patel; Pavlo's earlier terms are recorded) |
| Stanford CS229 Machine Learning | https://cs229.stanford.edu/ | Course | 5 | Canonical ML course |
| Stanford CS231n | https://cs231n.stanford.edu/ | Course | 5 | Canonical DL/CV course (Spring 2026) |
| Stanford CS336 Language Modeling from Scratch | https://cs336.stanford.edu/ | Course | 5 | LLM internals (Spring 2026, Hashimoto & Liang) |
| fast.ai Practical Deep Learning for Coders | https://course.fast.ai/ | Course | 4 | Practical, expert; 2022 edition |
| Karpathy: Neural Networks: Zero to Hero | https://karpathy.ai/zero-to-hero.html | Course (video) | 4 | Builds GPT from scratch; expert author, not peer-reviewed |
| Use The Index, Luke (Markus Winand) | https://use-the-index-luke.com/ | Book (free web) | 5 | Best neutral index and SQL-performance reference |
| Jepsen analyses | https://jepsen.io/analyses | Independent testing | 5 | Empirical evidence about distributed DB guarantees |
| DataTalksClub DE Zoomcamp | https://github.com/DataTalksClub/data-engineering-zoomcamp | Course (free) | 4 | Hands-on, current tools; community-maintained |
| DataLemur | https://datalemur.com/ | Interview prep | 3 | Good SQL/DS practice; commercial and partly paywalled |

Not included because they weren't opened successfully: Jay Kreps "The Log" (LinkedIn URL returned 404); the O'Reilly DDIA 2e catalog page (403); Data Vault 2.0 book (not opened).
