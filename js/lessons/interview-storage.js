/* Interview tab: Storage at scale. Trick questions from docs/lesson-audit.md; comparison tables arrive with each lesson's Phase 3 upgrade.
   Trick questions are FSRS cards keyed by position: append new ones, never reorder or delete. */
DE_INTERVIEW({
  'partitioning': {
    tricks: [
      { q: 'The table is partitioned by date, but queries filter by customer. Fix?', a: 'Pruning does nothing for that filter. Cluster or sort by customer inside the partitions.' },
      { q: 'Partition by user_id for fast user lookups?', a: 'No: millions of tiny partitions and small files. Cluster or bucket by user_id instead.' },
      { q: 'Why does a streaming table get slower over a week?', a: 'Small files pile up. Schedule compaction.' }
    ]
  },
  'lakehouse': {
    tricks: [
      { q: 'Does time travel replace backups?', a: 'No. Snapshots expire, and they live in the same storage and account as the table.' },
      { q: 'Two writers commit to the same table at once. What happens?', a: 'Optimistic concurrency: one commit wins, the other re-checks for conflicts and retries.' },
      { q: 'What does an Iceberg v3 deletion vector replace?', a: 'Positional delete files from v2.' }
    ]
  },
  'mpp-warehouse': {
    tricks: [
      { q: '`SELECT * ... LIMIT 10` in BigQuery on-demand: is it cheap?', a: 'No. You pay for every byte of every column read; LIMIT doesn\'t reduce bytes scanned.' },
      { q: 'An XL warehouse finishes in 10 minutes, an M in 40. Which costs more?', a: 'XL bills 4 times the rate for a quarter of the time, so about the same, and you get the answer sooner.' },
      { q: 'Snowflake auto-suspend after 10 seconds: good idea?', a: 'Usually not. Each resume bills at least 60 seconds and the warehouse loses its local cache.' }
    ]
  },
  'replication-cap': {
    tricks: [
      { q: 'With w + r > n, is a leaderless system linearizable?', a: 'No. Races and sloppy quorums still allow stale reads.' },
      { q: 'Serializable vs linearizable?', a: 'Serializable: transactions behave as if run one at a time. Linearizable: a single object always reflects the latest write in real time.' },
      { q: 'How many nodes does Raft need to survive two failures?', a: 'Five. A majority (2f + 1 nodes) survives f failures.' }
    ]
  },
  'cost-optimization': {
    tricks: [
      { q: 'Does a bigger warehouse mean a bigger bill?', a: 'Not if the runtime falls in proportion: credits per second scale with size.' },
      { q: 'The bill jumped. What is your first move?', a: 'Attribute cost by tag, warehouse and query before changing anything.' },
      { q: 'Can partitioning reduce BigQuery cost?', a: 'Yes. Pruned partitions are not scanned, so they are not billed.' }
    ]
  }
});
