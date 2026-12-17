/* Interview tab: Streaming. Trick questions from docs/lesson-audit.md; comparison tables arrive with each lesson's Phase 3 upgrade.
   Trick questions are FSRS cards keyed by position: append new ones, never reorder or delete. */
DE_INTERVIEW({
  'batch-stream': {
    tricks: [
      { q: 'Lambda vs Kappa architecture?', a: 'Lambda runs two code paths (batch plus speed layer); Kappa runs one streaming path and reprocesses by replaying the log.' },
      { q: 'Is Spark Structured Streaming real streaming?', a: 'By default it is micro-batch with exactly-once guarantees; continuous mode trades guarantees for lower latency.' },
      { q: 'When is streaming the wrong choice?', a: 'When nobody acts on the data faster than the next batch would deliver it.' }
    ]
  },
  'kafka': {
    tricks: [
      { q: 'Does Kafka still need ZooKeeper?', a: 'No. Since Kafka 4.0 it runs in KRaft mode only.' },
      { q: 'You add partitions to a keyed topic. What breaks?', a: 'Keys map to different partitions, so per-key order breaks across the change.' },
      { q: 'RF=3, min.insync.replicas=2, acks=all, and two brokers are down. What happens to writes?', a: 'They fail with a not-enough-replicas error instead of being acknowledged unsafely.' },
      { q: 'A consumer group has more consumers than the topic has partitions. What do the extras do?', a: 'Sit idle (in classic consumer groups). One partition goes to at most one consumer in the group.' }
    ]
  },
  'windows-watermarks': {
    tricks: [
      { q: 'All windows stopped closing, but data still flows. Why?', a: 'One idle partition is holding the minimum watermark back. Configure an idleness timeout.' },
      { q: 'Watermark delay is 30 seconds. Is anything later than that lost?', a: 'It goes to allowed lateness or a side output if configured; otherwise it is dropped.' },
      { q: 'Why does Spark append mode show window results late?', a: 'A window is emitted only once the watermark passes its end, by design.' }
    ]
  },
  'delivery-semantics': {
    tricks: [
      { q: 'Does Kafka exactly-once cover writes to Postgres?', a: 'No. The external write needs its own idempotency or a transaction tied to the offsets.' },
      { q: 'What is a zombie producer?', a: 'An old instance that wakes up after a new one took over. `transactional.id` fencing rejects its writes.' },
      { q: 'Consumers see records from aborted transactions. Why?', a: 'They use the default `read_uncommitted`. Set `isolation.level=read_committed`.' }
    ]
  }
});
