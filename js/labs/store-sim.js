/* DataOrbit storage lab simulator: lays a table out as files, then works out which files each query has to open.
   js/labs/store-lab.js draws the result; tools/ci/storage.py checks it against a table that is really partitioned, sorted
   and cut into files row by row.

   DEStore.run(settings, queries) -> { parts, files, results: [{ q, opened, cut, skipped, mb, seconds, states }] }
     settings  { partition, sort, size (MB per file), format }
     query     { id, label, sql, days: [first, last] (counted from 0), city, restaurant, customer, cols, merge }
     opened    files read. cut: never considered, their partition is out. skipped: their min and max rule them out
     states    per partition, one character per file: o opened, c cut, s skipped

   The rules, the same ones real engines use:
     - a filter on the partition column drops whole partitions
     - Parquet keeps the min and max of every column per file and per row group. In a sorted file those ranges are
       narrow, so a filter on the sort column skips the rest. In an unsorted file every range is wide and nothing is skipped
     - Parquet reads only the columns a query names. A row format such as CSV or JSON reads everything
     - a copy-on-write merge rewrites every file that holds a matching row, whole
   The speeds are round numbers for this lab, shown on the page, not a benchmark. */
(function () {
  'use strict';
  const T = { name: 'order_events', days: 16, dayMb: 1024, cols: 40, customers: 500000, restaurants: 256, cities: [['Riyadh', 0.5], ['Jeddah', 0.25], ['Dammam', 0.15], ['Abha', 0.1]], group: 128 };
  const SPEED = { open: 0.05, mbps: 100, workers: 4 };   // seconds to open a file, MB per second per worker
  const DEFAULTS = { partition: 'none', sort: 'none', size: 128, format: 'parquet' };

  function layout(set, t) {
    t = t || T;
    const total = t.days * t.dayMb, days = [...Array(t.days).keys()], out = [];
    if (set.partition === 'day') days.forEach(d => out.push({ day: d, mb: t.dayMb }));
    else if (set.partition === 'city') t.cities.forEach((c, i) => out.push({ city: i, mb: total * c[1] }));
    else if (set.partition === 'day, city') days.forEach(d => t.cities.forEach((c, i) => out.push({ day: d, city: i, mb: t.dayMb * c[1] })));
    else if (set.partition === 'customer') out.push({ perCustomer: true, count: t.customers, mb: total / t.customers });   // one entry stands for every customer
    else out.push({ mb: total });
    out.forEach(p => { p.count = p.count || 1; p.n = Math.max(1, Math.ceil(p.mb / set.size - 1e-9)); p.file = p.mb / p.n; });
    return out;
  }

  // where the filtered value sits along the sort column, as a share from 0 to 1. null: the sort does not help this query
  function range(set, q, t) {
    if (set.format !== 'parquet') return null;
    const n = { restaurant: t.restaurants, customer: t.customers }[set.sort];
    return n && q[set.sort] != null ? [q[set.sort] / n, (q[set.sort] + 1) / n] : null;
  }
  const hits = (i, n, r) => !r || (r[0] < (i + 1) / n - 1e-12 && r[1] > i / n + 1e-12);

  function query(set, parts, q, t) {
    const r = range(set, q, t), share = set.format === 'parquet' && !q.merge ? q.cols / t.cols : 1, states = [];
    let opened = 0, cut = 0, skipped = 0, mb = 0, longest = 0;
    parts.forEach(p => {
      const out = p.day != null && q.days && (p.day < q.days[0] || p.day > q.days[1]) || p.city != null && q.city != null && p.city !== q.city;
      if (out) { cut += p.n * p.count; states.push('c'.repeat(p.n)); return; }
      const live = p.perCustomer && q.customer != null ? 1 : p.count;   // a filter on the partition column leaves one customer
      cut += (p.count - live) * p.n;
      const groups = Math.max(1, Math.ceil(p.file / t.group - 1e-9)); let s = '';
      for (let i = 0; i < p.n; i++) {
        if (!p.perCustomer && !hits(i, p.n, r)) { s += 's'; skipped += live; continue; }
        s += 'o'; opened += live;
        let g = 0; for (let k = 0; k < groups; k++) if (q.merge || p.perCustomer || hits(i * groups + k, p.n * groups, r)) g++;
        mb += live * g * p.file / groups * share; longest = Math.max(longest, p.file / groups * share);
      }
      states.push(s);
    });
    // the work is shared between the workers, but one piece of a file cannot be split further. A merge reads and writes
    const factor = q.merge ? 2 : 1, work = opened * SPEED.open + factor * mb / SPEED.mbps;
    const seconds = opened ? Math.max(work / SPEED.workers, SPEED.open + factor * longest / SPEED.mbps) : 0;
    return { q, opened, cut, skipped, mb, seconds, states };
  }

  function run(set, queries, table) {
    const t = Object.assign({}, T, table), s = Object.assign({}, DEFAULTS, set), parts = layout(s, t);
    return { set: s, parts, files: parts.reduce((a, p) => a + p.n * p.count, 0), results: queries.map(q => query(s, parts, q, t)) };
  }
  window.DEStore = { run, TABLE: T, SPEED, DEFAULTS };
})();
