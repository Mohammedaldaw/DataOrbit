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
        label: { en: 'The order of the steps' },
        from: 7,
        options: [
          { label: { en: 'Clean on the way (ETL)' }, caption: { en: 'The vehicle type is thrown away in the middle.' }, play: [[2, 0], [3, 0]] },
          { label: { en: 'Load first (ELT)' }, caption: { en: 'Everything lands as it is, and SQL cleans it later.' }, play: [[3, 0], [4, 0]] },
          { label: { en: 'A new question' }, caption: { en: 'One more piece of SQL, and the answer is there today.' }, play: [[4, 0], [5, 0]] },
          { label: { en: 'Data you may not keep' }, caption: { en: 'Remove or hide it before it lands.' }, play: [[7, 0], [8, 0]] }
        ]
      },
      sources: [FODE, DDIA, DBT]
    },

    'api-ingestion': {
      knob: {
        label: { en: 'How you ask' },
        from: 7,
        options: [
          { label: { en: 'Everything, every time' }, caption: { en: '40,000 calls an hour, and the company blocks you.' }, play: [[1, 0], [2, 0]] },
          { label: { en: 'Only what is new' }, caption: { en: 'The note says two o\'clock, so it takes five calls.' }, play: [[2, 0], [3, 0]] },
          { label: { en: 'When it says 429' }, caption: { en: 'Wait a bit longer each time, then try again.' }, play: [[4, 0], [5, 0]] },
          { label: { en: 'Late payments' }, caption: { en: 'Go back one extra hour and keep one row for each number.' }, play: [[5, 0], [6, 0]] }
        ]
      },
      sources: [FODE, DDIA]
    },

    'cdc': {
      knob: {
        label: { en: 'How you copy the table' },
        from: 8,
        options: [
          { label: { en: 'Ask once a night' }, caption: { en: 'The deleted order stays in your copy.' }, play: [[1, 0], [2, 0]] },
          { label: { en: 'Follow the log' }, caption: { en: 'Every insert, update and delete arrives in the right order.' }, play: [[3, 0], [5, 0]] },
          { label: { en: 'Stop the reader' }, caption: { en: 'Postgres keeps the log until the disk is full.' }, play: [[8, 0]] }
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
        label: { en: 'Which layer' },
        from: 7,
        options: [
          { label: { en: 'Bronze' }, caption: { en: 'Everything as it came, even the copy and the broken price.' }, play: [[1, 0], [2, 0]] },
          { label: { en: 'Silver' }, caption: { en: 'One good row for each order. The broken one waits on the side.' }, play: [[3, 0], [4, 0]] },
          { label: { en: 'Gold' }, caption: { en: 'Sales for each day, in the words finance uses.' }, play: [[4, 0], [5, 0]] },
          { label: { en: 'Fix a rule' }, caption: { en: 'Run November again from bronze.' }, play: [[5, 0], [6, 0]] }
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
        label: { en: 'How the job writes' },
        from: 7,
        options: [
          { label: { en: 'Only add rows' }, caption: { en: 'Two old rows plus three new ones: $500.' }, play: [[0, 0], [2, 0]] },
          { label: { en: 'Delete, then write' }, caption: { en: 'Always three rows and $300.' }, play: [[3, 0], [4, 0]] },
          { label: { en: 'Match by order number' }, caption: { en: 'Update what is there, add what is not.' }, play: [[4, 0], [5, 0]] },
          { label: { en: 'Ask for yesterday' }, caption: { en: 'Run it on Friday, and yesterday is another day.' }, play: [[5, 0], [6, 0]] }
        ]
      },
      sources: [FODE, DDIA, AIRFLOW]
    },

    'orchestration': {
      knob: {
        label: { en: 'What decides the start' },
        from: 7,
        options: [
          { label: { en: 'A clock' }, caption: { en: 'At three the build starts, with old couriers.' }, play: [[1, 0], [2, 0]] },
          { label: { en: 'A drawing of who waits' }, caption: { en: 'The build starts when both loads are done.' }, play: [[3, 0], [4, 0]] },
          { label: { en: 'The check says no' }, caption: { en: 'Publish never runs, and people see yesterday\'s numbers.' }, play: [[5, 0], [6, 0]] }
        ]
      },
      sources: [AIRFLOW, FODE]
    },

    'dbt': {
      knob: {
        label: { en: 'What breaks' },
        from: 7,
        options: [
          { label: { en: 'A renamed column, without dbt' }, caption: { en: 'Nobody knows what will break.' }, play: [[0, 0], [1, 0]] },
          { label: { en: 'The map from ref' }, caption: { en: 'dbt knows who needs who.' }, play: [[2, 0], [3, 0]] },
          { label: { en: 'A rule is not true' }, caption: { en: 'Everything after it stops.' }, play: [[4, 0], [5, 0]] },
          { label: { en: 'A pull request' }, caption: { en: 'It breaks in the test area, not in the report.' }, play: [[5, 0], [6, 0]] }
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
