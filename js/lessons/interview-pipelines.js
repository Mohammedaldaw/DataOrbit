/* Interview tab: Pipelines. Trick questions from docs/lesson-audit.md; comparison tables arrive with each lesson's Phase 3 upgrade.
   Trick questions are FSRS cards keyed by position: append new ones, never reorder or delete. */
DE_INTERVIEW({
  'etl-elt': {
    tricks: [
      { q: 'Why `>=` and not `>` on the high watermark?', a: 'Rows with the same timestamp as the last one loaded can still arrive. `>=` plus dedup keeps them.' },
      { q: 'Incremental loads by auto-increment id: what do you miss?', a: 'Every update to an existing row, and every hard delete.' },
      { q: 'When do you save the new watermark?', a: 'After the data has committed, never before. Otherwise a failed load skips rows forever.' },
      { q: 'Is ELT always better than ETL?', a: 'No. Compliance rules (PII must not land raw) or very high raw volume can favour transforming before loading.' }
    ]
  },
  'api-ingestion': {
    tricks: [
      { q: 'Why add jitter to exponential backoff?', a: 'Without it, every client retries at the same moments and hits the API in waves.' },
      { q: 'Webhooks or polling?', a: 'Both: webhooks for speed, and a periodic reconciliation poll to catch missed events.' },
      { q: 'Keyset pagination on created_at alone: what breaks?', a: 'Rows with equal timestamps get skipped or repeated. Add the id as a tie-breaker.' },
      { q: 'Offset pagination on a table that changes while you page. What goes wrong?', a: 'New or deleted rows shift the offsets, so rows are skipped or repeated, and deep pages get slower.' }
    ]
  },
  'cdc': {
    tricks: [
      { q: 'Why is a dual write (update the database, then publish to Kafka) unsafe?', a: 'One can succeed and the other fail. The outbox pattern writes both in one database transaction.' },
      { q: 'The CDC connector was down all weekend. What happened to Postgres?', a: 'The replication slot held the WAL, so the disk can fill up.' },
      { q: 'Is CDC exactly-once?', a: 'No, it is at-least-once. The sink must be idempotent, for example a MERGE that keeps the latest LSN per key.' },
      { q: 'Does CDC through Kafka keep global order?', a: 'No, only order per key, because each key maps to one partition.' }
    ]
  },
  'medallion': {
    tricks: [
      { q: 'Is medallion a modeling method?', a: 'No, it is a layering of trust. The gold layer still needs a dimensional model.' },
      { q: 'Does a Delta DELETE physically remove the data?', a: 'No. Old files stay until VACUUM runs after the retention period (7 days by default).' },
      { q: 'A small team on a warehouse: do you need three physical layers?', a: 'No. Raw, staging and marts (as in dbt) do the same job with fewer copies.' }
    ]
  },
  'idempotency': {
    tricks: [
      { q: 'MERGE fails with "multiple source rows matched". Why?', a: 'The source has duplicate keys. Deduplicate it first.' },
      { q: 'Is an idempotent job automatically correct?', a: 'No. It is safe to repeat, but you still check completeness, for example with row-count reconciliation.' },
      { q: 'An INSERT OVERWRITE into one partition in Spark wiped the whole table. Why?', a: 'Static partition overwrite mode. Set `partitionOverwriteMode` to dynamic.' }
    ]
  },
  'orchestration': {
    tricks: [
      { q: 'Where did SLAs go in Airflow 3?', a: 'Airflow 3.0 removed them. Airflow 3.1 added Deadline Alerts as the replacement (experimental in 3.1).' },
      { q: 'Should a two-hour Spark job run inside an Airflow worker?', a: 'No. The orchestrator triggers it on Spark or the warehouse and waits.' },
      { q: 'Why do deferrable operators exist?', a: 'A sensor waiting for hours holds a worker slot. Deferring hands the wait to the triggerer and frees the worker.' },
      { q: 'Asset-centric vs task-centric orchestration?', a: 'Dagster models the data assets you want to exist; Airflow models the tasks to run. Asset-centric makes lineage and freshness first class.' }
    ]
  },
  'dbt': {
    tricks: [
      { q: 'An incremental model\'s unique_key is not actually unique. What happens?', a: 'The merge errors or creates duplicates.' },
      { q: 'How do you handle late-arriving data in an incremental model?', a: 'A lookback window in the `is_incremental()` filter, or the microbatch strategy with `lookback`.' },
      { q: 'Snapshot vs incremental merge?', a: 'A snapshot keeps history (SCD Type 2); a merge overwrites the old row (SCD Type 1).' }
    ]
  }
});
