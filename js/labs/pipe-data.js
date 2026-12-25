/* DataOrbit pipeline lab content: the controls and the incidents (js/labs/pipe-lab.js shows them, js/labs/pipe-sim.js runs them).

   incident { id, title, symptom, world, start, knobs, goals, diagnose, hints: [3], fix, trap: { set, why }, explain, say, lesson }
     world     what happens to the pipeline (a crash, a rush...). The learner cannot change it
     start     the settings that cause the trouble
     knobs     the controls on offer
     goals     [{ label, ok(sum), show(sum) }]   sum is the summary from js/labs/pipe-sim.js
     fix       a setting that works; trap: the tempting fix that does not, and why. tools/ci/pipeline.py checks both */
(function () {
  window.DE_PIPE_KNOBS = {
    partitions: { label: 'Partitions', options: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '6']] },
    consumers: { label: 'Consumers', options: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '6']] },
    key: { label: 'Partition key', options: [['restaurant', 'Restaurant'], ['order', 'Order id']] },
    commit: { label: 'Save position', options: [['before', 'Before the write'], ['after', 'After the write']] },
    sink: { label: 'Write to the warehouse', options: [['append', 'Append a row'], ['upsert', 'Upsert by order id']] },
    dlq: { label: 'Unreadable message', options: [[false, 'Retry until it works'], [true, 'Set aside after 3 tries']] },
    wait: { label: 'Wait for late orders', options: [[0, 'No wait'], [10, '10 s'], [40, '40 s'], [90, '90 s']] }
  };

  const sar = n => n.toLocaleString('en-US') + ' SAR';
  const exact = { label: 'The warehouse matches what customers paid', ok: s => s.warehouse === s.truth, show: s => s.warehouse === s.truth ? sar(s.truth) : `${sar(s.warehouse)} instead of ${sar(s.truth)}` };
  const lag = n => ({ label: `Never more than ${n} orders waiting`, ok: s => s.maxLag <= n, show: s => `${s.maxLag} at the worst moment` });
  const workers = n => ({ label: `At most ${n} consumers to pay for`, ok: s => s.cost <= n, show: s => `${s.cost}${s.idle ? `, ${s.idle} of them idle` : ''}` });
  const caughtUp = { label: 'Every order is processed', ok: s => s.left === 0, show: s => s.left ? `${s.left} still waiting` : 'nothing left waiting' };

  window.DE_PIPES = [
    { id: 'too-much-revenue', title: 'Revenue is too high', symptom: 'Finance says the dashboard shows more revenue than the bank. It started after a consumer crashed and restarted.',
      world: { crash: 90, seed: 3 }, start: { partitions: 3, consumers: 3, commit: 'after', sink: 'append' }, knobs: ['commit', 'sink'], goals: [exact],
      diagnose: { q: 'Watch the crash. What went wrong?', options: ['Some orders were written twice', 'Customers ordered more', 'The queue lost its order'], right: 0, why: 'The consumer wrote part of a batch and died before saving its position. Its replacement read the same orders again.' },
      hints: ['Look at the red dots just after the crash. Those orders are already in the warehouse.', 'Reading twice is hard to avoid after a crash. Can the write survive being repeated?', 'If the warehouse writes by order id, the second write lands on the same row.'],
      fix: { sink: 'upsert' }, trap: { set: { commit: 'before' }, why: 'Saving the position first stops the repeats, but now the crash skips the orders it had not written yet. Too high became too low.' },
      explain: 'Saving the position after the write gives at-least-once delivery: a crash replays the last batch. With an upsert by order id, a replay changes nothing, so the result is correct no matter how many times it runs.',
      say: 'I pair at-least-once delivery with an idempotent write, such as an upsert by business key, so a replay is harmless.', lesson: 'idempotency' },

    { id: 'missing-orders', title: 'Orders went missing', symptom: 'A customer has a receipt, but the warehouse has no such order. There was a consumer crash that evening.',
      world: { crash: 70, seed: 5 }, start: { partitions: 3, consumers: 3, commit: 'before', sink: 'append' }, knobs: ['commit', 'sink'], goals: [exact],
      diagnose: { q: 'Where did the orders go?', options: ['They are still in the queue, marked as read', 'The app never sent them', 'The warehouse deleted them'], right: 0, why: 'The consumer saved its position first, then crashed before writing. The next one starts after orders nobody wrote.' },
      hints: ['When does the consumer say "I have read this": before or after the order is safe?', 'Save the position only once the write is done.', 'That alone can repeat orders after a crash. You know the fix for that too.'],
      fix: { commit: 'after', sink: 'upsert' }, trap: { set: { commit: 'after' }, why: 'Now nothing is lost, but the crash replays part of a batch and append writes it twice. You need both changes.' },
      explain: 'Position saved before the write is at-most-once: a crash loses work silently. After the write is at-least-once. Exactly the right result needs at-least-once reading plus a write that can be repeated.',
      say: 'Where the offset is committed decides the failure: before the write you lose data, after the write you repeat it.', lesson: 'delivery-semantics' },

    { id: 'dinner-rush', title: 'The dinner rush', symptom: 'Every evening the dashboard falls minutes behind. The team doubled the consumers yesterday and nothing changed.',
      world: { spike: 2.6, rate: 1.4, seed: 2 }, start: { partitions: 2, consumers: 4 }, knobs: ['partitions', 'consumers'], goals: [lag(25), workers(4)],
      diagnose: { q: 'Four consumers are running. Why is it still slow?', options: ['Two of them have nothing to read', 'The network is slow', 'The orders are too big'], right: 0, why: 'In a consumer group, each partition is read by one consumer only. Two partitions can keep two consumers busy.' },
      hints: ['Look at the consumers. Are all of them working?', 'A partition has only one reader in the group. Partitions are the limit on how many can work at once.', 'Give every consumer a partition of its own, and stay within the budget.'],
      fix: { partitions: 4, consumers: 4 }, trap: { set: { consumers: 6 }, why: 'More consumers than partitions only adds idle machines, and here it also breaks the budget.' },
      explain: 'Partitions set the ceiling on parallelism in a consumer group. Adding consumers helps only up to the number of partitions, so choose partitions for your peak, not your average.',
      say: 'Consumers scale only up to the number of partitions, so I size partitions for peak traffic and check consumer lag.', lesson: 'kafka' },

    { id: 'hot-restaurant', title: 'One famous restaurant', symptom: 'A restaurant went viral. Its orders pile up and arrive late, while most of the consumers look bored.',
      world: { hot: 0.6, rate: 1.9, seed: 4 }, start: { partitions: 4, consumers: 4, key: 'restaurant' }, knobs: ['partitions', 'consumers', 'key'], goals: [lag(20), workers(4)],
      diagnose: { q: 'Why does one partition grow and the others stay empty?', options: ['Every order of a restaurant goes to the same partition', 'That consumer is broken', 'The queue is full'], right: 0, why: 'The key decides the partition. With the restaurant as key, 60% of all orders have the same key.' },
      hints: ['Compare the lanes. What do the orders in the long one have in common?', 'The same key always lands in the same partition. You need a key with many different values.', 'Every order has its own id.'],
      fix: { key: 'order' }, trap: { set: { partitions: 6 }, why: 'More partitions do not split one key. The famous restaurant still goes to a single lane.' },
      explain: 'This is skew: one key holds most of the data, so one worker does most of the work. A key with many values spreads it out. The price is that orders of one restaurant are no longer read in sequence, so check that nobody depends on that.',
      say: 'A good partition key has many evenly used values and keeps together only what truly needs ordering.', lesson: 'partitioning' },

    { id: 'stuck', title: 'One bad message', symptom: 'The pipeline is running, with no crash and no error page. But since this morning a third of the orders never arrive.',
      world: { poison: 60, rate: 1.4, seed: 6 }, start: { partitions: 3, consumers: 3, dlq: false }, knobs: ['consumers', 'partitions', 'dlq'], goals: [caughtUp, exact],
      diagnose: { q: 'What is the stuck consumer doing?', options: ['Trying the same unreadable message again and again', 'Waiting for new orders', 'Restarting'], right: 0, why: 'Messages in a partition are read in order. The consumer cannot pass one it fails to read, so everything behind it waits.' },
      hints: ['One consumer is blinking. Which message is at the front of its lane?', 'Retrying helps when the problem goes away. A broken message stays broken.', 'Put it somewhere safe, raise an alert, and move on.'],
      fix: { dlq: true }, trap: { set: { consumers: 6, partitions: 6 }, why: 'More lanes make the blocked share smaller, but one lane still never moves.' },
      explain: 'A message that always fails is a poison message. After a few tries, move it to a dead letter queue: the pipeline keeps flowing, and the message is kept so someone can fix it and replay it.',
      say: 'I retry what might recover, and send what never will to a dead letter queue with an alert, so one bad record cannot stop the rest.', lesson: 'orchestration' },

    { id: 'late-orders', title: 'The number is too low', symptom: 'Revenue is published every 40 seconds. Riders in tunnels send their orders late, and the published numbers come out too low.',
      world: { late: 0.2, windows: true, rate: 1.4, seed: 7 }, start: { partitions: 3, consumers: 3, wait: 0 }, knobs: ['wait'], goals: [exact, { label: 'Published at most 50 s after the window ends', ok: s => s.publishDelay <= 50, show: s => `${s.publishDelay} s at the slowest` }],
      diagnose: { q: 'What happens to an order that arrives after its window was published?', options: ['It is dropped', 'It is added to the next window', 'The window opens again'], right: 0, why: 'Its window is closed. In this pipeline nothing reopens a published window, so the order is dropped.' },
      hints: ['An order belongs to the window when it was placed, not when it arrived.', 'You can hold each window open a little longer before publishing.', 'Orders arrive up to 29 seconds late, and the consumers can hold a batch for a few more. Waiting far beyond that buys nothing.'],
      fix: { wait: 40 }, trap: { set: { wait: 90 }, why: 'Every order is counted, but the number comes out too late to be useful.' },
      explain: 'The watermark says "I believe I have seen everything up to this time". Wait longer and you count more late orders but publish later. The right wait comes from measuring how late your data really is.',
      say: 'Allowed lateness trades completeness for freshness, so I set it from the measured delay, and plan a correction for whatever still comes after.', lesson: 'windows-watermarks' },

    { id: 'friday-night', title: 'Friday night, everything at once', symptom: 'A rush, a viral restaurant, a bad message and a crash, all in one evening. You are on call, with a budget for 4 consumers.',
      world: { spike: 2.2, rate: 1.3, hot: 0.5, crash: 120, poison: 80, seed: 8 }, start: { partitions: 2, consumers: 3, key: 'restaurant', commit: 'before', sink: 'append', dlq: false }, knobs: ['partitions', 'consumers', 'key', 'commit', 'sink', 'dlq'], goals: [exact, caughtUp, lag(60), workers(4)],
      diagnose: { q: 'Where do you start?', options: ['Make it correct first, then make it fast', 'Add as many consumers as possible', 'Turn off the dashboard'], right: 0, why: 'A fast wrong number is worse than a slow right one. Stop the losses and repeats, then work on the lag.' },
      hints: ['Correctness is two settings: when the position is saved, and how the write behaves when repeated.', 'One setting keeps the bad message from blocking its lane.', 'Then spread the load: a key with many values, and one partition per consumer or more.'],
      fix: { partitions: 4, consumers: 4, key: 'order', commit: 'after', sink: 'upsert', dlq: true }, trap: { set: { partitions: 6, consumers: 6 }, why: 'More machines do not fix wrong settings. Orders are still lost, and the budget is gone.' },
      explain: 'Real incidents stack up. The order of work matters: correctness, then flow, then speed, then cost. Each control answers one failure, and together they make a pipeline you can leave alone on a Friday.',
      say: 'On call I protect correctness first, then unblock the flow, then tune throughput, and I check the cost last.', lesson: 'system-design' }
  ];
})();
