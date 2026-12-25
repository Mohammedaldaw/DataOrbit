/* DataOrbit pipeline simulator: orders flow from an app through a partitioned log and a consumer group into a warehouse.
   Pure and deterministic: the same settings always give the same run, so a change in the result comes from the change you
   made. js/labs/pipe-lab.js draws it; tools/ci/pipeline.py checks its rules on random settings.

   What it models, and how (one tick is about a second):
   - The log: each order goes to one partition, chosen by its key. Order holds inside a partition, not across them.
   - The group: each partition has exactly one consumer, so consumers beyond the number of partitions sit idle.
   - Offsets: a consumer takes a batch (when 5 orders wait, or the oldest has waited 8 ticks) and commits its position. Commit after the work is done and a crash replays the batch
     (at least once). Commit before, and a crash skips what was not finished (at most once).
   - The sink: "append" adds a row every time; "upsert" writes by order id, so a replay changes nothing.
   - A message that cannot be read is retried forever and blocks its consumer, unless there is a dead letter queue.
   - Windows: revenue is published per window of event time, once the watermark (newest order time seen, minus the
     allowed wait) passes the window's end. An order that arrives after that is dropped.
   Simplified on purpose: one topic, equal work per message, instant writes, one crash at a time. */
(function () {
  'use strict';
  const TICKS = 260, STOP = 200, BATCH = 5, PATIENCE = 8, REBALANCE = 6, WINDOW = 40;   // orders stop at STOP; the rest is time to catch up
  const DEFAULTS = {
    partitions: 3, consumers: 3, key: 'order', commit: 'after', sink: 'upsert', dlq: true, wait: 0, windows: false,   // the engineer's choices
    rate: 1.4, speed: 1, spike: 0, crash: 0, poison: 0, late: 0, hot: 0.12, seed: 1                                     // the world's
  };
  function rng(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // What customers really did: the same for every pipeline you put behind it.
  function orders(w) {
    const r = rng(w.seed * 7919), out = []; let owed = 0;
    for (let t = 0; t < STOP; t++) {
      owed += w.rate * (w.spike && t >= 60 && t < 110 ? w.spike : 1);
      while (owed >= 1) {
        owed--;
        const hot = r() < w.hot, late = r() < w.late ? 6 + Math.floor(r() * 24) : 0;
        out.push({ id: out.length, rest: hot ? 0 : 1 + Math.floor(r() * 11), at: t, arrives: t + late, amount: 20 + Math.floor(r() * 17) * 5, bad: false });
      }
    }
    if (w.poison) { const b = out.find(o => o.at >= w.poison); if (b) b.bad = true; }
    return out;
  }

  function run(opts) {
    const c = Object.assign({}, DEFAULTS, opts), P = c.partitions, all = orders(c);
    const logs = Array.from({ length: P }, () => []), done = new Array(P).fill(0), committed = new Array(P).fill(0);
    const cons = Array.from({ length: c.consumers }, (_, i) => ({ i, up: true, parts: [], batch: null, turn: 0, credit: 0, stuck: 0 }));
    const rows = new Map(), copies = new Map();    // order id -> amount written; order id -> times written
    const dlq = [], lost = new Set(), dropped = new Set(), wins = [], frames = [];
    const byArrival = new Map(); all.forEach(o => { if (!byArrival.has(o.arrives)) byArrival.set(o.arrives, []); byArrival.get(o.arrives).push(o); });
    let seen = -1, pause = 0, appended = 0, maxLag = 0, lagSum = 0;
    const assign = () => { cons.forEach(k => { k.parts = []; k.turn = 0; }); const up = cons.filter(k => k.up); if (up.length) for (let p = 0; p < P; p++) up[p % up.length].parts.push(p); };
    assign();
    const write = (o, ev, k, p) => {
      if (c.windows) {
        const w = Math.floor(o.at / WINDOW), close = wins[w];
        if (close && close.closed != null && !rows.has(o.id)) { dropped.add(o.id); ev.push({ k: 'late', c: k.i, p, id: o.id }); return; }
      }
      const n = (copies.get(o.id) || 0) + 1; copies.set(o.id, n); rows.set(o.id, o.amount);
      if (c.sink === 'append' || n === 1) appended += o.amount;
      ev.push({ k: n > 1 ? (c.sink === 'append' ? 'dup' : 'same') : 'ok', c: k.i, p, id: o.id });
      if (o.at > seen) seen = o.at;
    };
    if (c.windows) for (let w = 0; w * WINDOW < STOP; w++) wins.push({ from: w * WINDOW, to: (w + 1) * WINDOW, closed: null });

    for (let t = 0; t < TICKS; t++) {
      const ev = [];
      (byArrival.get(t) || []).forEach(o => { const p = (c.key === 'order' ? o.id : o.rest) % P; logs[p].push(o); ev.push({ k: 'in', p, id: o.id }); });
      // a crash: the consumer with the first partition dies in the middle of a batch, the group takes a moment to share out its partitions
      const victim = cons[0];
      if (c.crash && t >= c.crash && !victim.crashed && (victim.batch && victim.batch.n >= 2 && victim.batch.from + victim.batch.n < victim.batch.to || t > c.crash + 40)) {
        victim.crashed = t; victim.up = false; pause = REBALANCE; ev.push({ k: 'crash', c: 0 });
        cons.forEach(k => {   // everyone stops and goes back to the last committed position
          if (k.batch) { const b = k.batch; if (k !== victim && c.commit === 'after') { committed[b.p] = b.from + b.n; } else if (c.commit === 'before') for (let j = b.from + b.n; j < b.to; j++) { const o = logs[b.p][j]; if (k === victim) { if (!copies.has(o.id)) lost.add(o.id); } else committed[b.p] = b.from + b.n; } }
          k.batch = null; k.credit = 0;
        });
        for (let p = 0; p < P; p++) done[p] = committed[p];
        assign();
      }
      if (victim.crashed && !victim.up && t >= victim.crashed + 30) { victim.up = true; pause = REBALANCE; cons.forEach(k => { if (k.batch) { committed[k.batch.p] = k.batch.from + k.batch.n; done[k.batch.p] = committed[k.batch.p]; k.batch = null; } }); assign(); ev.push({ k: 'back', c: 0 }); }
      if (pause > 0) pause--;
      else cons.forEach(k => {
        if (!k.up || !k.parts.length) return;
        k.credit = Math.min(k.credit + c.speed, 2);
        while (k.credit >= 1) {
          if (!k.batch) {   // take the next batch, one partition after another
            let p = -1; for (let j = 0; j < k.parts.length; j++) { const q = k.parts[(k.turn + j) % k.parts.length]; const n = logs[q].length - done[q]; if (n >= BATCH || (n && t - logs[q][done[q]].arrives >= PATIENCE)) { p = q; k.turn = (k.turn + j + 1) % k.parts.length; break; } }
            if (p < 0) { k.credit = Math.min(k.credit, 1); break; }
            k.batch = { p, from: done[p], to: Math.min(logs[p].length, done[p] + BATCH), n: 0 };
            if (c.commit === 'before') committed[p] = k.batch.to;
          }
          const b = k.batch, o = logs[b.p][b.from + b.n]; k.credit--;
          if (o.bad) { k.stuck++; if (!c.dlq || k.stuck < 3) { ev.push({ k: 'retry', c: k.i, p: b.p, id: o.id }); continue; } dlq.push(o.id); ev.push({ k: 'dlq', c: k.i, p: b.p, id: o.id }); k.stuck = 0; } else write(o, ev, k, b.p);
          b.n++; done[b.p] = b.from + b.n;
          if (b.from + b.n >= b.to) { if (c.commit === 'after') committed[b.p] = b.to; k.batch = null; }
        }
      });
      if (c.windows) {
        const mark = t >= STOP + 45 ? Infinity : seen - c.wait;   // when orders stop, everything left is published
        wins.forEach(w => { if (w.closed == null && mark >= w.to) { w.closed = t; w.flushed = mark === Infinity; ev.push({ k: 'publish', w: w.from / WINDOW }); } });
      }
      const lag = logs.map((l, p) => l.length - done[p]), total = lag.reduce((a, b) => a + b, 0);
      maxLag = Math.max(maxLag, total); lagSum += total;
      frames.push({ t, ev, lag, done: done.slice(), committed: committed.slice(), size: logs.map(l => l.length), up: cons.map(k => k.up), parts: cons.map(k => k.parts.slice()), stuck: cons.map(k => k.stuck > 0), pause, wrote: appended, rows: rows.size, seen, closed: wins.filter(w => w.closed != null).length });
    }

    const good = all.filter(o => !o.bad), truth = good.reduce((s, o) => s + o.amount, 0);
    const extra = [...copies.values()].reduce((s, n) => s + n - 1, 0);
    const left = frames[TICKS - 1].lag.reduce((a, b) => a + b, 0);
    const missing = good.filter(o => !rows.has(o.id) && !dropped.has(o.id) && !lost.has(o.id)).length;
    const perCons = cons.map(() => 0); frames.forEach(f => f.ev.forEach(e => { if (/ok|dup|same|late/.test(e.k)) perCons[e.c]++; }));
    const waits = wins.filter(w => !w.flushed).map(w => (w.closed == null ? TICKS : w.closed) - w.to);   // the last windows close only because orders stop
    let caught = STOP; for (let t = TICKS - 1; t >= 0; t--) if (frames[t].lag.reduce((a, b) => a + b, 0) > 0) { caught = t + 1; break; }
    return {
      cfg: c, orders: all, logs, frames, wins,
      sum: { truth, warehouse: appended, orders: good.length, rows: rows.size, duplicates: c.sink === 'append' ? extra : 0, replayed: extra, lost: [...lost].filter(id => !rows.has(id) && !all[id].bad).length, dropped: dropped.size, dlq: dlq.length,
        left, missing, maxLag, avgLag: lagSum / TICKS, caught, idle: perCons.filter(n => n === 0).length, publishDelay: waits.length ? Math.max(...waits) : 0, cost: c.consumers }
    };
  }

  window.DEPipe = { run, DEFAULTS, TICKS, STOP, WINDOW, BATCH };
})();
