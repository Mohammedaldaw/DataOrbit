# Data Pipelines, Orchestration, Quality and Governance: interview concepts and best sources (researched 2026-12-16)

Note on method: about 15 tool calls. Version facts and current-state claims (Airflow 3.x, dbt strategies, Debezium 3.7, GX Core 1.25, Zoomcamp 2027, Unity Catalog ABAC) were checked against primary docs this session and are cited. The concept checklists under "Inferences" are expert synthesis of standard DE interview material. They are not each tied to a fetched page, so the writer should treat them as curriculum guidance, not cited facts.

---

## Q1. ETL vs ELT vs reverse ETL; batch ingestion; full vs incremental; high-watermark

### Takeaway
Interviewers expect you to explain *why* ELT won in the cloud (cheap warehouse compute, keep raw data for replay), and how incremental loads work: high-watermark columns, plus their failure modes (late updates, deletes, clock skew). Reverse ETL is the "activation" leg: warehouse to SaaS tools.

### Cited Findings
- Databricks recommends that bronze keep raw data appended incrementally "for reprocessing and audit". This is the ELT argument: land raw first, transform later. — [Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)
- dbt's `is_incremental()` pattern filters only new data on incremental runs. The docs example uses a lookback (`>= dateadd(day, -3, current_date)`), which is the standard high-watermark-with-overlap technique. — [dbt incremental strategy](https://docs.getdbt.com/docs/build/incremental-strategy)
- A safe backfill reruns a bounded range with idempotent writes and matching pipeline state. Idempotent writes make overlap safe but do not prove completeness. — [dlt: data backfill](https://dlthub.com/discover/data-backfill)

### Inferences
Concept checklist (interviewer expectations):
- **ETL**: transform before load. Use it for PII scrubbing before landing, legacy on-prem, or limited target compute. **ELT**: load raw, then transform in the warehouse/lakehouse with SQL/dbt. Benefits: replayability, schema-on-read, analysts own the transforms. **Reverse ETL** (Hightouch, Census): sync modeled warehouse data back to CRM/ads/support tools. Follow-ups: API rate limits on the destination, upserts by external ID, and "the warehouse becomes operational, so SLAs matter".
- Typical question: "Is ELT always better?" Good answer: no. Compliance (never land raw PII), very high volume that is costly to store raw, and streaming enrichment can all favor ETL. EtLT (light cleanup at load) is a common hybrid.
- **Full load**: simple, self-healing, captures deletes. Becomes expensive as data grows. **Incremental**: cheap and fast. Risks: missed updates, deletes, and drift over time. Many teams run incremental daily plus a periodic full refresh or reconciliation.
- **High-watermark**: store max(updated_at) or max(id) from the last successful run, and query `> watermark`. Trick questions:
  - Use `>=` plus dedup, or a lookback window, because of same-timestamp ties and transactions that commit late with earlier timestamps.
  - An `updated_at` the app does not maintain gives silently missed rows.
  - An auto-increment id does not catch updates.
  - Hard deletes are invisible, so you need CDC, soft deletes, or a full key reconciliation.
  - Commit the watermark only *after* the data commit, ideally in the same transaction or in state that the target owns.
  - Watch timezones.
- Batch ingestion patterns: file drops (S3 landing plus manifest or `_SUCCESS` marker), DB extracts (JDBC partitioned reads by key range), API pulls, SaaS connectors (Fivetran/Airbyte/dlt). Formats: CSV vs Parquet/Avro (schema, compression, splittability).

### Gaps
- No single authoritative primary source defines reverse ETL. Vendor blogs (Hightouch/Census) are the main material and were not fetched.

---

## Q2. API ingestion: pagination, rate limits, retries/backoff/jitter, OAuth, webhooks, schema drift

### Takeaway
The canonical depth expected: cursor/keyset beats offset for large or changing datasets, retries must use exponential backoff with jitter and require idempotent operations, and webhooks need signature verification, dedup and a reconciliation poll.

### Cited Findings
- AWS's Builders' Library article "Timeouts, retries and backoff with jitter" has moved to AWS Builder Center. It is the classic primary reference on retry amplification, jitter and timeouts. — [AWS Builder Center (new URL)](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) (the old URL https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ returns a 301 to it; content not fetched)
- Data might be written successfully even when a later step fails, so retries need idempotent writes. — [AWS Builder Center: idempotency in data engineering](https://builder.aws.com/content/3KRPncjQ8wxZEvkwfQDZsbWrsNb/idempotency-in-data-engineering-how-to-make-data-pipelines-safe-to-rerun)

### Inferences
Concept checklist:
- **Offset/limit**: simple. Rows shift when data is inserted or deleted mid-scan, which causes duplicates or skips, and `OFFSET N` is O(N) on the DB. **Cursor (opaque token)**: stable, and the server controls it. You cannot jump to page N. **Keyset/seek** (`WHERE (created_at,id) > (:last_ts,:last_id) ORDER BY created_at,id LIMIT k`): fast with an index and stable. It needs a unique, ordered tie-breaker. Also cover page-number and link-header (RFC 8288 `Link: rel="next"`) styles.
- **Rate limits**: HTTP 429 plus `Retry-After`, and X-RateLimit-Remaining headers. Client-side token bucket. Concurrency caps. Respect quotas across parallel workers.
- **Retries**: retry only transient errors (429, 5xx, timeouts), never 4xx like 400/401/404 without a fix. Use exponential backoff with *full jitter* (sleep = random(0, base*2^n)) to avoid thundering herds, plus max attempts and a retry budget. Do not retry at every layer, because amplification multiplies. Make POSTs safe with idempotency keys.
- **Auth**: API keys, Basic, OAuth 2.0. Know the client-credentials flow (machine-to-machine), the authorization-code flow (user consent, refresh tokens), token expiry and refresh, and storing secrets in a vault, never in code.
- **Webhooks** (push) vs polling (pull). Covers: HMAC signature verification, at-least-once delivery (dedupe on event id), out-of-order events, returning 2xx fast and processing async via a queue, and a periodic reconciliation poll for missed events.
- **Schema drift**: new, removed or renamed fields and type changes. Strategies: land raw JSON/VARIANT in bronze, schema evolution (Delta `mergeSchema`, dbt `on_schema_change`: ignore / fail / append_new_columns / sync_all_columns), schema registry with compatibility modes (BACKWARD/FORWARD/FULL), alerting, and data contracts.

### Gaps
- The AWS article body was not fetched after the redirect. Its specific quotes are not verified.
- The dbt `on_schema_change` options are from domain knowledge. The fetched dbt page did not cover them (doc: https://docs.getdbt.com/docs/build/incremental-models).

---

## Q3. Change data capture (CDC)

### Takeaway
Log-based CDC (Debezium reading the WAL/binlog) is the default answer. It captures deletes, has low source overhead, and keeps transaction order. Know snapshot+stream handoff, incremental snapshots, tombstones, per-key ordering, the outbox pattern, and replication-slot/WAL risks.

### Cited Findings
- Debezium's current stable docs are version 3.7 (example payload `3.7.1.Final`). — [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)
- Snapshot modes: `initial` (default), `always`, `initial_only`, `no_data`, `when_needed`, `configuration_based`, `custom`. — [Debezium PostgreSQL](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)
- Incremental snapshots are triggered by `execute-snapshot` signals (a signaling table or a Kafka topic). They run in chunks (default 1024 rows) using watermarks, so streaming continues during the snapshot. Read-only incremental snapshots need PostgreSQL 13+. Blocking snapshots pause streaming instead. — [Debezium PostgreSQL](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)
- Event value has `before`, `after`, `source` (incl. `txId`, `lsn`, `snapshot`), `op` (`c`, `r` seen; also `u`, `d`), and timestamps. Key = primary key. — [Debezium PostgreSQL](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)
- Postgres CDC uses logical decoding (`pgoutput`, built in since PG10). The connector resumes from the last recorded LSN. It does not capture DDL, and `pgoutput` does not capture generated columns. — [Debezium PostgreSQL](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)
- Outbox pattern: the app writes an event row (`id`, `aggregatetype`, `aggregateid`, `type`, `payload`) to an outbox table in the same DB transaction. The Debezium Outbox Event Router SMT routes on `aggregatetype` to topic `outbox.event.<type>`, and `aggregateid` becomes the message key, which keeps per-aggregate ordering within a partition. Consumers can dedup on `id`. The outbox should be insert-only. — [Debezium Outbox Event Router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)

### Inferences
Concept checklist:
- **Query-based** (polling on updated_at): easy, but misses hard deletes and intermediate states, and loads the source. **Trigger-based** (shadow/audit tables): catches everything, but adds write overhead to OLTP and is brittle. **Log-based** (WAL, MySQL binlog, Oracle redo/LogMiner, SQL Server CDC tables): low impact, complete, ordered. Needs DB privileges and replication config.
- **Deletes**: a Debezium delete event (`op=d`, `after=null`) is followed by a Kafka **tombstone** (null value, same key) so log compaction can drop the key (`tombstones.on.delete`, default true). Sinks must handle soft vs hard delete. The `ExtractNewRecordState` SMT flattens envelopes and can rewrite deletes (`__deleted` field).
- **Ordering**: guaranteed per key (partition by PK) within a partition, not globally across tables or partitions. Cross-table transactional consistency requires transaction metadata (`transaction.total_order`) or the outbox pattern.
- **Delivery**: at-least-once. On connector restart you may see replays, so sinks must be idempotent (MERGE on PK, keeping the latest LSN/ts).
- **Risks**: an inactive Postgres replication slot makes the WAL grow until the disk fills (a classic war story). Use heartbeats (`heartbeat.interval.ms`) on low-traffic DBs. Schema changes need a schema registry.
- **Outbox vs dual write**: writing to the DB and Kafka separately risks inconsistency when either write fails. The outbox makes it atomic via a single DB transaction. CDC then publishes it.
- Applying CDC into a lake: MERGE into Delta/Iceberg/Hudi, dedup by key taking the max LSN, or Databricks `APPLY CHANGES`/AUTO CDC (SCD1/SCD2).

### Gaps
- The delete/tombstone section of the Debezium PG page was beyond the fetched text. Tombstone details come from domain knowledge (see https://debezium.io/documentation/reference/stable/connectors/postgresql.html#postgresql-tombstone-events, anchor unverified).

---

## Q4. Medallion architecture and alternatives

### Takeaway
Bronze = raw, append-only; silver = validated/deduped/conformed; gold = business-level, dimensionally modeled. Databricks itself says it is a recommended practice, not a requirement.

### Cited Findings
- Bronze holds unvalidated source data in its original format, appended incrementally. Store most fields as string/VARIANT/binary to guard against schema changes. — [Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)
- Databricks "does not recommend writing to silver tables directly from ingestion". Silver keeps at least one validated non-aggregated representation of each record. — [Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)
- Gold aligns with business functions and precomputes aggregates (e.g., materialized views). Multiple gold layers per domain (HR, finance) are acceptable. Aggregates may live in silver. History is usually queried from silver. — [Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)
- "Following the medallion architecture is a recommended best practice but not a requirement." — [Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)
- Microsoft Fabric also documents medallion for OneLake: https://learn.microsoft.com/en-us/fabric/onelake/onelake-medallion-lakehouse-architecture (URL from domain knowledge, not fetched this session).

### Inferences
- Alternatives and equivalents interviewers accept: dbt's staging, intermediate and marts layers (the same idea in a warehouse); the classic raw/landing, staging/ODS, EDW (Inmon) and data marts; Kimball dimensional only; Data Vault 2.0 (hubs, links, satellites) as a silver-like integration layer; data mesh (domain-owned data products; medallion can exist inside each domain).
- Trick questions:
  - "Is gold always aggregated?" No: it can be star schemas at grain.
  - "Can you skip silver?" Yes for simple sources, but you lose a reusable, conformed layer.
  - "Where do PII and quality checks go?" Quarantine bad rows between bronze and silver, and mask or tokenize at silver.
  - Cost criticism: 3x storage and latency.

### Gaps
- None material.

---

## Q5. Idempotency, determinism, MERGE/upsert, backfills, late data, partition overwrite

### Takeaway
The three idempotent write patterns are partition overwrite, MERGE on a correct key, and delete-then-insert for the run's slice. Determinism means outputs depend only on the logical date/interval inputs, never on `now()`.

### Cited Findings
- Partition overwrite, MERGE and delete-then-insert are the three main idempotent write patterns. Picking the wrong key silently breaks idempotency. — [datadriven.io lesson](https://datadriven.io/learn/pa_idempotency_intermediate) (secondary source)
- Delete-then-insert is the most common starting point. UPSERT/MERGE are alternatives that make reprocessing a date range safe. — [DataCamp Airflow course](https://campus.datacamp.com/courses/building-data-pipelines-with-airflow/dynamic-and-data-aware-pipelines?ex=9) (secondary)
- dbt `insert_overwrite` replaces whole partitions. `merge` without `unique_key` behaves like append. `incremental_predicates` limit the target scan during MERGE. `microbatch` processes time-series data in `event_time` batches, supports parallel batch execution, and is supported on all major adapters except ClickHouse. — [dbt incremental strategy](https://docs.getdbt.com/docs/build/incremental-strategy)
- Databricks documents one-time "append once" backfill flows that stay in the pipeline definition for audit. — [Databricks backfill](https://docs.databricks.com/aws/en/ldp/flows-backfill)

### Inferences
Concept checklist:
- **Idempotent** means running N times gives the same result as running once. Opposite: blind `INSERT`/append on retry.
- **Deterministic** means use `{{ data_interval_start }}`/logical date, not `current_date`. Avoid nondeterministic `ROW_NUMBER()` without a total order, and random UUIDs as keys. Use hash surrogate keys instead.
- **MERGE** pitfalls: duplicate source keys raise errors ("multiple source rows matched"), so dedup first with `QUALIFY ROW_NUMBER()`. Full target scans need partition predicates. Handle deletes with `WHEN MATCHED AND op='d' THEN DELETE`. Out-of-order updates: only update if `source.ts > target.ts`.
- **Partition overwrite**: Spark `spark.sql.sources.partitionOverwriteMode=dynamic` vs static (static can wipe the whole table). Delta `replaceWhere`. BigQuery partition decorators / `insert_overwrite`.
- **Backfills**: chunk by partition, limit concurrency, isolate from production schedules, and have downstream dependents rerun. Airflow 3 backfills are scheduler-managed (see Q6). Cost and quotas apply.
- **Late data**: event time vs processing time. Use lookback windows (reprocess the last N days) or watermarks in streaming. Restate aggregates, version or flag restated metrics, and agree with the business on the lateness SLA.
- **Reprocessing** requires immutable raw (bronze) retention plus versioned code.

### Gaps
- Start Data Engineering (https://www.startdataengineering.com/) has well-known articles on idempotent pipelines and backfills. Search did not surface the specific article URLs, so they are unverified.

---

## Q6. Orchestration: Airflow, Dagster, Prefect

### Takeaway
Airflow 3.x (latest 3.4.1, Dec 2026) changed many interview-classic facts: SubDAGs and SLAs are gone, `execution_date` is gone, Datasets became Assets, `catchup` now defaults to False, and the Task SDK and API server decouple workers from the DB. Candidates quoting Airflow 2 answers will look dated. Dagster's asset-centric model is the main contrast question.

### Cited Findings
- Latest Airflow: **3.4.1 (2026-12-11)**. Airflow 3.0.0 was released 2025-04-22. — [Airflow release notes](https://airflow.apache.org/docs/apache-airflow/stable/release_notes.html)
- Removed in Airflow 3:
  - SubDAGs (use TaskGroups, Assets, data-aware scheduling).
  - SequentialExecutor (use LocalExecutor).
  - CeleryKubernetes and LocalKubernetes executors (use multiple-executor config).
  - SLAs (replaced by **Deadline Alerts**).
  - REST `/api/v1` (now FastAPI `/api/v2`).
  - Context keys `execution_date`, `prev_ds`, `next_ds`, `yesterday_ds`.
  - Direct metadata-DB access from task code (use the Task Execution API).

  — [Upgrading to Airflow 3](https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html)
- Renamed or moved: `airflow.datasets.Dataset` became `airflow.sdk.Asset`. Bash/PythonOperator moved to `apache-airflow-providers-standard`. The webserver became `airflow api-server`, and there is a separate `airflow dag-processor`. The Task SDK (`airflow.sdk`) is the stable authoring interface. Simple Auth is the default (FAB is optional). — [Upgrading to Airflow 3](https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html)
- Changed defaults: `catchup_by_default=False`. `create_cron_data_intervals=False`, so bare cron uses `CronTriggerTimetable` (no data interval) unless set. Manual runs do not assume data_interval = logical_date. `xcom_pull()` without `task_ids` searches only the current task. — [Upgrading to Airflow 3](https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html)
- Dagster docs moved from docs.dagster.io to **https://dagster.io/docs/** (308 redirect, e.g. https://dagster.io/docs/guides/build/assets). — observed redirect this session.

### Inferences
Airflow checklist:
- DAG, task, operator vs sensor vs hook vs provider. TaskFlow `@task`. Dynamic task mapping (`.expand`). TaskGroups.
- XCom: small metadata only, not datasets. Use a custom XCom backend for large data.
- Sensors: poke vs reschedule mode, plus deferrable operators/triggerer (frees worker slots).
- Scheduling: logical date and data interval, timetables, catchup and backfill. Asset-triggered (data-aware) scheduling.
- Retries, `retry_delay`, `retry_exponential_backoff`. Trigger rules (all_success, one_failed, all_done, none_failed). `depends_on_past`. Pools, priority weights, `max_active_runs`.
- Executors: Local, Celery, Kubernetes, plus multi-executor in 3.x.
- Idempotent tasks. "Airflow is an orchestrator, not a compute engine": avoid heavy processing on workers and top-level code in DAG files (parse time).
- Classic trick: a DAG with `start_date` 2026-01-01 and a daily schedule. The first run's logical date is 2026-01-01, but it runs after that interval ends. Under Airflow 3, a bare cron uses CronTriggerTimetable semantics.

Dagster checklist:
- Software-defined assets (`@asset`): declare *what* data should exist, with dependencies inferred from function parameters.
- Materializations. Partitions and backfills per partition. Asset checks (quality as first-class). Declarative automation (automation conditions) vs schedules and sensors. IO managers / resources.
- Built-in lineage and catalog view. dbt integration maps each model to an asset.
- Answer to "task-centric vs asset-centric": Airflow orchestrates steps. Dagster orchestrates data products and knows staleness.

Prefect checklist:
- Python-native `@flow`/`@task`, dynamic workflows with no DAG-at-parse requirement, work pools/workers, deployments, retries/caching, hybrid execution model.

General: dependency management, SLAs and freshness, alerting, observability, CI/CD for DAGs, environment promotion.

### Gaps
- Dagster asset page content not fetched (redirect only). Concepts above come from domain knowledge.
- Whether Airflow 3.x has scheduler-managed backfills and DAG versioning was not confirmed on the upgrade page. Both were announced Airflow 3.0 features per domain knowledge. Verify on the 3.0.0 release-note section.
- No Prefect docs were fetched (https://docs.prefect.io/).

---

## Q7. dbt

### Takeaway
Must-know: the five materializations, ref/source and the DAG, generic vs singular tests (plus unit tests), Jinja/macros, the five incremental strategies (append, merge, delete+insert, insert_overwrite, microbatch), and snapshots (timestamp vs check, hard_deletes options).

### Cited Findings
- Incremental strategies:
  - `append`: no dedup.
  - `merge`: SCD1-like upsert. Without `unique_key` it acts as append.
  - `delete+insert`.
  - `insert_overwrite`: partition replacement.
  - `microbatch`: `event_time` batches, parallelizable.
  - Custom strategies via `get_incremental_STRATEGY_sql` (not on BigQuery/Spark).
  - Support varies by adapter: e.g., BigQuery supports merge, insert_overwrite and microbatch only; Postgres has no insert_overwrite.
  - Extra options: `merge_update_columns`, `merge_exclude_columns`, `incremental_predicates`.

  — [dbt incremental strategy](https://docs.getdbt.com/docs/build/incremental-strategy)
- Snapshots implement SCD2. Strategies: `timestamp` (recommended, needs `updated_at`) and `check` (`check_cols`). Both see only the state at run time, so intermediate changes between runs are lost. — [dbt snapshots](https://docs.getdbt.com/docs/build/snapshots)
- Snapshot meta-fields: `dbt_valid_from`, `dbt_valid_to`, `dbt_scd_id`, `dbt_updated_at`, and `dbt_is_deleted` (with `hard_deletes: new_record`). `hard_deletes`: `ignore` (default) / `invalidate` / `new_record` (v1.9+). `dbt_valid_to_current` can be set to e.g. 9999-12-31. Snapshots are now configured in YAML with `relation:`. — [dbt snapshots](https://docs.getdbt.com/docs/build/snapshots)
- Snapshots ignore `--full-refresh`, so history cannot be rebuilt. The docs recommend a separate schema with restricted permissions and a uniqueness test on the source key. New columns get added, but removed columns are not dropped. — [dbt snapshots](https://docs.getdbt.com/docs/build/snapshots)

### Inferences
Checklist:
- **Materializations**: view (cheap, always fresh, slow to query); table (fast reads, full rebuild); incremental (large append/upsert facts); ephemeral (CTE inlined, cannot be queried directly, harder to debug); materialized_view (adapter-specific); snapshot (SCD2).
- **ref vs source**: `ref()` builds the DAG and resolves the environment schema. `source()` declares raw tables and enables `dbt source freshness` (warn_after/error_after with `loaded_at_field`).
- **Tests**: generic (unique, not_null, accepted_values, relationships), singular SQL tests (pass when the query returns 0 rows), packages (dbt-utils, dbt-expectations), severity (warn/error), `store_failures`, and **unit tests** (dbt 1.8+, mock inputs, run in CI). Model contracts (`contract: enforced: true`) plus constraints. Model versions.
- **Jinja/macros**: `{{ config() }}`, `{% if is_incremental() %}`, `{{ this }}`, `var()`, `env_var()`, `target`, `run_query`, `generate_schema_name` override, hooks.
- **Ops**: `dbt build`, selectors (`+model+`, `state:modified+`, `--defer`) for slim CI, `--full-refresh`, seeds, exposures, docs and lineage graph, packages.
- Trick questions:
  - "Incremental model with late-arriving data?" Use a lookback window plus merge/unique_key, or microbatch with `lookback`.
  - "What happens if unique_key is not unique?" Merge errors or duplicates, depending on the adapter.
  - "Snapshot vs incremental merge?" Snapshot keeps history (SCD2). Merge overwrites (SCD1).
  - "Ephemeral vs view?"

### Gaps
- dbt Learn course catalog (https://learn.getdbt.com/) not fetched. Known free courses include "dbt Fundamentals", "Advanced Materializations" and "Jinja, Macros, and Packages", per domain knowledge.
- dbt Fusion engine status in late 2026 not researched.

---

## Q8. Data quality, contracts, observability

### Takeaway
Know the dimensions, where tests live (dbt tests, GX, Soda, asset checks), shift-left data contracts (producer-owned schema plus semantics plus SLAs), and observability (freshness, volume, schema, distribution, lineage) with anomaly detection.

### Cited Findings
- Great Expectations is now branded **GX Core**, current version **1.25.0**. 0.18.x is the legacy line. — [GX docs](https://docs.greatexpectations.io/docs/core/introduction/)
- *Driving Data Quality with Data Contracts* (Andrew Jones, Packt, June 2023, 206 pp.). It has three parts: why contracts, culture change and automating governance, and a practical design/implementation guide with a sample implementation. The final chapter is a four-step contract design with producers and consumers. — [O'Reilly listing](https://www.oreilly.com/library/view/driving-data-quality/9781837635009/); search summary of Packt materials
- dbt `source freshness` and tests (see Q7). Dagster asset checks (see Q6).

### Inferences
Checklist:
- **Dimensions**: accuracy, completeness, consistency, timeliness/freshness, uniqueness, validity (format, range, domain), integrity (referential). Give one test example per dimension.
- **Where to test**: at ingestion (schema/contract), between layers (quarantine/dead-letter bad rows vs fail the pipeline: block vs warn), on outputs (reconciliation counts and sums vs source), plus CI tests on code.
- **Tools**:
  - dbt tests and dbt-expectations.
  - GX Core concepts: Data Context, Data Source, Data Asset, Batch Definition, Expectation, Expectation Suite, Validation Definition, Checkpoint, Data Docs. These are GX 1.x terms from domain knowledge.
  - Soda Core / SodaCL (YAML checks like `row_count > 0`, `missing_count(col) = 0`, `freshness(ts) < 1d`).
  - Delta Live Tables / Lakeflow expectations (warn/drop/fail).
  - Deequ (Spark).
- **Data contracts**: a producer-owned agreement covering schema, semantics, quality rules, SLAs, ownership and versioning. Enforced in CI and at runtime (schema registry compatibility). Open Data Contract Standard (ODCS, Bitol/LF AI & Data) is the emerging spec. Interview angle: contracts move quality "left" to producers and prevent upstream renames from breaking dashboards.
- **Observability** (Monte Carlo's "five pillars": freshness, volume, schema, distribution, lineage). Anomaly detection on row counts and null rates via seasonality-aware thresholds (z-score, MAD, Prophet-like). Alert fatigue. Incident management, SLA/SLO/SLI for data.
- Trick questions:
  - "Test vs monitor?" Tests are known-unknowns (explicit rules). Monitors catch unknown-unknowns.
  - "Who owns data quality?"
  - "What do you do when a check fails at 3am?" Circuit breaker, quarantine, communicate.

### Gaps
- Soda docs (https://docs.soda.io/) and ODCS (https://bitol-io.github.io/open-data-contract-standard/) not fetched. URLs from domain knowledge.
- The GX core-concept page was not reached (the intro page only links to an overview).

---

## Q9. Governance, security and privacy

### Takeaway
Expect PII classification and handling (masking, tokenization, hashing pitfalls), RBAC vs ABAC (tag-based policies), row filters and column masks, encryption at rest and in transit, GDPR erasure in immutable lakes (delete plus VACUUM plus backups, or crypto-shredding), catalogs, and OpenLineage.

### Cited Findings
- Unity Catalog row filters are boolean SQL UDFs (`ALTER TABLE ... SET ROW FILTER`). Column masks are SQL UDFs returning the original or a masked value (`ALTER COLUMN ... SET MASK`), one mask per column. — [Databricks row/column filters](https://docs.databricks.com/aws/en/tables/row-and-column-filters)
- **ABAC policies** are Databricks' recommended approach at scale. They attach at the catalog or schema level, apply automatically by governed tags, and table owners cannot override them. Dynamic views are the third option. — [Databricks row/column filters](https://docs.databricks.com/aws/en/tables/row-and-column-filters)
- Limitations: filters and masks cannot be applied to views, time travel and clones are not supported, and filters cannot reference tables with active filters. — [Databricks row/column filters](https://docs.databricks.com/aws/en/tables/row-and-column-filters)
- GDPR Art. 17: erasure "without undue delay" on grounds such as data no longer necessary, consent withdrawn, objection, unlawful processing, legal obligation, or a child's ISS data. Exceptions: freedom of expression, legal obligation or public task, public health, archiving/research/statistics, and legal claims. Controllers that made data public must inform other controllers. — [GDPR Art. 17 (gdpr-info.eu)](https://gdpr-info.eu/art-17-gdpr/); official text: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Delta Lake: deleted rows remain in old, unreferenced files until `VACUUM`. The default retention is 7 days, and VACUUM does not run automatically. After VACUUM you cannot time travel past retention. Log retention defaults to 30 days. — [Delta utility docs](https://docs.delta.io/latest/delta-utility.html)
- OpenLineage model: Dataset, Job, Run, plus extensible facets. Marquez is the reference implementation. Integrations include Airflow, Spark, Flink, dbt, Trino, Great Expectations. — [OpenLineage docs](https://openlineage.io/docs/)

### Inferences
Checklist:
- **PII handling**: discover and classify (tags), minimize, pseudonymize vs anonymize. Pseudonymized data is still personal data under GDPR. Unsalted hashing of emails/phones is reversible by dictionary attack, so use keyed HMAC or tokenization.
- **Masking**: static masking (copied, non-prod) vs dynamic masking (query time). **Tokenization**: vault-based or format-preserving. Detokenization is restricted.
- **Access control**: RBAC (roles get grants; simple, but role explosion) vs ABAC (policies on tags and user attributes; scales). Row-level security, column-level security. Least privilege, service principals, break-glass access, audit logs.
- **Encryption**: at rest (KMS, envelope encryption, CMK/BYOK) and in transit (TLS). Column-level encryption. **Crypto-shredding**: per-user keys, so deleting the key "erases" the data, including in backups. A good GDPR-in-lake answer.
- **Right to be forgotten in a lake**: maintain a user-id index of where PII lives, then `DELETE` from Delta/Iceberg tables, then VACUUM / expire snapshots (Iceberg `expire_snapshots` + `remove_orphan_files`). Delete from bronze/raw files, backups, ML features and downstream copies. Keep PII in a separate, narrow table keyed by a surrogate so only one table is rewritten. Enforce deadlines (GDPR is one month to respond under Art. 12). CCPA/CPRA: right to delete, opt-out of sale/share.
- **Catalogs**: Unity Catalog (Databricks; open-sourced UC under LF AI & Data), DataHub (LinkedIn origin, push-based metadata), Amundsen (Lyft, search-centric, less active), plus OpenMetadata, AWS Glue Data Catalog, Snowflake Horizon, Microsoft Purview. What they offer: search, ownership, glossary, tags, lineage, usage.
- **Lineage**: table vs column level; runtime (OpenLineage events) vs static (SQL parsing). Uses: impact analysis, root cause, compliance.
- Trick questions:
  - "Masking vs encryption vs tokenization?"
  - "Can you GDPR-delete from Kafka?" Retention and compaction with tombstones, or crypto-shredding.
  - "Does Delta DELETE remove data?" Not physically until VACUUM. Deletion vectors defer the rewrite further, so REORG ... APPLY (PURGE) is needed. That last part is domain knowledge, not verified this session.

### Gaps
- Delta deletion vectors and REORG PURGE behavior were not on the fetched page. CCPA official text (https://oag.ca.gov/privacy/ccpa) and the GDPR Art. 12 one-month deadline were not fetched. DataHub and Amundsen project status in 2026 was not checked.

---

## Best learning sources (consolidated; 3-6 per topic)

### Takeaway
Use official docs for version-sensitive facts (Airflow 3, dbt, Debezium). Use *Fundamentals of Data Engineering* plus *Designing Data-Intensive Applications* for the conceptual framing, and the Zoomcamp for free hands-on practice.

### Cited Findings
- **Data Engineering Zoomcamp (DataTalks.Club)**: free. The 2027 cohort starts 18 Jan 2027. Modules: Python/SQL/ingestion, workflow orchestration (retries, safe reruns, backfills), warehouses/lakehouses with Iceberg, analytics engineering with dbt Core + DuckDB (incremental models, quality), AI data platform (Bruin, assets, lineage), shipping and operating pipelines (Docker, CI). Terraform, Spark, Kafka and BigQuery are now in the 2026 archive as optional material. — [GitHub repo](https://github.com/DataTalksClub/data-engineering-zoomcamp)
- **Airflow 3 upgrade guide**: free, primary, essential for current interview answers. — [link](https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html)
- **dbt docs**: free. — [incremental strategy](https://docs.getdbt.com/docs/build/incremental-strategy), [snapshots](https://docs.getdbt.com/docs/build/snapshots)
- **Debezium docs**: free. — [PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html), [Outbox router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)
- **Databricks medallion and governance docs**: free. — [medallion](https://docs.databricks.com/aws/en/lakehouse/medallion), [row/column filters + ABAC](https://docs.databricks.com/aws/en/tables/row-and-column-filters)
- **Driving Data Quality with Data Contracts** (Andrew Jones): paid. — [O'Reilly](https://www.oreilly.com/library/view/driving-data-quality/9781837635009/)
- **GX Core docs**: free. — [docs](https://docs.greatexpectations.io/docs/core/introduction/)
- **OpenLineage docs**: free. — [docs](https://openlineage.io/docs/)
- **GDPR Art. 17**: free. — [gdpr-info.eu](https://gdpr-info.eu/art-17-gdpr/)
- **Delta Lake utility (VACUUM)**: free. — [docs](https://docs.delta.io/latest/delta-utility.html)
- **AWS Builders' Library on retries/backoff/jitter**: free. — [link](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)

### Inferences
Recommended per-topic source map. Items marked (DK) come from domain knowledge with URLs not verified this session.

| Topic | Best sources |
|---|---|
| ETL/ELT, ingestion, incremental | *Fundamentals of Data Engineering* (Reis & Housley, O'Reilly 2022, paid): Ch. 7 Ingestion, Ch. 8 Queries/Modeling/Transformation, Ch. 9 Serving incl. reverse ETL (DK, chapter numbers from memory). dlt backfill guide (free). Zoomcamp Module 1-2 (free). Start Data Engineering blog (free, https://www.startdataengineering.com/, DK). |
| API ingestion | AWS Builders' Library retries/jitter (free). dlt REST API source docs, https://dlthub.com/docs (free, DK). Stripe API docs on pagination and idempotency keys, https://docs.stripe.com/api/pagination and https://docs.stripe.com/api/idempotent_requests (free, DK; a strong real-world reference). OAuth 2.0 RFC 6749 (free, DK). |
| CDC | Debezium docs (free). Confluent blog/Developer courses on CDC & Kafka Connect, https://developer.confluent.io/ (free, DK). *Designing Data-Intensive Applications* (Kleppmann, paid): Ch. 11 Stream Processing, "Change Data Capture" and event sourcing (DK; 2nd edition in progress/released, status unverified). Debezium outbox SMT doc (free). |
| Medallion | Databricks medallion doc (free). Microsoft Fabric medallion doc (free, DK). dbt "How we structure our dbt projects" guide, https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview (free, DK). |
| Idempotency/backfills | Maxime Beauchemin "Functional Data Engineering" essay, https://maximebeauchemin.medium.com/functional-data-engineering-a-modern-paradigm-for-batch-data-processing-2327ec32c42a (free, DK; the classic on idempotent partitions). dbt incremental docs (free). Databricks backfill flows (free). |
| Orchestration | Airflow docs + Airflow 3 upgrade guide (free). Astronomer Academy / Astronomer guides, https://www.astronomer.io/docs/ (free, DK). Dagster docs + Dagster University, https://courses.dagster.io/ (free, DK). Prefect docs (free, DK). *Data Pipelines with Apache Airflow* 2nd ed. (Manning, paid, DK). |
| dbt | dbt docs (free). dbt Learn courses, https://learn.getdbt.com/ (free, DK). dbt best-practice guides (free). Zoomcamp Module 4 (free). |
| Data quality/contracts/observability | Andrew Jones book (paid). GX Core docs (free). Soda docs (free, DK). ODCS spec (free, DK). *Data Quality Fundamentals* (Moses, Gavish, Vorwerck; O'Reilly, paid, DK). |
| Governance/privacy | Databricks Unity Catalog ABAC/row-column docs (free). GDPR text (EUR-Lex / gdpr-info.eu, free). Delta VACUUM docs (free). OpenLineage docs (free). DataHub docs, https://docs.datahub.com/ (free, DK). *Data Governance: The Definitive Guide* (Eryurek et al., O'Reilly, paid, DK). |

Interview-guide angle: the Zoomcamp's 2027 syllabus explicitly emphasizes safe reruns, backfills, debugging failed runs and AI-assisted dbt guardrails. This mirrors what interviewers probe, so DE Academy lessons should add "rerun and backfill safety" and "Airflow 3 vs 2 differences" sections.

### Gaps
- Book chapter numbers for FoDE and DDIA are from memory and not verified this session.
- The DDIA 2nd edition release status in 2026 is unknown.
- No current (2026) interview-guide sources (e.g., DataExpert.io, interview-question compilations) were evaluated within the tool budget.
