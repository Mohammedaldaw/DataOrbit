/* Module 05 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'partitioning': {
    knob: {
      label: { en: 'How the files are laid out' },
      from: 7,
      options: [
        { label: { en: 'One pile' }, caption: { en: 'Every file is opened, all 30 terabytes.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'A folder for each day' }, caption: { en: 'Yesterday has its own folder, about 30 gigabytes.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'A folder for each customer' }, caption: { en: 'Millions of tiny folders, and opening them is the slow part.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'Sorted inside' }, caption: { en: 'Each file holds a small range, so files are skipped too.' }, play: [[7, 0], [8, 0]] }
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
      label: { en: 'What the table is' },
      from: 7,
      options: [
        { label: { en: 'Only a folder' }, caption: { en: 'The job dies after two files, and the report counts them.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'A folder with a list' }, caption: { en: 'Nobody sees the files until the new list is ready.' }, play: [[2, 0], [4, 0]] },
        { label: { en: 'Last week\'s list' }, caption: { en: 'Old lists stay, so you can go back.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'A deleted row' }, caption: { en: 'A small note tells readers to skip it.' }, play: [[5, 0], [6, 0]] }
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
      label: { en: 'What you change' },
      from: 6,
      options: [
        { label: { en: 'One shared machine' }, caption: { en: 'The load and the dashboards slow each other down.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'A group for each job' }, caption: { en: 'Same data, separate computers: 2 seconds again.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Many machines on one question' }, caption: { en: 'Each adds up its part, and the answers are put together.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'Skip by date' }, caption: { en: 'Pieces that end before November are never opened.' }, play: [[5, 0], [6, 0]] }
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
      label: { en: 'What goes wrong' },
      from: 7,
      options: [
        { label: { en: 'The copy is late' }, caption: { en: 'The app reads a replica and shows the old balance.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'The primary dies' }, caption: { en: 'A replica takes over, and the last second is gone.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'You wait for the copy' }, caption: { en: 'Nothing is lost, and every write is a little slower.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'The cable is cut' }, caption: { en: 'Stop and stay correct, or keep going and fix it later.' }, play: [[6, 0], [7, 0]] }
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
      label: { en: 'What you change' },
      from: 5,
      options: [
        { label: { en: 'Switch off when idle' }, caption: { en: 'The test warehouse stops running all weekend: $11,000.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'A small summary' }, caption: { en: 'The dashboard stops reading the whole table every five minutes: $15,000.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Move old files' }, caption: { en: 'Three year old logs leave the expensive place: $2,000.' }, play: [[4, 0], [5, 0]] }
      ]
    },
    sources: [
      { title: 'Snowflake documentation: warehouse auto-suspend, resource monitors and query history (check the date)', kind: 'docs' },
      { title: 'Amazon S3 documentation: storage classes and lifecycle rules (check the date)', kind: 'docs' },
      { title: 'BigQuery documentation: pricing (check the date)', kind: 'docs' }
    ]
  }
});
