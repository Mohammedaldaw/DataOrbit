/* DataOrbit storage lab content: the controls and the exercises (js/labs/store-lab.js shows them, js/labs/store-sim.js runs them).

   exercise { id, title, symptom, start, knobs, queries, goals, diagnose, hints: [3], fix, trap: { set, why }, explain, say, lesson }
     start     the settings that cause the trouble; knobs: the controls on offer
     queries   what people run on the table, as described in js/labs/store-sim.js. days count from 0 (3 December) to 15 (18 December)
     goals     [{ label, ok(byId), show(byId) }]   byId is { queryId: result } from js/labs/store-sim.js
     fix       a setting that works; trap: the tempting one that does not. tools/ci/storage.py checks both */
(function () {
  window.DE_STORE_KNOBS = {
    format: { label: 'File format', options: [['csv', 'CSV, row by row'], ['parquet', 'Parquet, column by column']] },
    partition: { label: 'Partition by', options: [['none', 'Nothing'], ['day', 'Day'], ['city', 'City'], ['day, city', 'Day and city'], ['customer', 'Customer']] },
    sort: { label: 'Sort rows inside files by', options: [['none', 'Nothing'], ['restaurant', 'Restaurant'], ['customer', 'Customer']] },
    size: { label: 'Target file size', options: [[1, '1 MB'], [16, '16 MB'], [128, '128 MB'], [1024, '1 GB']] }
  };

  const size = mb => mb >= 1000 ? `${(mb / 1024).toFixed(1)} GB` : mb >= 10 ? `${Math.round(mb)} MB` : mb >= 0.1 ? `${mb.toFixed(1)} MB` : `${Math.round(mb * 1024)} KB`;
  const time = s => s >= 120 ? `${Math.round(s / 60)} min` : s >= 10 ? `${Math.round(s)} s` : `${s.toFixed(1)} s`;
  const count = n => `${n.toLocaleString('en-US')} file${n === 1 ? '' : 's'}`;
  window.DE_STORE_SHOW = { size, time, count };
  const reads = (id, label, mb) => ({ label: `${label} at most ${size(mb)}`, ok: r => r[id].mb <= mb, show: r => size(r[id].mb) });
  const opens = (id, label, n) => ({ label: `${label} at most ${count(n)}`, ok: r => r[id].opened <= n, show: r => count(r[id].opened) });
  const within = (id, label, s) => ({ label: `${label} within ${s} seconds`, ok: r => r[id].seconds <= s, show: r => time(r[id].seconds) });

  const daily = { id: 'daily', label: 'Yesterday\'s revenue', sql: "SELECT SUM(amount)\nFROM order_events\nWHERE event_day = '2026-12-18'\n  AND event = 'paid'", days: [15, 15], cols: 3 };
  const weekly = { id: 'weekly', label: 'Last 7 days by city', sql: "SELECT event_day, city, SUM(amount)\nFROM order_events\nWHERE event_day >= '2026-12-12'\n  AND event = 'paid'\nGROUP BY event_day, city", days: [9, 15], cols: 4 };

  window.DE_STORES = [
    { id: 'one-day', title: 'One day costs the whole table', symptom: 'Finance asks for yesterday\'s revenue every morning. One day of data, but the query reads all 16 days of it.',
      start: { partition: 'none' }, knobs: ['partition'], queries: [daily], goals: [reads('daily', 'The daily query reads', 100), opens('daily', 'It opens', 8)],
      diagnose: { q: 'The query asks for one day. Why does it open every file?', options: ['Rows from that day are spread over every file', 'SUM always reads the whole table', 'The files are too small'], right: 0, why: 'The table was loaded in one go, in no particular order. Any file may hold a row from yesterday, so every file has to be opened.' },
      hints: ['The query filters on one column. Can the files be separated by that column?', 'A partition is a separate group of files for each value. A filter on that column drops the other groups before opening anything.', 'Pick the column that comes after WHERE.'],
      fix: { partition: 'day' }, trap: { set: { partition: 'customer' }, why: 'The query does not filter by customer, so no partition is dropped. And 500,000 customers means 500,000 tiny files to open.' },
      explain: 'With one partition per day, the filter on event_day drops 15 of the 16 partitions before a single file is opened. That is partition pruning. It only works when the query filters on the partition column.',
      say: 'I partition by the column most queries filter on, usually the date, so the engine can skip every other partition.', lesson: 'partitioning' },

    { id: 'two-columns', title: 'Forty columns to read two', symptom: 'An analyst wants the average order amount over the whole table. It needs 2 of the 40 columns, and it reads all 16 GB.',
      start: { format: 'csv', partition: 'day' }, knobs: ['format', 'partition'], queries: [{ id: 'all', label: 'Average amount, all days', sql: "SELECT AVG(amount)\nFROM order_events\nWHERE event = 'paid'", cols: 2 }], goals: [reads('all', 'The query reads', 1000)],
      diagnose: { q: 'Every file is needed this time. So what is wasted?', options: ['The 38 columns nobody asked for', 'The time to sort the rows', 'The extra partitions'], right: 0, why: 'A CSV file keeps each row together. To reach the amount, the reader passes over every other column of that row.' },
      hints: ['No filter on day or city, so no partition can be dropped.', 'Look at the squares: each opened file is read completely. What if a file kept each column in its own place?', 'One of the two formats stores column by column.'],
      fix: { format: 'parquet' }, trap: { set: { partition: 'city' }, why: 'The query wants every city, so every partition is still read, with all 40 columns.' },
      explain: 'Parquet stores the values of one column next to each other, so the query reads 2 columns and leaves 38 alone. Here every column takes the same space. In real tables Parquet usually helps even more, because similar values compress well.',
      say: 'For analytics I use a columnar format, because queries touch a few columns of many rows; for reading whole records one at a time, a row format is better.', lesson: 'row-vs-column' },

    { id: 'small-files', title: 'Sixteen thousand small files', symptom: 'A streaming job writes events every few seconds. The weekly dashboard used to be quick. Now it takes a minute and a half, and the data is not bigger than planned.',
      start: { partition: 'day', size: 1 }, knobs: ['size', 'partition'], queries: [weekly], goals: [within('weekly', 'The weekly dashboard finishes', 10)],
      diagnose: { q: 'It reads only 4 columns of 7 days. Where does the time go?', options: ['Opening thousands of files', 'Adding up the amounts', 'Reading too many days'], right: 0, why: 'Seven days at 1 MB per file is 7,168 files. Each one has to be found, opened and its footer read before any data comes out.' },
      hints: ['Compare the data read with the number of files opened.', 'The partitions are fine: 9 of 16 days are dropped. The files inside them are the problem.', 'Compaction rewrites many small files into fewer big ones.'],
      fix: { size: 128 }, trap: { set: { partition: 'day, city' }, why: 'More partitions never make files bigger. The dashboard wants every city, so it still opens all of them.' },
      explain: 'Opening a file has a fixed cost, however little is inside. Streaming writes small files because it cannot wait for a big one, so a scheduled compaction job merges them afterwards.',
      say: 'When a streaming table gets slower over time I check the file count first, and schedule compaction toward files of a few hundred megabytes.', lesson: 'lakehouse' },

    { id: 'one-customer', title: 'Support needs one customer', symptom: 'Support opens the full history of one customer. It reads the entire table. Finance uses the same table for yesterday\'s revenue, and that must stay cheap.',
      start: { partition: 'day' }, knobs: ['partition', 'sort'], queries: [{ id: 'lookup', label: 'One customer\'s history', sql: 'SELECT *\nFROM order_events\nWHERE customer_id = 181500', customer: 181500, cols: 40 }, daily],
      goals: [opens('lookup', 'The customer lookup opens', 16), opens('daily', 'The daily query opens', 8)],
      diagnose: { q: 'Parquet keeps the smallest and largest customer id of every file. Why does that not help here?', options: ['Every file holds customers from the whole range', 'Customer ids are too long', 'Min and max only work on dates'], right: 0, why: 'The rows are in no order, so each file has a very small and a very large id. The customer could be in any of them.' },
      hints: ['Two queries, two filters. Only one can be the partition.', 'A partition needs few values with a lot of data each. A day fits. Half a million customers do not.', 'Keep the day as partition. Inside each day, put the rows of one customer next to each other.'],
      fix: { sort: 'customer' }, trap: { set: { partition: 'customer' }, why: 'The lookup opens a single file, but the daily query now has to open 500,000 of them.' },
      explain: 'Sorted by customer, each file covers a narrow range of ids. The min and max rule out 7 of the 8 files in each day without opening them. Engines call this clustering, sorting or Z-ordering, and it is made for columns with too many values to partition by.',
      say: 'I partition by a column with few values, like the date, and cluster by a column with many, like customer_id.', lesson: 'partitioning' },

    { id: 'one-fix', title: 'A small fix rewrites a whole day', symptom: 'One restaurant sent wrong prices yesterday. The correction touches a tiny part of the day, yet the job rewrites all of it.',
      start: { partition: 'day', size: 1024 }, knobs: ['size', 'sort'], queries: [{ id: 'fix', label: 'Correct one restaurant', sql: "MERGE INTO order_events e\nUSING corrections c\n   ON e.event_id = c.event_id\n  AND e.event_day = '2026-12-18'\n  AND e.restaurant_id = 40\nWHEN MATCHED THEN UPDATE\n  SET amount = c.amount", days: [15, 15], restaurant: 40, cols: 40, merge: true }, weekly],
      goals: [{ label: 'The correction rewrites at most 200 MB', ok: r => r.fix.mb <= 200, show: r => size(r.fix.mb) }, within('weekly', 'The weekly dashboard finishes', 10)],
      diagnose: { q: 'Why rewrite a whole file to change a few rows?', options: ['Data files are never edited in place', 'The job is badly written', 'Parquet locks the whole day'], right: 0, why: 'This table uses copy-on-write: change one row, and its whole file is written again. One file here holds the entire day.' },
      hints: ['The bigger the file, the more is rewritten for one row. But look at where the rows are, too.', 'With smaller files alone, the restaurant is still in every one of them.', 'Gather the restaurant\'s rows in one place, and use files that are not huge.'],
      fix: { size: 128, sort: 'restaurant' }, trap: { set: { size: 1 }, why: 'Tiny files, but the restaurant has rows in all of them, so the whole day is still rewritten. And the dashboard now opens thousands of files.' },
      explain: 'A copy-on-write change costs as much as the files it touches. Sorting puts the restaurant in one file, and a medium size keeps that file cheap to rewrite. When changes arrive all day, merge-on-read writes small delete files instead and pays for it when reading.',
      say: 'With copy-on-write, the cost of an update is the size of the files it touches, so I cluster by the update key or switch to merge-on-read for frequent changes.', lesson: 'lakehouse' },

    { id: 'one-table', title: 'One table for everyone', symptom: 'You inherit a folder of small CSV files. Finance wants yesterday, restaurants want their own week, and both are waiting. You get one layout for the table.',
      start: { format: 'csv', partition: 'none', size: 1 }, knobs: ['format', 'partition', 'sort', 'size'], queries: [daily, { id: 'portal', label: 'One restaurant\'s week', sql: "SELECT event_day, event, amount, rating, ...\nFROM order_events\nWHERE event_day >= '2026-12-12'\n  AND restaurant_id = 40", days: [9, 15], restaurant: 40, cols: 10 }],
      goals: [reads('daily', 'The daily query reads', 100), reads('portal', 'The restaurant page reads', 300), within('portal', 'The restaurant page opens', 3)],
      diagnose: { q: 'What do the two queries have in common?', options: ['Both filter by day', 'Both filter by restaurant', 'Both need every column'], right: 0, why: 'Both name a range of days, and only one names a restaurant. The shared filter is the best partition.' },
      hints: ['Start with the partition: the filter both queries share.', 'Then the second filter: many restaurants, so sort by it rather than partition by it.', 'Last, the format that reads only the columns asked for, in files big enough to be worth opening.'],
      fix: { format: 'parquet', partition: 'day', sort: 'restaurant', size: 128 }, trap: { set: { format: 'parquet', partition: 'customer', size: 128 }, why: 'The target size does not matter when each customer has a tiny folder. Both queries open 500,000 files.' },
      explain: 'Each choice removes a different waste: the partition drops days, the sort skips files, Parquet leaves columns alone, and bigger files cut the cost of opening. You get one partitioning and one sort order, so they go to the filters people use most.',
      say: 'I start from the queries: partition by the shared filter, cluster by the next most selective one, store it as Parquet, and keep files at a healthy size.', lesson: 'cost-optimization' }
  ];
})();
