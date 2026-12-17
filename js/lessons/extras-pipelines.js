/* Module 03 knobs and sources (docs/build-spec.md). */
(function () {
  var FODE = { title: 'Reis, Housley: Fundamentals of Data Engineering (O\'Reilly, 2022)', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' };
  var DDIA = { title: 'Kleppmann, Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' };
  var DBT = { title: 'dbt docs: models, tests and incremental models', kind: 'docs' };
  var AIRFLOW = { title: 'Apache Airflow docs 3.4.0', url: 'https://airflow.apache.org/docs/apache-airflow/stable/index.html', kind: 'docs' };

  var ELT_SHOW = ['raw', 'dbt', 'eRaw', 'eDbt', 'eMart'];
  var CDC_ALL = ['wal', 'eW', 'dbz', 'eD', 'tEv', 'kafka', 'eK', 'sink', 'eS'];
  var IDEM_FIXED = [['11-21', '0991', '70'], ['11-21', '0992', '40'], { c: ['11-22', '1001', '120'], t: 'new' }, { c: ['11-22', '1002', '80'], t: 'new' }, { c: ['11-22', '1003', '100'], t: 'new' }];

  DE_EXTRAS({
    'etl-elt': {
      knob: {
        label: { en: 'Where the transform runs' },
        from: 3,
        start: 1,
        options: [
          { label: { en: 'ETL' },
            caption: { en: 'Only final rows land, so a new column means changing the pipeline and re-extracting.' },
            do: [{ hide: ELT_SHOW }, { show: ['eEtl'] }, { label: 'mid', text: 'ETL server', sub: 'transform first' }, { state: 'raw', s: '' },
              { flow: 'a1', count: 2 }, { flow: 'eEtl', label: 'final rows', delay: 600 },
              { metric: 'pat', v: 'ETL' }, { metric: 'raw', v: { en: 'no' }, tone: 'err' }, { metric: 'newq', v: { en: 're-extract' }, tone: 'err' }] },
          { label: { en: 'ELT' },
            caption: { en: 'Raw copies land first, so a new question is one new dbt model over data already there.' },
            do: [{ hide: ['eEtl'] }, { show: ELT_SHOW }, { label: 'mid', text: 'Fivetran / Airbyte', sub: 'extract + load only' }, { state: 'raw', s: '' },
              { flow: 'eRaw', label: 'raw copy' }, { flow: 'eDbt', delay: 600 }, { flow: 'eMart', delay: 1200 },
              { metric: 'pat', v: 'ELT' }, { metric: 'raw', v: { en: 'yes' }, tone: 'ok' }, { metric: 'newq', v: { en: 'one new model' }, tone: 'ok' }] },
          { label: { en: 'ELT + filter' },
            caption: { en: 'Light filtering on the way in keeps national IDs out; heavy transforms still run inside.' },
            do: [{ hide: ['eEtl'] }, { show: ELT_SHOW }, { label: 'mid', text: 'Fivetran / Airbyte', sub: 'drop IDs, then load' }, { state: 'raw', s: 'ok' },
              { flow: 'eRaw', label: 'raw minus IDs' }, { flow: 'eDbt', delay: 600 }, { flow: 'eMart', delay: 1200 },
              { note: 'raw', text: { en: 'national IDs dropped before load' } },
              { metric: 'pat', v: { en: 'ELT + filter' } }, { metric: 'raw', v: { en: 'yes' }, tone: 'ok' }, { metric: 'newq', v: { en: 'one new model' }, tone: 'ok' }] }
        ]
      },
      sources: [FODE, DDIA, DBT]
    },

    'api-ingestion': {
      knob: {
        label: { en: 'How each run pulls' },
        from: 2,
        start: 1,
        options: [
          { label: { en: 'Full pull' },
            caption: { en: 'Every run re-reads all 4 million payments: 40,000 calls, and the provider starts blocking us.' },
            do: [{ hide: ['state', 'st'] }, { state: 'api', s: 'err' }, { flow: 'req', label: 'GET /payments', count: 4, gap: 220, tone: 'err' },
              { metric: 'calls', v: '40,000', tone: 'err' }, { metric: 'rows', v: '4,000,000', tone: 'err' }, { metric: 'status', v: { en: 'blocked' }, tone: 'err' }] },
          { label: { en: 'Watermark' },
            caption: { en: 'Only payments updated since 18:00: 470 rows in 5 calls, but records landing late slip past.' },
            do: [{ show: ['state', 'st'] }, { state: 'api', s: '' }, { flow: 'st', label: '11-22 18:00', tone: 'read' }, { flow: 'req', label: '?updated_since=18:00', delay: 900 },
              { metric: 'calls', v: '5', tone: 'ok' }, { metric: 'rows', v: '470', tone: 'ok' }, { metric: 'status', v: { en: 'late rows missed' }, tone: 'warn' }] },
          { label: { en: 'Watermark + 1 h overlap' },
            caption: { en: 'Looking back to 17:00 catches late records; dedupe on payment id drops the repeats.' },
            do: [{ show: ['state', 'st'] }, { state: 'api', s: '' }, { flow: 'st', label: '18:00 − 1 h', tone: 'read' }, { flow: 'req', label: '?updated_since=17:00', delay: 900 },
              { metric: 'calls', v: { en: 'about 5' }, tone: 'ok' }, { metric: 'rows', v: { en: '470 + overlap' }, tone: 'ok' }, { metric: 'status', v: { en: 'ok' }, tone: 'ok' }] }
        ]
      },
      sources: [FODE, DDIA]
    },

    'cdc': {
      knob: {
        label: { en: 'Capture method' },
        from: 7,
        start: 1,
        options: [
          { label: { en: 'Nightly query' },
            caption: { en: 'Only rows updated since last night: deletes vanish and in-between statuses are lost.' },
            do: [{ hide: CDC_ALL }, { show: ['poll', 'eP'] }, { state: 'poll', s: 'warn' }, { flow: 'eP', tone: 'read', label: 'changed rows', reverse: true, dur: 1800 },
              { metric: 'meth', v: { en: 'query-based' } }, { metric: 'del', v: { en: 'missed' }, tone: 'err' },
              { metric: 'lag', v: '24 h', tone: 'warn' }, { metric: 'load', v: { en: 'scans' }, tone: 'warn' }] },
          { label: { en: 'Log-based CDC' },
            caption: { en: 'Debezium reads the WAL, so every insert, update and delete arrives within seconds.' },
            do: [{ hide: ['poll', 'eP'] }, { show: CDC_ALL }, { state: 'dbz', s: '' }, { state: 'wal', s: '' }, { state: 'sink', s: 'ok' },
              { flow: 'eD' }, { flow: 'eK', delay: 600 }, { flow: 'eS', label: 'MERGE', delay: 1200 },
              { metric: 'meth', v: { en: 'log-based' } }, { metric: 'del', v: { en: 'captured' }, tone: 'ok' },
              { metric: 'lag', v: { en: 'seconds' }, tone: 'ok' }, { metric: 'load', v: { en: 'minimal' }, tone: 'ok' }] },
          { label: { en: 'Connector stopped' },
            caption: { en: 'Postgres keeps WAL for the idle slot, so lag grows and the database disk can fill.' },
            do: [{ hide: ['poll', 'eP'] }, { show: CDC_ALL }, { state: 'dbz', s: 'err' }, { state: 'wal', s: 'warn' }, { state: 'sink', s: '' },
              { flow: 'eW', label: 'log record' },
              { note: 'wal', text: { en: 'connector down → WAL piles up → disk fills' } },
              { metric: 'meth', v: { en: 'log-based' } }, { metric: 'del', v: { en: 'captured' }, tone: 'ok' },
              { metric: 'lag', v: { en: 'growing' }, tone: 'err' }, { metric: 'load', v: { en: 'WAL piling up' }, tone: 'err' }] }
        ]
      },
      sources: [
        { title: 'PostgreSQL 19 docs: WAL Introduction', url: 'https://www.postgresql.org/docs/current/wal-intro.html', kind: 'docs' },
        { title: 'Debezium docs: PostgreSQL connector', kind: 'docs' },
        DDIA,
        { title: 'Apache Kafka docs 4.4: Design', url: 'https://kafka.apache.org/44/design/design/', kind: 'docs' }
      ]
    },

    'medallion': {
      knob: {
        label: { en: 'Silver meets amount abc' },
        from: 3,
        start: 0,
        options: [
          { label: { en: 'Quarantine' },
            caption: { en: 'The bad row waits in quarantine with its reason, visible and fixable, and the report stays right.' },
            do: [{ show: ['nQ', 'bq'] }, { state: 'nS', s: '' }, { state: 'nQ', s: 'warn' }, { flow: 'bq', label: "amount 'abc'", tone: 'err' },
              { metric: 'quar', v: '1', tone: 'warn' }] },
          { label: { en: 'Drop silently' },
            caption: { en: 'Order 103 disappears without a trace, so revenue is short and nobody can explain why.' },
            do: [{ hide: ['bq'] }, { state: 'nS', s: 'warn' }, { state: 'nQ', s: '' },
              { note: 'nS', text: { en: 'order 103 dropped, nobody knows' } },
              { metric: 'quar', v: '0' }] },
          { label: { en: 'Let it through' },
            caption: { en: 'The text amount reaches silver and breaks casts and sums in every report downstream.' },
            do: [{ hide: ['bq'] }, { state: 'nS', s: 'err' }, { state: 'nQ', s: '' }, { flow: 'bs', label: "amount 'abc'", tone: 'err' },
              { note: 'nS', text: { en: "amount 'abc' reached silver" } },
              { metric: 'quar', v: '0' }] }
        ]
      },
      sources: [
        { title: 'Databricks glossary: Medallion architecture (vendor framing)', url: 'https://www.databricks.com/glossary/medallion-architecture', kind: 'docs' },
        FODE,
        { title: 'Kimball, Ross: The Data Warehouse Toolkit, 3rd ed. (Wiley, 2013)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/', kind: 'book' }
      ]
    },

    'idempotency': {
      knob: {
        label: { en: 'How the retry writes' },
        from: 2,
        start: 0,
        options: [
          { label: { en: 'Append' },
            caption: { en: 'The retry inserts all 3 rows again, so 1001 and 1002 count twice: 500 SAR, not 300.' },
            do: [{ state: 'job', s: '' }, { flow: 'e1', label: 'retry', tone: 'read' }, { flow: 'e3', label: 'INSERT', count: 3, delay: 600 },
              { rows: 'tT', set: [['11-21', '0991', '70'], ['11-21', '0992', '40'], { c: ['11-22', '1001', '120'], t: 'bad' }, { c: ['11-22', '1002', '80'], t: 'bad' }, ['11-22', '1001', '120'], ['11-22', '1002', '80'], ['11-22', '1003', '100']], mark: [4, 5, 6] },
              { metric: 'runs', v: '2' }, { metric: 'rev', v: '500', tone: 'err' }, { metric: 'ok', v: { en: 'NO' }, tone: 'err' }] },
          { label: { en: 'Overwrite day' },
            caption: { en: 'The retry replaces the whole 11-22 partition: still 3 rows and 300 SAR.' },
            do: [{ state: 'job', s: '' }, { flow: 'e1', label: 'retry', tone: 'read' }, { flow: 'e3', label: 'overwrite 11-22', delay: 600 },
              { rows: 'tT', set: IDEM_FIXED, mark: [2, 3, 4] },
              { metric: 'runs', v: '2' }, { metric: 'rev', v: '300', tone: 'ok' }, { metric: 'ok', v: { en: 'YES' }, tone: 'ok' }] },
          { label: { en: 'MERGE on order_id' },
            caption: { en: '1001 and 1002 match and update, 1003 inserts: 3 rows and 300 SAR.' },
            do: [{ state: 'job', s: '' }, { flow: 'e1', label: 'retry', tone: 'read' }, { flow: 'e3', label: 'MERGE ON order_id', delay: 600 },
              { rows: 'tT', set: [['11-21', '0991', '70'], ['11-21', '0992', '40'], { c: ['11-22', '1001', '120'], t: 'hot' }, { c: ['11-22', '1002', '80'], t: 'hot' }, { c: ['11-22', '1003', '100'], t: 'new' }], mark: [2, 3, 4] },
              { metric: 'runs', v: '2' }, { metric: 'rev', v: '300', tone: 'ok' }, { metric: 'ok', v: { en: 'YES' }, tone: 'ok' }] }
        ]
      },
      sources: [FODE, DDIA, AIRFLOW]
    },

    'orchestration': {
      knob: {
        label: { en: 'Retries on extract_drivers' },
        from: 4,
        start: 1,
        options: [
          { label: { en: '0 retries' },
            caption: { en: 'One HR timeout fails the run, and nothing downstream builds tonight.' },
            do: [{ state: 'ex1', s: 'ok' }, { state: 'ex2', s: 'err' }, { state: 'dim', s: '' }, { state: 'fact', s: '' }, { state: 'dq', s: '' }, { state: 'pub', s: '' },
              { note: 'ex2', text: { en: 'timeout → run failed, no retry' } },
              { metric: 'retries', v: '0' }, { metric: 'state', v: { en: 'failed: extract_drivers' }, tone: 'err' }] },
          { label: { en: '3 retries' },
            caption: { en: 'The first retry waits 2 minutes, HR answers, and the run carries on to the fact table.' },
            do: [{ state: 'ex1', s: 'ok' }, { state: 'ex2', s: 'ok' }, { flow: 'b', tone: 'ok' }, { state: 'dim', s: 'ok' }, { state: 'fact', s: '' }, { state: 'dq', s: '' }, { state: 'pub', s: '' },
              { note: 'ex2', text: { en: 'second try succeeded after 2 min' } },
              { metric: 'retries', v: '1', tone: 'warn' }, { metric: 'state', v: { en: 'running' } }] },
          { label: { en: '3 retries, HR down' },
            caption: { en: 'If HR stays down, retries wait 2, 4 and 8 minutes, then the run fails and alerts.' },
            do: [{ state: 'ex1', s: 'ok' }, { state: 'ex2', s: 'err' }, { state: 'dim', s: '' }, { state: 'fact', s: '' }, { state: 'dq', s: '' }, { state: 'pub', s: '' },
              { note: 'ex2', text: { en: 'waited 2 + 4 + 8 min → failed + alert' } },
              { metric: 'retries', v: '3', tone: 'err' }, { metric: 'state', v: { en: 'failed: extract_drivers' }, tone: 'err' }] }
        ]
      },
      sources: [AIRFLOW, FODE]
    },

    'dbt': {
      knob: {
        label: { en: 'Materialization of fct_orders' },
        from: 6,
        start: 2,
        options: [
          { label: { en: 'view' },
            caption: { en: 'Nothing is stored, so every dashboard query reruns the joins; slow on a big fact.' },
            do: [{ flow: 'e4', label: 'saved query' },
              { rows: 'tC', set: [["{{ config(materialized='view') }}"], ['select * from {{ ref(\'int_orders_paid\') }}']] },
              { metric: 'build', v: { en: 'no data stored' } }] },
          { label: { en: 'table' },
            caption: { en: 'Every run rebuilds all rows: simple, but slower and costlier as the table grows.' },
            do: [{ flow: 'e4', label: 'full rebuild', count: 3 },
              { rows: 'tC', set: [["{{ config(materialized='table') }}"], ['select * from {{ ref(\'int_orders_paid\') }}']] },
              { metric: 'build', v: { en: 'full rebuild each run' }, tone: 'warn' }] },
          { label: { en: 'incremental' },
            caption: { en: 'Only rows newer than the table\'s max updated_at are processed, then merged on order_id.' },
            do: [{ flow: 'e4', label: 'new rows only' },
              { rows: 'tC', set: [["{{ config(materialized='incremental', unique_key='order_id') }}"], ['select * from {{ ref(\'int_orders_paid\') }}'], ['{% if is_incremental() %}'], ['where updated_at > (select max(updated_at) from {{ this }})'], ['{% endif %}']] },
              { metric: 'build', v: { en: 'new rows, merged' }, tone: 'ok' }] }
        ]
      },
      sources: [
        DBT,
        { title: 'dbt docs: Snapshots', url: 'https://docs.getdbt.com/docs/build/snapshots', kind: 'docs' },
        FODE
      ]
    }
  });
})();
