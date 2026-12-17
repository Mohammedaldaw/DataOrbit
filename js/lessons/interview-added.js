/* Interview tab for the lessons added in the 2026-12 upgrade. See DE_INTERVIEW in narrate.js for the shape.
   Trick questions are FSRS cards keyed by position: append new ones, never reorder or delete. */
DE_INTERVIEW({
  'sql-patterns': {
    compare: [
      { title: 'Hear the words, reach for the pattern',
        cols: ['The question says', 'Pattern', 'SQL shape'],
        rows: [
          ['"top 3 per", "best in each"', 'Top N per group', '`RANK() OVER (PARTITION BY g ORDER BY x DESC) <= 3`'],
          ['"latest", "remove duplicates"', 'Dedupe', '`ROW_NUMBER() ... = 1` with a tie-breaker'],
          ['"consecutive", "streak"', 'Gaps and islands', '`day - ROW_NUMBER()` as a group key'],
          ['"session", "30 minutes of inactivity"', 'Sessionization', '`LAG` gap flag, then running `SUM`'],
          ['"retention", "cohort"', 'Cohort', 'first month per user, `COUNT(DISTINCT)` / cohort size'],
          ['"did X but not Y"', 'Anti join', '`NOT EXISTS`'],
          ['"median", "p90"', 'Percentile', '`PERCENTILE_CONT` vs `PERCENTILE_DISC`']
        ] },
      { title: 'ROW_NUMBER vs RANK vs DENSE_RANK on 100, 100, 90',
        cols: ['Function', 'Result', 'Use when'],
        rows: [
          ['ROW_NUMBER', '1, 2, 3', 'You need exactly one row per group (dedupe, latest)'],
          ['RANK', '1, 1, 3', 'Ties share a place and the next place is skipped (sports ranking)'],
          ['DENSE_RANK', '1, 1, 2', 'Nth distinct value, such as second highest salary']
        ] }
    ],
    tricks: [
      { q: 'Second highest salary, when salaries can tie and there may be no second value?', a: 'Use `DENSE_RANK() = 2`, and wrap it (for example a scalar subquery or MAX over the filtered rows) so it returns NULL when no second value exists.' },
      { q: 'A ROW_NUMBER dedupe returns different rows on each run. Why?', a: 'The ORDER BY has ties, so the order is nondeterministic. Add a tie-breaker column such as a load id or the primary key.' },
      { q: 'A running total jumps on dates that appear twice. Why?', a: 'With ORDER BY and no frame, the default frame is RANGE, so tied rows share a total. Use `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.' },
      { q: 'COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)?', a: 'All rows; rows where col is not NULL; distinct non-NULL values of col.' }
    ]
  },
  'join-algorithms': {
    compare: [
      { title: 'Nested loop vs hash join vs merge join',
        cols: ['', 'Nested loop', 'Hash join', 'Merge join'],
        rows: [
          ['Best when', 'Small outer side, index on the inner', 'Big unsorted inputs, one fits in memory', 'Both inputs already sorted on the key'],
          ['Join condition', 'Any (=, <, BETWEEN, LIKE)', 'Equality only', 'Equality (in Postgres)'],
          ['Memory', 'Almost none', 'The build side (work_mem × hash_mem_multiplier)', 'Sort memory if not pre-sorted'],
          ['Failure mode', 'Millions of outer rows: millions of lookups', 'Build side spills: Batches > 1', 'Sorting two huge inputs first'],
          ['Spark cousin', 'Broadcast nested loop join', 'Broadcast or shuffle hash join', 'Sort-merge join (the default)']
        ] },
      { title: 'EXPLAIN vs EXPLAIN ANALYZE',
        cols: ['', 'EXPLAIN', 'EXPLAIN (ANALYZE)'],
        rows: [
          ['Runs the query?', 'No', 'Yes, including writes'],
          ['Shows', 'Plan tree, estimated cost and rows', 'Plus actual rows, time, loops; buffers by default in Postgres 18'],
          ['Use for', 'A quick look at a plan, even on production', 'Finding where estimates are wrong']
        ] }
    ],
    tricks: [
      { q: 'You run EXPLAIN ANALYZE on a DELETE to check the plan. What just happened?', a: 'The rows were deleted: ANALYZE executes the statement. Wrap it in `BEGIN; ... ROLLBACK;`.' },
      { q: 'An inner Index Scan shows actual rows=1, loops=47,912. How many rows did it return?', a: '47,912. Actual rows and time are averages per loop; multiply by loops.' },
      { q: 'Why can Postgres only use a nested loop for `ON o.created_at BETWEEN p.starts AND p.ends`?', a: 'Hash and merge joins need an equality operator. A range join needs a nested loop, ideally with an index on the inner side.' },
      { q: 'Right after a big load, a query that took 1 s now takes 10 minutes. First thing to check?', a: 'Estimated vs actual rows in EXPLAIN ANALYZE. Statistics are stale, so the planner picked a nested loop for what it thinks is a tiny table. Run `ANALYZE` after big loads.' },
      { q: 'A hash join shows "Batches: 16". What does it mean and what do you do?', a: 'The hash table did not fit in memory (work_mem × hash_mem_multiplier) and spilled to disk in 16 batches. Raise work_mem for that session or query, or shrink the build side by filtering earlier.' }
    ]
  },
  'isolation-mvcc': {
    compare: [
      { title: 'Snapshot isolation vs Serializable (SSI) in Postgres',
        cols: ['', 'Repeatable Read (snapshot isolation)', 'Serializable (SSI)'],
        rows: [
          ['Snapshot', 'One per transaction', 'One per transaction'],
          ['Two writes to the same row', 'Second writer aborts (40001)', 'Second writer aborts (40001)'],
          ['Write skew', 'Allowed', 'One transaction aborts (40001)'],
          ['Extra cost', 'None beyond MVCC', 'Tracks reads (predicate locks); some false-positive aborts'],
          ['App must', 'Retry on 40001', 'Retry on 40001, more often']
        ] },
      { title: 'Pessimistic vs optimistic concurrency',
        cols: ['', 'Pessimistic', 'Optimistic'],
        rows: [
          ['How', 'Lock first: `SELECT ... FOR UPDATE`', 'Check at write: version column, or SSI'],
          ['Conflicts', 'Wait in a queue', 'Abort and retry'],
          ['Best for', 'Hot rows, high contention', 'Rare conflicts, short transactions'],
          ['Risk', 'Deadlocks, long waits', 'Retry storms under contention']
        ] }
    ],
    tricks: [
      { q: 'Is Repeatable Read the same in Postgres and MySQL?', a: 'No. Postgres RR is snapshot isolation: no phantoms, and the second writer of a row aborts. MySQL InnoDB RR reads a snapshot for plain SELECTs, but UPDATEs and locking reads see the latest row (with next-key locks), and lost updates are not detected.' },
      { q: 'What is write skew, and which Postgres level stops it?', a: 'Two transactions read the same rows, write different rows, and together break a rule (both dispatchers take a courier off). Only Serializable stops it; or lock the rows you read with FOR UPDATE.' },
      { q: 'Why can one idle session make a busy table grow for hours?', a: 'Its open snapshot may still need old row versions, so VACUUM cannot remove dead versions newer than it. End it, and set `idle_in_transaction_session_timeout`.' },
      { q: 'Your Serializable transactions sometimes fail with 40001. Is that a bug?', a: 'No, it is how SSI works. Retry the whole transaction (reads included) with backoff, and keep those transactions short.' },
      { q: 'In Postgres, does a long report block updates to the rows it reads?', a: 'No. MVCC gives the report its snapshot version; writers create new versions. Only writers to the same row wait for each other (and DDL takes stronger locks).' }
    ]
  },
  'nosql-models': {
    compare: [
      { title: 'Which data model for which access pattern',
        cols: ['Model', 'Access', 'Pick it for', 'Gives up'],
        rows: [
          ['Key-value', 'Get and put by key', 'Sessions, carts, caches, rate limits', 'Queries by value'],
          ['Document', 'By id or indexed fields', 'Aggregates read together (a menu, a profile)', 'Joins across documents'],
          ['Wide-column', 'Partition key + clustering range', 'Huge write rates, timelines, time series', 'Joins, ad hoc filters'],
          ['Graph', 'Traversals and patterns', 'Multi-hop relations: fraud rings, referrals', 'Bulk scans and aggregates'],
          ['Relational', 'Any SQL', 'Default: transactions, joins, ad hoc queries', 'Extreme write scale on one node']
        ] },
      { title: 'B-tree vs LSM-tree',
        cols: ['', 'B-tree', 'LSM-tree'],
        rows: [
          ['Write', 'Update the page in place (plus WAL)', 'Append to commit log + memtable; flush SSTables'],
          ['Read', 'One root-to-leaf walk', 'Memtable, then SSTables newest first; bloom filters'],
          ['Background work', 'VACUUM / page splits', 'Compaction'],
          ['Delete', 'Remove from the page', 'Write a tombstone; purged later'],
          ['Examples', 'Postgres, InnoDB, SQL Server', 'Cassandra, RocksDB, HBase, ScyllaDB']
        ] }
    ],
    tricks: [
      { q: 'Partition key vs clustering key in Cassandra?', a: 'The partition key is hashed to pick the replicas and must be given in every query; the clustering key sorts rows inside the partition, so you can read a range of it.' },
      { q: 'Your Cassandra query needs ALLOW FILTERING. What does that tell you?', a: 'The table is keyed for a different query; this one scans partitions across the cluster. Add a table keyed for this query (written alongside) instead.' },
      { q: 'Why are deletes a problem in LSM stores?', a: 'A delete writes a tombstone. Tombstones stay until gc_grace_seconds passes and compaction runs, and reads must skip over them, so delete-heavy partitions get slow.' },
      { q: 'Why might MongoDB not be the right call for orders and payments?', a: 'Orders, payments and inventory relate many-to-many and need multi-row transactions and ad hoc joins. A relational database fits; MongoDB can do transactions, but you lose the reason to choose it.' },
      { q: 'What is write amplification, and which engine has more?', a: 'Bytes written to disk per byte the app wrote. LSM rewrites data during compaction (leveled compaction most); B-trees rewrite whole pages and the WAL. Both have it; the shape differs.' }
    ]
  },
  'system-design': {
    compare: [
      { title: 'Freshness target → design',
        cols: ['Target', 'Design', 'Cost and effort'],
        rows: [
          ['Next morning', 'Nightly batch (Airflow + dbt)', 'Lowest'],
          ['Minutes', 'Micro-batch or incremental models every few minutes', 'Moderate'],
          ['Seconds', 'Streaming with state (Flink, Kafka Streams) into a fast store', 'Highest: state, watermarks, on-call'],
          ['Sub-second reads', 'Precomputed results in a key-value or real-time OLAP store', 'High, plus a second copy of the data']
        ] },
      { title: 'Lambda vs Kappa',
        cols: ['', 'Lambda', 'Kappa'],
        rows: [
          ['Paths', 'Batch and streaming, merged at serving', 'Streaming only; reprocess by replaying the log'],
          ['Pro', 'Batch path can recompute everything simply', 'One codebase, one set of semantics'],
          ['Con', 'Two codebases that must agree', 'Replays need long log retention (or tiered storage)'],
          ['Today', 'Often a lakehouse batch path plus a narrow streaming path', 'Common when the stream engine also does backfills']
        ] }
    ],
    tricks: [
      { q: 'The interviewer says "real-time". What do you ask first?', a: 'How fresh, exactly, and for whom? Seconds, minutes and hours lead to very different designs and costs. Often only one use case needs seconds.' },
      { q: 'Quick: 1 billion events a day is how many per second?', a: 'About 11,600 on average (10^9 ÷ 86,400). Plan for a peak of 2 to 5 times that and say which you assumed.' },
      { q: 'Why put Kafka between the app database and the warehouse?', a: 'Decoupling (the app does not care who reads), many consumers from one copy, replay after bugs, and buffering during spikes or warehouse downtime.' },
      { q: 'How do you make dashboard revenue match finance?', a: 'One metric definition (semantic layer), idempotent loads (MERGE on the order key), event-time handling with restatement of recent days, and a daily reconciliation against the source with an alert.' },
      { q: 'You do not know a number you need. What do you do?', a: 'State an assumption, round it, compute, and move on; note it so you can revisit. Reasoning with clear assumptions is what is being scored.' }
    ]
  },
  'ml-basics': {
    compare: [
      { title: 'Precision vs recall', cols: ['', 'Precision', 'Recall'],
        rows: [['Asks', 'Of what we flagged, how much was right?', 'Of all real positives, how much did we catch?'], ['Formula', 'TP ÷ (TP + FP)', 'TP ÷ (TP + FN)'], ['Favour when', 'False alarms are costly (blocking good customers)', 'Misses are costly (fraud slipping through)'], ['Raise it by', 'A higher threshold', 'A lower threshold']] },
      { title: 'Bagging vs boosting', cols: ['', 'Bagging', 'Boosting'],
        rows: [['Training', 'Many models in parallel on resamples', 'Models in sequence, each fixing the last one\'s errors'], ['Mainly reduces', 'Variance', 'Bias'], ['Example', 'Random forest', 'Gradient boosting (XGBoost, LightGBM)']] }
    ],
    tricks: [
      { q: 'Your fraud model has 99% accuracy. Is it good?', a: 'Unknown. With 1% fraud, always predicting "not fraud" scores 99%. Ask for precision and recall, or PR-AUC.' },
      { q: 'Why not split time-series data at random?', a: 'Future rows end up in training, so the model "knows" patterns it could not have known, and the test score is inflated. Split by time.' },
      { q: 'Name three kinds of data leakage.', a: 'Target leakage (a feature caused by the label), temporal leakage (future data in features or splits), and preprocessing leakage (scalers or encoders fitted before the split). Duplicates across splits are a fourth.' },
      { q: 'ROC-AUC or PR-AUC for a 0.5% positive rate?', a: 'PR-AUC. ROC-AUC uses the false positive rate, which stays tiny when negatives are abundant, so it looks flattering.' }
    ]
  },
  'vector-search': {
    compare: [
      { title: 'IVF vs HNSW', cols: ['', 'IVF', 'HNSW'],
        rows: [['Structure', 'k-means clusters', 'Layered proximity graph'], ['Build', 'Needs a training step; fast', 'No training; slower builds'], ['Query knob', 'nprobe (clusters scanned)', 'ef_search (candidates kept)'], ['Memory', 'About the vectors themselves (less with PQ)', 'Vectors plus graph links'], ['Data changes', 'Clusters go stale: rebuild', 'Incremental inserts']] }
    ],
    tricks: [
      { q: 'Cosine vs dot product: when are they the same?', a: 'When vectors are normalized to length 1. Then dot product equals cosine, and L2 distance gives the same ranking too.' },
      { q: 'You upgraded the embedding model. What breaks?', a: 'Old vectors and new query vectors live in different spaces, so search quality collapses. Re-embed everything into a new index, test recall, then switch.' },
      { q: 'How do you measure an ANN index?', a: 'Run sample queries through exact (flat) search and the ANN index, and compute recall@k, alongside p95 latency and memory.' },
      { q: 'Why can post-filtering return too few results?', a: 'The index returns the top k first; if most of them fail the filter (wrong tenant, no access), few remain. Filter inside the search or partition by tenant.' }
    ]
  },
  'transformers': {
    compare: [
      { title: 'Encoder vs decoder vs encoder-decoder', cols: ['', 'Encoder-only', 'Decoder-only', 'Encoder-decoder'],
        rows: [['Attention', 'Both directions', 'Causal (earlier tokens only)', 'Encoder both ways; decoder causal'], ['Trained to', 'Fill in masked tokens', 'Predict the next token', 'Map an input sequence to an output'], ['Used for', 'Embeddings, classification', 'Chat, generation, tools', 'Translation, summarization'], ['Example', 'BERT', 'GPT-style LLMs', 'T5']] }
    ],
    tricks: [
      { q: 'Why divide by √d in attention?', a: 'Dot products grow with the dimension; large scores saturate the softmax into near one-hot weights with tiny gradients. Scaling keeps them in a trainable range.' },
      { q: 'Why does attention need position information?', a: 'Attention treats its inputs as a set; without positions, "dog bites man" and "man bites dog" look the same. Positional encodings (often RoPE) add order.' },
      { q: 'Context doubles. What happens to attention cost?', a: 'Roughly four times the pairwise work, since it is quadratic in length. FlashAttention reduces memory traffic but not the O(n²) compute.' },
      { q: 'Why do LLMs struggle to count letters in a word?', a: 'They see tokens, not letters; a word may be one or a few tokens, so its spelling is not directly visible.' }
    ]
  },
  'llm-training': {
    compare: [
      { title: 'RLHF vs DPO', cols: ['', 'RLHF', 'DPO'],
        rows: [['Data', 'Human rankings of answers', 'Preferred vs rejected pairs'], ['Steps', 'Train a reward model, then optimize with RL (PPO)', 'A single loss directly on the pairs'], ['Moving parts', 'Policy, reward model, reference model', 'Policy and a reference model'], ['Trade-off', 'Flexible, but complex and unstable', 'Simpler and stable; less flexible']] },
      { title: 'Full fine-tuning vs LoRA vs QLoRA', cols: ['', 'Full', 'LoRA', 'QLoRA'],
        rows: [['Trainable', 'All weights', 'Small adapter matrices', 'Same adapters'], ['Base model', 'Updated', 'Frozen', 'Frozen, in 4-bit'], ['Memory', 'Highest', 'Much lower', 'Lowest'], ['Output', 'A new full model', 'A small adapter file', 'A small adapter file']] }
    ],
    tricks: [
      { q: 'Base model vs instruct model?', a: 'A base model only continues text. An instruct model went through supervised fine-tuning and preference tuning, so it follows instructions and answers as an assistant.' },
      { q: 'Should you fine-tune to teach the model your product catalogue?', a: 'Usually not: facts change and fine-tuning is unreliable for adding knowledge. Use RAG for facts; fine-tune for format, tone or a narrow task.' },
      { q: 'What does Chinchilla say, and why do labs ignore it?', a: 'About 20 tokens per parameter is compute-optimal for training. Labs often train smaller models on far more tokens because a smaller model is cheaper to serve.' },
      { q: 'Why is fine-tuning "mostly data engineering"?', a: 'Quality depends on the dataset: curation, dedup, PII removal, the chat template, balanced examples, and leak-free held-out splits.' }
    ]
  },
  'llm-inference': {
    compare: [
      { title: 'Prefill vs decode', cols: ['', 'Prefill', 'Decode'],
        rows: [['Work', 'All prompt tokens in parallel', 'One token per step'], ['Bound by', 'Compute', 'Memory bandwidth'], ['Latency metric', 'Time to first token', 'Time per output token'], ['Helped by', 'Shorter prompts, prompt caching', 'KV cache, quantization, batching']] },
      { title: 'Prompt vs RAG vs fine-tune', cols: ['Problem', 'Reach for', 'Why'],
        rows: [['Model lacks your facts', 'RAG', 'Fresh, citable, permission-aware'], ['Wrong format or behaviour', 'Prompt, then fine-tune', 'Behaviour is learnable; start cheap'], ['Too costly at scale', 'Smaller or distilled model', 'Same task, lower cost per token']] }
    ],
    tricks: [
      { q: 'What does the context window include?', a: 'Everything: system prompt, history, retrieved documents, the question, and the generated answer.' },
      { q: 'Temperature 0: is the output guaranteed identical every run?', a: 'No. It is greedy decoding, but numerical and serving differences can still change outputs, and model versions change. Pin versions and log outputs.' },
      { q: 'Why is decode memory-bound?', a: 'Each new token needs the full weights and the KV cache read from GPU memory, but does little arithmetic per byte, so bandwidth limits speed.' },
      { q: 'How do you make an LLM enrichment job cheap and safe?', a: 'Temperature 0, a JSON schema, a cached shared prefix, the batch interface, short outputs, a smaller model if it passes evals, and validation of every row.' }
    ]
  },
  'mlops': {
    compare: [
      { title: 'Data drift vs concept drift vs label shift', cols: ['', 'Changes', 'Example', 'Detect with'],
        rows: [['Data (covariate) drift', 'P(X)', 'Orders peak after iftar in Ramadan', 'PSI, KS on inputs'], ['Concept drift', 'P(Y|X)', 'Same distance, slower traffic', 'Model error once labels arrive'], ['Label shift', 'P(Y)', 'More late orders overall', 'Outcome rates']] },
      { title: 'Shadow vs canary vs A/B vs blue-green', cols: ['Rollout', 'What happens', 'Use for'],
        rows: [['Shadow', 'New model scores live traffic; output ignored', 'Safety and latency checks'], ['Canary', 'Small share of real traffic', 'Catching problems early'], ['A/B', 'Controlled split, business metric compared', 'Proving it is better'], ['Blue-green', 'Two environments, switch at once', 'Fast rollback']] }
    ],
    tricks: [
      { q: 'Feature store vs a feature table in the warehouse?', a: 'A table holds values; a feature store adds point-in-time retrieval for training, an online copy for millisecond serving, and one definition shared by both.' },
      { q: 'What is training-serving skew and how do you prevent it?', a: 'A feature computed differently in training and serving. Prevent it with one shared definition (or the same code path), and by logging served features and comparing.' },
      { q: 'How is a point-in-time join like SCD2?', a: 'Both pick the version valid at a given time: for each training row, the latest feature value at or before its timestamp.' },
      { q: 'Labels arrive weeks late. How do you monitor the model meanwhile?', a: 'Watch input and prediction distributions for drift (PSI, KS), data quality on features, and proxy metrics, until true labels arrive.' }
    ]
  },
  'llm-evals': {
    compare: [
      { title: 'Code checks vs LLM judge vs human review', cols: ['', 'Code checks', 'LLM judge', 'Human review'],
        rows: [['Best for', 'Checkable facts: schema, SQL runs, citations', 'Judgement calls with a clear rubric', 'Ground truth, new failure types'], ['Cost', 'Near zero', 'Low per output', 'High'], ['Trust', 'Exact', 'Only after validation (TPR, TNR)', 'The reference'], ['Runs', 'Every change', 'Every change', 'Samples and audits']] }
    ],
    tricks: [
      { q: 'Your judge agrees with humans 95% of the time. Good enough?', a: 'Not necessarily. If 5% of outputs are bad, an always-PASS judge also scores 95%. Report TPR (bad caught) and TNR (good passed) on held-out labels.' },
      { q: 'Where do golden set cases come from?', a: 'From error analysis and production failures, reviewed and versioned; synthetic cases can fill gaps but should be checked by people.' },
      { q: 'Name three LLM-judge biases.', a: 'Position bias in pairwise comparisons, verbosity bias toward longer answers, and self-enhancement toward its own model family.' },
      { q: 'Offline vs online evaluation?', a: 'Offline runs a fixed golden set in CI before deploy and catches known failure types; online uses live signals (thumbs down, escalations, A/B tests) and catches new ones.' }
    ]
  }
});
