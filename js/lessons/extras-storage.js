/* Module 05 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'partitioning': {
    knob: {
      label: { en: 'Partition the table by' },
      from: 3,
      start: 1,
      options: [
        { label: { en: 'Nothing' }, caption: { en: 'No folders to skip, so the day filter still scans all 30 TB.' }, do: [
          { hide: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] }, { show: ['all', 'eAll'] }, { state: 'all', s: 'err' },
          { flow: 'eAll', tone: 'err', label: 'scan 30 TB', count: 3, gap: 400 },
          { metric: 'scan', v: '30 TB', tone: 'err' }, { metric: 'files', v: '240,000', tone: 'err' }, { metric: 'cost', v: '$$$$', tone: 'err' }] },
        { label: { en: 'Day' }, caption: { en: 'The filter matches one day folder, so the engine reads 40 GB and skips the rest.' }, do: [
          { hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] },
          { label: 'p0', text: 'day=11-18', sub: '~40 GB' }, { label: 'p1', text: 'day=11-19', sub: '~40 GB' }, { label: 'p2', text: 'day=11-20', sub: '~40 GB' },
          { label: 'p3', text: 'day=11-21', sub: '~40 GB' }, { label: 'p4', text: 'day=11-22', sub: '40 GB' }, { label: 'p5', text: 'day=11-23', sub: '~40 GB' },
          { label: 'p6', text: 'day=11-24', sub: '~40 GB' }, { state: 'p4', s: 'ok' }, { flow: 'e4', label: 'only 11-22', count: 2 },
          { metric: 'scan', v: '40 GB', tone: 'ok' }, { metric: 'files', v: '320', tone: 'ok' }, { metric: 'cost', v: '$', tone: 'ok' }] },
        { label: { en: 'Month' }, caption: { en: 'About 30 days share one folder, so one day costs a whole month, about 1.2 TB.' }, do: [
          { hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] },
          { label: 'p0', text: 'month=05', sub: '~1.2 TB' }, { label: 'p1', text: 'month=06', sub: '~1.2 TB' }, { label: 'p2', text: 'month=07', sub: '~1.2 TB' },
          { label: 'p3', text: 'month=08', sub: '~1.2 TB' }, { label: 'p4', text: 'month=11', sub: '~1.2 TB' }, { label: 'p5', text: 'month=09', sub: '~1.2 TB' },
          { label: 'p6', text: 'month=10', sub: '~1.2 TB' }, { state: 'p4', s: 'warn' }, { flow: 'e4', label: 'all of November', count: 2 },
          { metric: 'scan', v: '~1.2 TB', tone: 'warn' }, { metric: 'files', v: '~9,600', tone: 'warn' }, { metric: 'cost', v: '$$', tone: 'warn' }] },
        { label: { en: 'Driver ID' }, caption: { en: 'A day filter cannot skip driver folders, so it opens millions of tiny files.' }, do: [
          { hide: ['all', 'eAll'] }, { show: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'e4', 'e0'] },
          { label: 'p0', text: 'driver=00001', sub: '3 KB' }, { label: 'p1', text: 'driver=00002', sub: '1 KB' }, { label: 'p2', text: 'driver=00003', sub: '5 KB' },
          { label: 'p3', text: 'driver=00004', sub: '2 KB' }, { label: 'p4', text: '… 40k more', sub: 'metadata explodes' }, { label: 'p5', text: 'driver=00006', sub: '1 KB' },
          { label: 'p6', text: 'driver=00007', sub: '4 KB' }, { state: 'p4', s: 'err' }, { flow: 'e4', tone: 'err', label: 'every folder', count: 3, gap: 300 },
          { metric: 'scan', v: '30 TB', tone: 'err' }, { metric: 'files', v: '4,000,000', tone: 'err' }, { metric: 'cost', v: '$$$$', tone: 'err' }] }
      ]
    },
    sources: [
      { title: 'Apache Iceberg table spec (docs 1.12.0): partitioning and partition transforms', url: 'https://iceberg.apache.org/spec/', kind: 'spec' },
      { title: 'Delta Lake documentation: partitioning, OPTIMIZE and Z-ordering', url: 'https://docs.delta.io/', kind: 'docs' },
      { title: 'Kleppmann, Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026), partitioning chapter', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' }
    ]
  },

  'lakehouse': {
    knob: {
      label: { en: 'Spark dies mid write, on a' },
      from: 3,
      start: 1,
      options: [
        { label: { en: 'Plain folder' }, caption: { en: 'No metadata, so Trino lists the folder, reads half-written c.parquet and reports a wrong total.' }, do: [
          { hide: ['cat', 'meta', 'c', 'm', 'tSnap', 'w', 'rT', 'rS', 'snow'] }, { show: ['raw', 'rr'] },
          { flow: 'raw', label: 'writing…', tone: 'err' }, { flow: 'rr', tone: 'read', delay: 900 }, { state: 'trino', s: 'err' },
          { rows: 'tFiles', set: [['a.parquet', '1M', '—'], ['b.parquet', '1M', '—'], { c: ['c.parquet', '0.4M', 'half-written!'], t: 'bad' }], mark: [2] },
          { metric: 'snap', v: '—' }, { metric: 'acid', v: { en: 'no' } }, { metric: 'tt', v: { en: 'no' } }] },
        { label: { en: 'Iceberg, crash' }, caption: { en: 'The crash came before the pointer swap, so Trino still reads S1 and never sees c.parquet.' }, do: [
          { hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'tSnap', 'w', 'rT'] },
          { state: 'cat', s: '' }, { label: 'cat', text: 'Catalog', sub: 'pointer → v1' }, { label: 'meta', text: 'metadata', sub: 'v1.json' },
          { flow: 'rT', tone: 'read', label: 'current?' }, { flow: 'c', tone: 'read', label: 'v1', delay: 800 }, { flow: 'm', tone: 'read', delay: 1500 }, { state: 'trino', s: 'ok' },
          { rows: 'tFiles', set: [['a.parquet', '1M', 'S1'], ['b.parquet', '1M', 'S1'], { c: ['c.parquet', '0.4M', 'not committed'], t: 'old' }], mark: [2] },
          { rows: 'tSnap', set: [['S1', 'append', 'a, b']] },
          { metric: 'snap', v: 'S1' }, { metric: 'acid', v: { en: 'yes' }, tone: 'ok' }, { metric: 'tt', v: { en: 'no' } }] },
        { label: { en: 'Iceberg, retry' }, caption: { en: 'The retry rewrites c.parquet and swaps the pointer to v2, so Trino sees all three files at once.' }, do: [
          { hide: ['raw', 'rr'] }, { show: ['cat', 'meta', 'c', 'm', 'tSnap', 'w', 'rT'] },
          { flow: 'w', label: 'commit v2' }, { state: 'cat', s: 'hot' }, { label: 'cat', text: 'Catalog', sub: 'pointer → v2' }, { label: 'meta', text: 'metadata', sub: 'v2.json' },
          { flow: 'rT', tone: 'read', label: 'current?', delay: 900 }, { state: 'trino', s: 'ok' },
          { rows: 'tFiles', set: [['a.parquet', '1M', 'S1, S2'], ['b.parquet', '1M', 'S1, S2'], { c: ['c.parquet', '1M', 'S2'], t: 'new' }], mark: [2] },
          { rows: 'tSnap', set: [['S1', 'append', 'a, b'], { c: ['S2', 'append', 'a, b, c'], t: 'new' }], mark: [1] },
          { metric: 'snap', v: 'S2' }, { metric: 'acid', v: { en: 'yes' }, tone: 'ok' }, { metric: 'tt', v: { en: 'yes' }, tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Apache Iceberg table spec (docs 1.12.0): snapshots, manifests and atomic metadata swap', url: 'https://iceberg.apache.org/spec/', kind: 'spec' },
      { title: 'Armbrust et al.: Delta Lake, high-performance ACID table storage over cloud object stores (PVLDB 13, 2020)', url: 'https://www.vldb.org/pvldb/vol13/p3411-armbrust.pdf', kind: 'paper' },
      { title: 'Delta Lake documentation', url: 'https://docs.delta.io/', kind: 'docs' },
      { title: 'Armbrust, Ghodsi, Xin, Zaharia: Lakehouse (CIDR 2021)', url: 'https://vldb.org/cidrdb/2021/lakehouse-a-new-generation-of-open-platforms-that-unify-data-warehousing-and-advanced-analytics.html', kind: 'paper' }
    ]
  },

  'mpp-warehouse': {
    knob: {
      label: { en: 'BI warehouse at 9 a.m.' },
      from: 2,
      start: 2,
      options: [
        { label: { en: 'S × 1' }, caption: { en: 'Illustrative: one small cluster, so 300 users queue and dashboards take about 20 s.' }, do: [
          { label: 'whB', text: 'BI warehouse', sub: 'S × 1 cluster' }, { state: 'whB', s: 'err' },
          { flow: 'e2', tone: 'err', count: 4, gap: 500 }, { metric: 'bi', v: '~20 s', tone: 'err' }] },
        { label: { en: 'L × 1' }, caption: { en: 'Illustrative: each query runs faster, but users still queue on one cluster, about 10 s.' }, do: [
          { label: 'whB', text: 'BI warehouse', sub: 'L × 1 (scaled up)' }, { state: 'whB', s: 'warn' },
          { flow: 'e2', tone: 'warn', count: 4, gap: 350 }, { metric: 'bi', v: '~10 s', tone: 'warn' }] },
        { label: { en: 'S × 4' }, caption: { en: 'Four small clusters share the crowd, so dashboards answer in 2 s again.' }, do: [
          { label: 'whB', text: 'BI warehouse', sub: 'S × 4 clusters (out)' }, { state: 'whB', s: 'ok' },
          { flow: 'e2', count: 4, gap: 200 }, { metric: 'bi', v: '2 s', tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Melnik et al.: Dremel, interactive analysis of web-scale datasets (VLDB 2010)', url: 'https://research.google/pubs/dremel-interactive-analysis-of-web-scale-datasets-2/', kind: 'paper' },
      { title: 'Kleppmann, Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026), column storage and analytics', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'CMU 15-445/645 Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' }
    ]
  },

  'replication-cap': {
    knob: {
      label: { en: 'Replication to the standby' },
      from: 5,
      start: 1,
      options: [
        { label: { en: 'Async' }, caption: { en: 'Writes confirm at once, but a failover can lose up to the last second of payments.' }, do: [
          { state: 'r2', s: '' }, { flow: 'w' }, { flow: 'rep2', label: 'WAL', delay: 700 },
          { metric: 'rpo', v: { en: '≤ 1 s (async)' }, tone: 'warn' }, { metric: 'lag', v: '2 s', tone: 'warn' }] },
        { label: { en: 'Sync' }, caption: { en: 'A payment confirms only after the standby has it: zero loss, about 8 ms more per write.' }, do: [
          { state: 'r2', s: '' }, { flow: 'w' }, { flow: 'rep2', label: 'wait for ack', delay: 700 },
          { metric: 'rpo', v: '0', tone: 'ok' }, { metric: 'lag', v: { en: '+8 ms per write' }, tone: 'warn' }] },
        { label: { en: 'Sync, standby down' }, caption: { en: 'With no standby to acknowledge, synchronous commits wait, so payments stall until it returns.' }, do: [
          { state: 'r2', s: 'err' }, { flow: 'w' }, { flow: 'rep2', tone: 'err', label: 'no ack', delay: 700 },
          { metric: 'rpo', v: '0', tone: 'ok' }, { metric: 'lag', v: { en: 'writes wait' }, tone: 'err' }] }
      ]
    },
    sources: [
      { title: 'Kleppmann, Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026), replication and consistency', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'PostgreSQL 19 docs: WAL introduction', url: 'https://www.postgresql.org/docs/current/wal-intro.html', kind: 'docs' },
      { title: 'Jepsen analyses', url: 'https://jepsen.io/analyses', kind: 'docs' },
      { title: 'Corbett et al.: Spanner, Google\'s globally distributed database (OSDI 2012)', url: 'https://research.google/pubs/spanner-googles-globally-distributed-database-2/', kind: 'paper' }
    ]
  },

  'cost-optimization': {
    knob: {
      label: { en: 'Raw logs 2023 stored in' },
      from: 4,
      start: 2,
      options: [
        { label: { en: 'Hot tier' }, caption: { en: 'Never-read logs stay at the top price, so savings stop at 93,000 SAR.' }, do: [
          { state: 'old', s: 'warn' }, { label: 'old', text: 'Raw logs 2023', sub: 'hot tier, never read' }, { flow: 'o', tone: 'warn', label: 'hot' },
          { metric: 'saved', v: '93,000 SAR', tone: 'ok' }, { metric: 'bill', v: '159,000 SAR', tone: 'warn' }] },
        { label: { en: 'Cool tier' }, caption: { en: 'Illustrative: cool storage costs roughly half, saving about 13,000 SAR more.' }, do: [
          { state: 'old', s: 'ok' }, { label: 'old', text: 'Raw logs 2023', sub: 'cool tier' }, { flow: 'o', tone: 'ok', label: 'hot → cool' },
          { metric: 'saved', v: '~106,000 SAR', tone: 'ok' }, { metric: 'bill', v: '~146,000 SAR', tone: 'ok' }] },
        { label: { en: 'Archive tier' }, caption: { en: 'Archive is the cheapest tier for data nobody reads, saving 22,000 SAR more.' }, do: [
          { state: 'old', s: 'ok' }, { label: 'old', text: 'Raw logs 2023', sub: 'archive tier' }, { flow: 'o', tone: 'ok', label: 'hot → archive' },
          { metric: 'saved', v: '115,000 SAR', tone: 'ok' }, { metric: 'bill', v: '137,000 SAR', tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Snowflake documentation: warehouse auto-suspend, resource monitors and query history (check the date)', kind: 'docs' },
      { title: 'Amazon S3 documentation: storage classes and lifecycle rules (check the date)', kind: 'docs' },
      { title: 'BigQuery documentation: pricing (check the date)', kind: 'docs' }
    ]
  }
});
