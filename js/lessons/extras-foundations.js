/* Module 01 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'de-lifecycle': {
    knob: {
      label: { en: 'When a column is renamed' },
      from: 7,
      options: [
        { label: { en: 'No checks' }, caption: { en: 'The copy job fails and the dashboard shows yesterday\'s numbers. Nobody notices.' }, play: [[5, 0], [5, 4]] },
        { label: { en: 'With checks' }, caption: { en: 'A check under each step warns you, so the failure is not quiet anymore.' }, play: [[5, 4], [6, 0]] }
      ]
    },
    sources: [
      { title: 'Reis and Housley: Fundamentals of Data Engineering (O\'Reilly, 2022)', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' }
    ]
  },

  'oltp-olap': {
    knob: {
      label: { en: 'Where the report runs' },
      from: 8,
      options: [
        { label: { en: 'Same database' }, caption: { en: 'The report keeps the disk busy, and the checkouts wait behind it.' }, play: [[3, 1], [4, 0]] },
        { label: { en: 'A warehouse' }, caption: { en: 'A pipeline copies the orders over, and checkout feels nothing.' }, play: [[4, 1], [5, 0]] },
        { label: { en: 'Only a warehouse' }, caption: { en: 'Big loads are fine, but saving one order at a time is what it is bad at.' }, play: [[5, 1], [6, 0]] }
      ]
    },
    sources: [
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Melnik et al.: Dremel, interactive analysis of web-scale datasets (VLDB 2010)', url: 'https://research.google/pubs/dremel-interactive-analysis-of-web-scale-datasets-2/', kind: 'paper' }
    ]
  },

  'row-vs-column': {
    knob: {
      label: { en: 'How the orders are saved' },
      from: 7,
      options: [
        { label: { en: 'Row by row' }, caption: { en: 'City and amount are spread across the whole line, so the question reads all 276 MB.' }, play: [[2, 1], [3, 0]] },
        { label: { en: 'Column by column' }, caption: { en: 'Only the cities and the amounts are opened: under 3 MB on the full table.' }, play: [[4, 1], [5, 0]] },
        { label: { en: 'Both' }, caption: { en: 'A row store for Omar, a column store for finance, and a pipeline between them.' }, play: [[6, 7], [7, 0]] }
      ]
    },
    sources: [
      { title: 'Melnik et al.: Dremel, interactive analysis of web-scale datasets (VLDB 2010)', url: 'https://research.google/pubs/dremel-interactive-analysis-of-web-scale-datasets-2/', kind: 'paper' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' }
    ]
  },

  'normalization': {
    knob: {
      label: { en: 'How far you go' },
      from: 7,
      options: [
        { label: { en: 'One table' }, caption: { en: 'Omar\'s phone is saved three times, and one of them gets missed.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'First form' }, caption: { en: 'One value in each box: the burger and the cola get a row each.' }, play: [[4, 1], [5, 0]] },
        { label: { en: 'Second form' }, caption: { en: 'The price depends only on the item, so it moves to an items table.' }, play: [[5, 1], [6, 0]] },
        { label: { en: 'Third form' }, caption: { en: 'The phone depends on the customer, so it lives with the customer.' }, play: [[6, 1], [7, 0]] }
      ]
    },
    sources: [
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' }
    ]
  },

  'indexes': {
    knob: {
      label: { en: 'How you search' },
      from: 6,
      options: [
        { label: { en: 'No index' }, caption: { en: 'The database starts at the top and checks every row.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'By order number' }, caption: { en: 'Four steps down the signs, straight to the row.' }, play: [[3, 1], [4, 0]] },
        { label: { en: 'By customer' }, caption: { en: 'Sorted by customer first, so Omar\'s orders sit next to each other.' }, play: [[4, 1], [4, 3]] },
        { label: { en: 'By time only' }, caption: { en: 'The list is sorted by customer first, so one time is scattered everywhere.' }, play: [[4, 3], [5, 0]] }
      ]
    },
    sources: [
      { title: 'Markus Winand: Use The Index, Luke (web edition of SQL Performance Explained)', url: 'https://use-the-index-luke.com/', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' }
    ]
  },

  'transactions-acid': {
    knob: {
      label: { en: 'What goes wrong' },
      from: 6,
      options: [
        { label: { en: 'The power goes out' }, caption: { en: 'The first write is undone, and Omar has his fifty dollars back.' }, play: [[2, 3], [3, 0]] },
        { label: { en: 'Not enough money' }, caption: { en: 'Eighty is more than he has, so the rule stops it.' }, play: [[3, 1], [4, 0]] },
        { label: { en: 'Two phones at once' }, caption: { en: 'The second one waits, finds ten dollars, and gets refused.' }, play: [[4, 1], [5, 0]] },
        { label: { en: 'Crash after done' }, caption: { en: 'The log on disk already has the change, so a restart brings it back.' }, play: [[5, 1], [6, 0]] }
      ]
    },
    sources: [
      { title: 'PostgreSQL 19 docs: Transaction Isolation', url: 'https://www.postgresql.org/docs/current/transaction-iso.html', kind: 'docs' },
      { title: 'PostgreSQL 19 docs: Explicit Locking', url: 'https://www.postgresql.org/docs/current/explicit-locking.html', kind: 'docs' },
      { title: 'PostgreSQL 19 docs: WAL Introduction', url: 'https://www.postgresql.org/docs/current/wal-intro.html', kind: 'docs' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd ed. (O\'Reilly, 2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' }
    ]
  },

  'sql-joins': {
    knob: {
      label: { en: 'The join' },
      from: 6,
      options: [
        { label: { en: 'Inner' }, caption: { en: 'Only the matches: three rows, and Lina is gone.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'Left' }, caption: { en: 'Lina stays, with an empty order.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'Add payments' }, caption: { en: 'Order 101 matches two payments, so the total says $80.' }, play: [[3, 1], [4, 3]] },
        { label: { en: 'Payments added up' }, caption: { en: 'One payment row for each order, and the total is $60 again.' }, play: [[5, 1], [6, 0]] }
      ]
    },
    sources: [
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Markus Winand: Use The Index, Luke (web edition of SQL Performance Explained)', url: 'https://use-the-index-luke.com/', kind: 'book' }
    ]
  },

  'window-functions': {
    knob: {
      label: { en: 'What you use' },
      from: 6,
      options: [
        { label: { en: 'Group by' }, caption: { en: 'One row for each order, but the status is gone.' }, play: [[1, 1], [2, 0]] },
        { label: { en: 'Row number' }, caption: { en: 'Newest first, keep number one: the latest status.' }, play: [[2, 1], [3, 2]] },
        { label: { en: 'Lag' }, caption: { en: 'Looks at the row before, so you see the minutes between two steps.' }, play: [[4, 1], [4, 3]] },
        { label: { en: 'Sum' }, caption: { en: 'Adds up from the first row to this one: a running total.' }, play: [[4, 3], [5, 0]] }
      ]
    },
    sources: [
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026)', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'DataLemur: SQL interview practice (Nick Singh)', url: 'https://datalemur.com/', kind: 'docs' }
    ]
  },

  'lake-warehouse': {
    knob: {
      label: { en: 'Where the data lives' },
      from: 6,
      options: [
        { label: { en: 'A plain lake' }, caption: { en: 'Half a file is left behind, somebody reads it, and the number is wrong.' }, play: [[2, 1], [3, 0]] },
        { label: { en: 'A lake with a list' }, caption: { en: 'A file goes on the list only when it is complete, so nobody reads half of it.' }, play: [[3, 1], [4, 0]] },
        { label: { en: 'Shared by all' }, caption: { en: 'One open copy: Spark writes it, finance and machine learning read it.' }, play: [[4, 1], [5, 0]] }
      ]
    },
    sources: [
      { title: 'Armbrust, Ghodsi, Xin, Zaharia: Lakehouse (CIDR 2021)', url: 'https://vldb.org/cidrdb/2021/lakehouse-a-new-generation-of-open-platforms-that-unify-data-warehousing-and-advanced-analytics.html', kind: 'paper' },
      { title: 'Apache Iceberg table spec (docs 1.12.0)', url: 'https://iceberg.apache.org/spec/', kind: 'spec' },
      { title: 'Delta Lake docs', url: 'https://docs.delta.io/', kind: 'docs' }
    ]
  },

  'distributed-processing': {
    knob: {
      label: { en: 'What the job does' },
      from: 7,
      options: [
        { label: { en: 'Drop broken dots' }, caption: { en: 'Each executor checks its own pieces and asks nobody. Quick.' }, play: [[2, 1], [3, 0]] },
        { label: { en: 'Add up by city' }, caption: { en: 'Riyadh is on every machine, so its parts travel over the network.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Add city names' }, caption: { en: 'The table is tiny, so every machine gets its own copy.' }, play: [[4, 2], [5, 0]] },
        { label: { en: 'One huge city' }, caption: { en: 'One machine gets a mountain of work, and the others wait.' }, play: [[5, 1], [6, 0]] }
      ]
    },
    sources: [
      { title: 'Apache Spark docs 4.3.0', url: 'https://spark.apache.org/docs/latest/', kind: 'docs' },
      { title: 'Zaharia et al.: Resilient Distributed Datasets (NSDI 2012)', url: 'https://www.usenix.org/conference/nsdi12/technical-sessions/presentation/zaharia', kind: 'paper' },
      { title: 'Dean and Ghemawat: MapReduce, simplified data processing on large clusters (OSDI 2004)', url: 'https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/', kind: 'paper' }
    ]
  }
});
