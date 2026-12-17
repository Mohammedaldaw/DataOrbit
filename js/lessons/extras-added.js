/* Knobs and sources for the lessons added in the 2026-12 upgrade (docs/build-spec.md section 3). */
DE_EXTRAS({
  'sql-patterns': {
    knob: {
      label: { en: 'Ranking function' },
      from: 1,
      to: 1,
      start: 1,
      options: [
        { label: { en: 'ROW_NUMBER' }, caption: { en: 'Breaks the tie arbitrarily: one of the two 8.4k places is dropped.' },
          do: [{ rows: 'tTop', set: [['Riyadh', 'Shawarma House', '9.1k', '1'], ['Riyadh', 'Burger Lab', '8.4k', '2'], { c: ['Riyadh', 'Kabsa Corner', '8.4k', '3'], t: 'hot' }, { c: ['Riyadh', 'Mandi Place', '7.0k', '4'], t: 'del' }, ['Jeddah', 'Falafel Co', '6.2k', '1']], mark: [2] },
            { metric: 'tool', v: 'ROW_NUMBER() ≤ 3' }, { metric: 'rows', v: { en: '3, tie broken arbitrarily' } }] },
        { label: { en: 'RANK' }, caption: { en: 'Ties share rank 2, the next rank is 4: three Riyadh places qualify.' },
          do: [{ rows: 'tTop', set: [['Riyadh', 'Shawarma House', '9.1k', '1'], { c: ['Riyadh', 'Burger Lab', '8.4k', '2'], t: 'hot' }, { c: ['Riyadh', 'Kabsa Corner', '8.4k', '2'], t: 'hot' }, { c: ['Riyadh', 'Mandi Place', '7.0k', '4'], t: 'del' }, ['Jeddah', 'Falafel Co', '6.2k', '1']], mark: [1, 2] },
            { metric: 'tool', v: 'RANK() ≤ 3' }, { metric: 'rows', v: { en: '3 for Riyadh (a tie)' } }] },
        { label: { en: 'DENSE_RANK' }, caption: { en: 'No gap after the tie: Mandi Place becomes rank 3, so four Riyadh places qualify.' },
          do: [{ rows: 'tTop', set: [['Riyadh', 'Shawarma House', '9.1k', '1'], { c: ['Riyadh', 'Burger Lab', '8.4k', '2'], t: 'hot' }, { c: ['Riyadh', 'Kabsa Corner', '8.4k', '2'], t: 'hot' }, { c: ['Riyadh', 'Mandi Place', '7.0k', '3'], t: 'new' }, ['Jeddah', 'Falafel Co', '6.2k', '1']], mark: [3] },
            { metric: 'tool', v: 'DENSE_RANK() ≤ 3' }, { metric: 'rows', v: { en: '4 for Riyadh' } }] }
      ]
    },
    sources: [
      { title: 'DataLemur: SQL interview practice (Nick Singh)', url: 'https://datalemur.com/', kind: 'docs' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026), Modern SQL', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Markus Winand: Use The Index, Luke (web edition of SQL Performance Explained)', url: 'https://use-the-index-luke.com/', kind: 'book' }
    ]
  },
  'join-algorithms': {
    knob: {
      label: { en: 'The inputs' },
      from: 4,
      to: 4,
      start: 1,
      options: [
        { label: { en: '3 orders, indexed' }, caption: { en: 'A tiny outer side and an index on the inner: three lookups beat building any hash table.' },
          do: [{ label: 'join', text: 'Nested Loop', sub: '3 index lookups' },
            { rows: 'tWhen', set: [{ c: ['Nested loop', 'small outer side, index on the inner', 'any, even BETWEEN'], t: 'hot' }, ['Hash join', 'big unsorted inputs, one fits in memory', 'equality only'], ['Merge join', 'both inputs already sorted', 'equality (Postgres)']], mark: [0] },
            { metric: 'algo', v: { en: 'nested loop' } }, { metric: 'cost', v: { en: '3 lookups' } }] },
        { label: { en: '10M orders, unsorted' }, caption: { en: 'Two thousand restaurants fit in memory; ten million orders stream past the hash table once.' },
          do: [{ label: 'join', text: 'Hash Join', sub: 'big unsorted inputs' },
            { rows: 'tWhen', set: [['Nested loop', 'small outer side, index on the inner', 'any, even BETWEEN'], { c: ['Hash join', 'big unsorted inputs, one fits in memory', 'equality only'], t: 'hot' }, ['Merge join', 'both inputs already sorted', 'equality (Postgres)']], mark: [1] },
            { metric: 'algo', v: { en: 'hash join' } }, { metric: 'cost', v: { en: 'one pass each side' } }] },
        { label: { en: 'Both sorted by key' }, caption: { en: 'Both sides arrive in restaurant id order from an index: walk them together, no hash table, no sort.' },
          do: [{ label: 'join', text: 'Merge Join', sub: 'inputs already sorted' },
            { rows: 'tWhen', set: [['Nested loop', 'small outer side, index on the inner', 'any, even BETWEEN'], ['Hash join', 'big unsorted inputs, one fits in memory', 'equality only'], { c: ['Merge join', 'both inputs already sorted', 'equality (Postgres)'], t: 'hot' }], mark: [2] },
            { metric: 'algo', v: { en: 'merge join' } }, { metric: 'cost', v: { en: 'one pass, no sort' } }] },
        { label: { en: 'BETWEEN condition' }, caption: { en: 'A range condition rules out hash and merge joins: only nested loop can run it.' },
          do: [{ label: 'join', text: 'Nested Loop', sub: 'the only choice for a range join' },
            { rows: 'tWhen', set: [{ c: ['Nested loop', 'small outer side, index on the inner', 'any, even BETWEEN'], t: 'hot' }, { c: ['Hash join', 'big unsorted inputs, one fits in memory', 'equality only'], t: 'del' }, { c: ['Merge join', 'both inputs already sorted', 'equality (Postgres)'], t: 'del' }], mark: [0] },
            { metric: 'algo', v: { en: 'nested loop (forced)' } }, { metric: 'cost', v: { en: 'index makes it bearable' } }] }
      ]
    },
    sources: [
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026), join algorithms and query planning', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Markus Winand: Use The Index, Luke, "The Join Operation" and execution plans', url: 'https://use-the-index-luke.com/', kind: 'book' },
      { title: 'Apache Spark docs (4.3): SQL performance tuning, join strategies and AQE', url: 'https://spark.apache.org/docs/latest/', kind: 'docs' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd edition (2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' }
    ]
  },
  'isolation-mvcc': {
    knob: {
      label: { en: 'Isolation level' },
      from: 5,
      to: 5,
      start: 1,
      options: [
        { label: { en: 'Read Committed' }, caption: { en: 'Both counts ran before either commit, and nothing checks what was read: both commit, zero couriers.' },
          do: [{ label: 'db', text: 'PostgreSQL', sub: 'Read Committed' }, { state: 'db', s: 'err' },
            { rows: 'tSkew', set: [['t1', 'on shift → 2', 'on shift → 2'], ['t2', 'courier 17 off', 'courier 42 off'], ['t3', 'COMMIT', 'COMMIT'], { c: ['result', '0 on shift', 'both checks passed'], t: 'bad' }], mark: [3] },
            { metric: 'level', v: 'Read Committed' }, { metric: 'outcome', v: { en: 'rule broken' }, tone: 'err' }] },
        { label: { en: 'Repeatable Read' }, caption: { en: 'Snapshot isolation only catches two writes to the same row. These wrote different rows: both commit.' },
          do: [{ label: 'db', text: 'PostgreSQL', sub: 'Repeatable Read (snapshot isolation)' }, { state: 'db', s: 'err' },
            { rows: 'tSkew', set: [['t1', 'on shift → 2', 'on shift → 2'], ['t2', 'courier 17 off', 'courier 42 off'], ['t3', 'COMMIT', 'COMMIT'], { c: ['result', '0 on shift', 'both checks passed'], t: 'bad' }], mark: [3] },
            { metric: 'level', v: 'Repeatable Read' }, { metric: 'outcome', v: { en: 'rule broken' }, tone: 'err' }] },
        { label: { en: 'Serializable' }, caption: { en: 'SSI sees each read the other\'s write: dispatcher B gets error 40001, retries, sees 1 courier and refuses.' },
          do: [{ label: 'db', text: 'PostgreSQL', sub: 'Serializable (SSI)' }, { state: 'db', s: 'ok' },
            { rows: 'tSkew', set: [['t1', 'on shift → 2', 'on shift → 2'], ['t2', 'courier 17 off', 'courier 42 off'], { c: ['t3', 'COMMIT', 'ERROR 40001'], t: 'bad' }, { c: ['result', '1 on shift', 'B retried and refused'], t: 'new' }], mark: [2, 3] },
            { metric: 'level', v: 'Serializable' }, { metric: 'outcome', v: { en: 'rule kept' }, tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'PostgreSQL docs: Transaction Isolation', url: 'https://www.postgresql.org/docs/current/transaction-iso.html', kind: 'docs' },
      { title: 'PostgreSQL docs: Explicit Locking (SELECT … FOR UPDATE)', url: 'https://www.postgresql.org/docs/current/explicit-locking.html', kind: 'docs' },
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd edition (2026), transactions chapter', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026), concurrency control and MVCC', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Jepsen analyses: what databases actually guarantee', url: 'https://jepsen.io/analyses', kind: 'docs' }
    ]
  },
  'nosql-models': {
    knob: {
      label: { en: 'Partition key' },
      from: 5,
      to: 5,
      start: 1,
      options: [
        { label: { en: '(courier_id)' }, caption: { en: 'One ping every 10 seconds is 8,640 rows a day, forever, in one partition: it never stops growing.' },
          do: [{ label: 'wide', text: 'Wide-column', sub: 'key: (courier_id)' }, { state: 'wide', s: 'err' },
            { rows: 'tHot', set: [{ c: ['(courier_id)', 'grows forever', 'unbounded'], t: 'bad' }, ['(courier_id, day)', '8,640 a day, then a new one', 'bounded'], ['(city)', 'every courier in Riyadh', 'hot spot']], mark: [0] },
            { metric: 'key', v: '(courier_id)' }, { metric: 'trade', v: { en: 'unbounded partitions' }, tone: 'err' }] },
        { label: { en: '(courier_id, day)' }, caption: { en: 'A day bucket caps each partition at 8,640 rows; queries must name the day.' },
          do: [{ label: 'wide', text: 'Wide-column', sub: 'key: (courier_id, day)' }, { state: 'wide', s: 'ok' },
            { rows: 'tHot', set: [['(courier_id)', 'grows forever', 'unbounded'], { c: ['(courier_id, day)', '8,640 a day, then a new one', 'bounded'], t: 'new' }, ['(city)', 'every courier in Riyadh', 'hot spot']], mark: [1] },
            { metric: 'key', v: '(courier_id, day)' }, { metric: 'trade', v: { en: 'a day bucket in every query' } }] },
        { label: { en: '(city)' }, caption: { en: 'Every Riyadh ping lands on the same replicas: one hot spot while other nodes sit idle.' },
          do: [{ label: 'wide', text: 'Wide-column', sub: 'key: (city)' }, { state: 'wide', s: 'err' },
            { rows: 'tHot', set: [['(courier_id)', 'grows forever', 'unbounded'], ['(courier_id, day)', '8,640 a day, then a new one', 'bounded'], { c: ['(city)', 'every courier in Riyadh', 'hot spot'], t: 'bad' }], mark: [2] },
            { metric: 'key', v: '(city)' }, { metric: 'trade', v: { en: 'one hot node' }, tone: 'err' }] }
      ]
    },
    sources: [
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd edition (2026), data models and storage engines', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'Chang et al.: Bigtable, a distributed storage system for structured data (OSDI 2006)', url: 'https://research.google/pubs/bigtable-a-distributed-storage-system-for-structured-data/', kind: 'paper' },
      { title: 'CMU 15-445/645: Intro to Database Systems (Fall 2026), storage and indexes', url: 'https://15445.courses.cs.cmu.edu/', kind: 'docs' },
      { title: 'Jepsen analyses: independent tests of NoSQL guarantees', url: 'https://jepsen.io/analyses', kind: 'docs' }
    ]
  },
  'system-design': {
    knob: {
      label: { en: 'Freshness target' },
      from: 5,
      to: 5,
      start: 1,
      options: [
        { label: { en: 'Next morning' }, caption: { en: 'A nightly batch is enough: cheapest to build and run, nothing streaming to page anyone at night.' },
          do: [{ label: 'lake', text: 'Lakehouse', sub: 'nightly batch' },
            { rows: 'tFresh', set: [{ c: ['nightly batch', 'hours', 'lowest; meets this target'], t: 'new' }, ['micro-batch every minute', '1 to 2 min', 'moderate; a scheduled job'], { c: ['streaming (Flink)', 'seconds', 'highest: state, watermarks, on-call'], t: 'del' }], mark: [0] },
            { metric: 'scale', v: { en: 'next-day target' } }, { metric: 'choice', v: { en: 'nightly batch' } }] },
        { label: { en: '5 minutes' }, caption: { en: 'A micro-batch every minute meets it; streaming would cost far more for no visible gain.' },
          do: [{ label: 'lake', text: 'Lakehouse', sub: 'micro-batch every minute' },
            { rows: 'tFresh', set: [{ c: ['nightly batch', 'hours', 'lowest; misses the target'], t: 'del' }, { c: ['micro-batch every minute', '1 to 2 min', 'moderate; a scheduled job'], t: 'new' }, ['streaming (Flink)', 'seconds', 'highest: state, watermarks, on-call']], mark: [1] },
            { metric: 'scale', v: { en: '≤ 5 min target' } }, { metric: 'choice', v: { en: 'micro-batch' } }] },
        { label: { en: 'A few seconds' }, caption: { en: 'Only a streaming job with state can do it: plan for watermarks, checkpoints and on-call.' },
          do: [{ label: 'lake', text: 'Lakehouse', sub: 'history only; Flink serves live' },
            { rows: 'tFresh', set: [{ c: ['nightly batch', 'hours', 'lowest; misses the target'], t: 'del' }, { c: ['micro-batch every minute', '1 to 2 min', 'moderate; misses the target'], t: 'del' }, { c: ['streaming (Flink)', 'seconds', 'highest: state, watermarks, on-call'], t: 'new' }], mark: [2] },
            { metric: 'scale', v: { en: 'seconds target' } }, { metric: 'choice', v: { en: 'streaming' } }] }
      ]
    },
    sources: [
      { title: 'Kleppmann and Riccomini: Designing Data-Intensive Applications, 2nd edition (2026)', url: 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', kind: 'book' },
      { title: 'Reis and Housley: Fundamentals of Data Engineering (O\'Reilly, 2022)', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'Apache Kafka 4.4 docs: Design', url: 'https://kafka.apache.org/44/design/design/', kind: 'docs' },
      { title: 'Apache Iceberg: table spec', url: 'https://iceberg.apache.org/spec/', kind: 'spec' },
      { title: 'DataTalksClub Data Engineering Zoomcamp (hands-on end-to-end projects)', url: 'https://github.com/DataTalksClub/data-engineering-zoomcamp', kind: 'docs' }
    ]
  },
  'ml-basics': {
    knob: {
      label: { en: 'Threshold' }, from: 7, to: 7, start: 1,
      options: [
        { label: { en: '0.3' }, caption: { en: 'Flag more orders: 92 of 100 fraud caught, but 400 false alarms. Precision 19%, recall 92%.' },
          do: [{ label: 'pred', text: 'prediction', sub: 'flag if P(fraud) ≥ 0.3' },
            { rows: 'tPR', set: [{ c: ['precision', 'caught ÷ flagged', '92 ÷ 492 = 19%'], t: 'bad' }, { c: ['recall', 'caught ÷ all fraud', '92 ÷ 100 = 92%'], t: 'new' }, ['F1', 'harmonic mean of the two', '31%']], mark: [0, 1] },
            { metric: 'result', v: { en: 'P 19%, R 92%' } }] },
        { label: { en: '0.5' }, caption: { en: '80 caught, 120 false alarms: precision 40%, recall 80%.' },
          do: [{ label: 'pred', text: 'prediction', sub: 'flag if P(fraud) ≥ 0.5' },
            { rows: 'tPR', set: [{ c: ['precision', 'caught ÷ flagged', '80 ÷ 200 = 40%'], t: 'hot' }, { c: ['recall', 'caught ÷ all fraud', '80 ÷ 100 = 80%'], t: 'hot' }, ['F1', 'harmonic mean of the two', '53%']], mark: [0, 1] },
            { metric: 'result', v: { en: 'P 40%, R 80%' } }] },
        { label: { en: '0.8' }, caption: { en: 'Flag only the surest: 50 caught, 25 false alarms. Precision 67%, recall 50%.' },
          do: [{ label: 'pred', text: 'prediction', sub: 'flag if P(fraud) ≥ 0.8' },
            { rows: 'tPR', set: [{ c: ['precision', 'caught ÷ flagged', '50 ÷ 75 = 67%'], t: 'new' }, { c: ['recall', 'caught ÷ all fraud', '50 ÷ 100 = 50%'], t: 'bad' }, ['F1', 'harmonic mean of the two', '57%']], mark: [0, 1] },
            { metric: 'result', v: { en: 'P 67%, R 50%' } }] }
      ]
    },
    sources: [
      { title: 'Google Machine Learning Crash Course: classification, precision and recall', url: 'https://developers.google.com/machine-learning/crash-course', kind: 'docs' },
      { title: 'scikit-learn User Guide (1.9): model selection and evaluation', url: 'https://scikit-learn.org/stable/user_guide.html', kind: 'docs' },
      { title: 'James, Witten, Hastie, Tibshirani: An Introduction to Statistical Learning', url: 'https://www.statlearning.com/', kind: 'book' },
      { title: 'Stanford CS229: Machine Learning', url: 'https://cs229.stanford.edu/', kind: 'docs' },
      { title: 'Chip Huyen: Machine Learning Interviews Book', url: 'https://huyenchip.com/ml-interviews-book/', kind: 'book' }
    ]
  },
  'vector-search': {
    knob: {
      label: { en: 'Index' }, from: 6, to: 6, start: 2,
      options: [
        { label: { en: 'Flat' }, caption: { en: 'Exact: every vector compared. Perfect recall, but slow and memory heavy at 10M vectors.' },
          do: [{ label: 'idx', text: 'vector index', sub: 'flat (exact)' },
            { rows: 'tPick', set: [{ c: ['flat (exact)', 'slow at scale', 'full', 'perfect recall'], t: 'hot' }, ['IVF', 'fast', 'full', 'needs training; rebuild on drift'], ['HNSW', 'fastest', 'above full', 'memory, slower builds'], ['+ PQ compression', 'fast', 'a fraction', 'some recall lost']], mark: [0] },
            { metric: 'method', v: { en: 'flat' } }] },
        { label: { en: 'IVF' }, caption: { en: 'Clusters first, scans a few: cheap to build, but clusters go stale as the data changes.' },
          do: [{ label: 'idx', text: 'vector index', sub: 'IVF' },
            { rows: 'tPick', set: [['flat (exact)', 'slow at scale', 'full', 'perfect recall'], { c: ['IVF', 'fast', 'full', 'needs training; rebuild on drift'], t: 'hot' }, ['HNSW', 'fastest', 'above full', 'memory, slower builds'], ['+ PQ compression', 'fast', 'a fraction', 'some recall lost']], mark: [1] },
            { metric: 'method', v: 'IVF' }] },
        { label: { en: 'HNSW' }, caption: { en: 'A layered graph: fastest queries and high recall, paid for in memory and build time.' },
          do: [{ label: 'idx', text: 'vector index', sub: 'HNSW' },
            { rows: 'tPick', set: [['flat (exact)', 'slow at scale', 'full', 'perfect recall'], ['IVF', 'fast', 'full', 'needs training; rebuild on drift'], { c: ['HNSW', 'fastest', 'above full', 'memory, slower builds'], t: 'hot' }, ['+ PQ compression', 'fast', 'a fraction', 'some recall lost']], mark: [2] },
            { metric: 'method', v: 'HNSW' }] },
        { label: { en: 'IVF + PQ' }, caption: { en: 'Compressed codes shrink memory many times over; some recall is lost, so measure it.' },
          do: [{ label: 'idx', text: 'vector index', sub: 'IVF + product quantization' },
            { rows: 'tPick', set: [['flat (exact)', 'slow at scale', 'full', 'perfect recall'], ['IVF', 'fast', 'full', 'needs training; rebuild on drift'], ['HNSW', 'fastest', 'above full', 'memory, slower builds'], { c: ['+ PQ compression', 'fast', 'a fraction', 'some recall lost'], t: 'hot' }], mark: [3] },
            { metric: 'method', v: 'IVF + PQ' }] }
      ]
    },
    sources: [
      { title: 'Jurafsky and Martin: Speech and Language Processing, 3rd ed. draft (vector semantics and embeddings)', url: 'https://web.stanford.edu/~jurafsky/slp3/', kind: 'book' },
      { title: 'Stanford CS336: Language Modeling from Scratch (Spring 2026)', url: 'https://cs336.stanford.edu/', kind: 'docs' },
      { title: 'Chip Huyen: AI Engineering (2025), RAG and retrieval chapters', url: 'https://huyenchip.com/books/', kind: 'book' }
    ]
  },
  'transformers': {
    knob: {
      label: { en: 'Context length' }, from: 6, to: 6, start: 1,
      options: [
        { label: { en: '1,000 tokens' }, caption: { en: '1,000 × 1,000 = 1 million pairs per head per layer.' },
          do: [{ label: 'att', text: 'attention layers', sub: '1,000 tokens → 1M pairs' }, { state: 'att', s: '' },
            { rows: 'tCost', set: [{ c: ['1,000 tokens', '1 million', '1×'], t: 'hot' }, ['4,000 tokens', '16 million', '16×'], ['16,000 tokens', '256 million', '256×']], mark: [0] },
            { metric: 'size', v: '1M pairs' }] },
        { label: { en: '4,000 tokens' }, caption: { en: 'Four times the tokens, sixteen times the pairs.' },
          do: [{ label: 'att', text: 'attention layers', sub: '4,000 tokens → 16M pairs' }, { state: 'att', s: 'warn' },
            { rows: 'tCost', set: [['1,000 tokens', '1 million', '1×'], { c: ['4,000 tokens', '16 million', '16×'], t: 'hot' }, ['16,000 tokens', '256 million', '256×']], mark: [1] },
            { metric: 'size', v: '16M pairs', tone: 'warn' }] },
        { label: { en: '16,000 tokens' }, caption: { en: 'Sixteen times the tokens, 256 times the pairs: why stuffing the context is expensive.' },
          do: [{ label: 'att', text: 'attention layers', sub: '16,000 tokens → 256M pairs' }, { state: 'att', s: 'err' },
            { rows: 'tCost', set: [['1,000 tokens', '1 million', '1×'], ['4,000 tokens', '16 million', '16×'], { c: ['16,000 tokens', '256 million', '256×'], t: 'bad' }], mark: [2] },
            { metric: 'size', v: '256M pairs', tone: 'err' }] }
      ]
    },
    sources: [
      { title: 'Vaswani et al.: Attention Is All You Need (NeurIPS 2017)', url: 'https://arxiv.org/abs/1706.03762', kind: 'paper' },
      { title: 'Karpathy: Neural Networks, Zero to Hero (builds GPT and a tokenizer from scratch)', url: 'https://karpathy.ai/zero-to-hero.html', kind: 'docs' },
      { title: 'Stanford CS336: Language Modeling from Scratch (Spring 2026)', url: 'https://cs336.stanford.edu/', kind: 'docs' },
      { title: 'Jurafsky and Martin: Speech and Language Processing, 3rd ed. draft (transformers chapter)', url: 'https://web.stanford.edu/~jurafsky/slp3/', kind: 'book' }
    ]
  },
  'llm-training': {
    knob: {
      label: { en: 'Method' }, from: 6, to: 6, start: 1,
      options: [
        { label: { en: 'Full fine-tuning' }, caption: { en: 'Every weight gets gradients and optimizer state: several times the model\'s own memory.' },
          do: [{ label: 'chat', text: 'assistant model', sub: 'all weights updated' },
            { rows: 'tFT', set: [{ c: ['full fine-tuning', 'all 7B', 'weights + gradients + optimizer state'], t: 'hot' }, ['LoRA', 'small adapters, often under 1%', 'base frozen: much lower'], ['QLoRA', 'the same adapters', 'base in 4-bit: ≈ 3.5 GB of weights']], mark: [0] },
            { metric: 'out', v: { en: 'a full new model' } }] },
        { label: { en: 'LoRA' }, caption: { en: 'The base is frozen; only small low-rank adapters train, so memory drops sharply.' },
          do: [{ label: 'chat', text: 'assistant model', sub: 'LoRA adapters on a frozen base' },
            { rows: 'tFT', set: [['full fine-tuning', 'all 7B', 'weights + gradients + optimizer state'], { c: ['LoRA', 'small adapters, often under 1%', 'base frozen: much lower'], t: 'hot' }, ['QLoRA', 'the same adapters', 'base in 4-bit: ≈ 3.5 GB of weights']], mark: [1] },
            { metric: 'out', v: { en: 'LoRA adapter' } }] },
        { label: { en: 'QLoRA' }, caption: { en: 'LoRA on a 4-bit base: about 3.5 GB of frozen weights, so one GPU is enough.' },
          do: [{ label: 'chat', text: 'assistant model', sub: 'LoRA on a 4-bit base' },
            { rows: 'tFT', set: [['full fine-tuning', 'all 7B', 'weights + gradients + optimizer state'], ['LoRA', 'small adapters, often under 1%', 'base frozen: much lower'], { c: ['QLoRA', 'the same adapters', 'base in 4-bit: ≈ 3.5 GB of weights'], t: 'hot' }], mark: [2] },
            { metric: 'out', v: { en: 'adapter, 4-bit base' } }] }
      ]
    },
    sources: [
      { title: 'Stanford CS336: Language Modeling from Scratch (Spring 2026)', url: 'https://cs336.stanford.edu/', kind: 'docs' },
      { title: 'Karpathy: Neural Networks, Zero to Hero', url: 'https://karpathy.ai/zero-to-hero.html', kind: 'docs' },
      { title: 'Chip Huyen: AI Engineering (2025), finetuning and dataset engineering chapters', url: 'https://huyenchip.com/books/', kind: 'book' },
      { title: 'Bishop and Bishop: Deep Learning, Foundations and Concepts (2024)', url: 'https://www.bishopbook.com/', kind: 'book' }
    ]
  },
  'llm-inference': {
    knob: {
      label: { en: 'Temperature' }, from: 4, to: 4, start: 2,
      options: [
        { label: { en: '0' }, caption: { en: 'Greedy: always the top token. What extraction and classification jobs want.' },
          do: [{ label: 'out', text: 'answer', sub: 'temperature 0 (greedy)' },
            { rows: 'tTemp', set: [{ c: ['delivered', '1.00'], t: 'hot' }, { c: ['late', '0.00'], t: 'old' }, { c: ['cancelled', '0.00'], t: 'old' }], mark: [0] },
            { metric: 'lever', v: { en: 'temperature 0' } }] },
        { label: { en: '0.5' }, caption: { en: 'Sharper: the top token rises to 0.90.' },
          do: [{ label: 'out', text: 'answer', sub: 'temperature 0.5' },
            { rows: 'tTemp', set: [{ c: ['delivered', '0.90'], t: 'hot' }, ['late', '0.09'], ['cancelled', '0.01']], mark: [0] },
            { metric: 'lever', v: { en: 'temperature 0.5' } }] },
        { label: { en: '1.0' }, caption: { en: 'The model\'s own probabilities, unchanged.' },
          do: [{ label: 'out', text: 'answer', sub: 'temperature 1.0' },
            { rows: 'tTemp', set: [{ c: ['delivered', '0.70'], t: 'hot' }, ['late', '0.22'], ['cancelled', '0.08']], mark: [0] },
            { metric: 'lever', v: { en: 'temperature 1.0' } }] },
        { label: { en: '1.5' }, caption: { en: 'Flatter: unlikely tokens get picked more often. More variety, more mistakes.' },
          do: [{ label: 'out', text: 'answer', sub: 'temperature 1.5' },
            { rows: 'tTemp', set: [['delivered', '0.59'], { c: ['late', '0.27'], t: 'hot' }, { c: ['cancelled', '0.14'], t: 'hot' }], mark: [1, 2] },
            { metric: 'lever', v: { en: 'temperature 1.5' }, tone: 'warn' }] }
      ]
    },
    sources: [
      { title: 'Stanford CS336: Language Modeling from Scratch (Spring 2026), inference lectures', url: 'https://cs336.stanford.edu/', kind: 'docs' },
      { title: 'Chip Huyen: AI Engineering (2025), prompt engineering and inference optimization', url: 'https://huyenchip.com/books/', kind: 'book' },
      { title: 'Anthropic: Building effective agents (Dec 2024)', url: 'https://www.anthropic.com/engineering/building-effective-agents', kind: 'docs' },
      { title: 'OWASP Top 10 for LLM Applications 2025 (improper output handling)', url: 'https://genai.owasp.org/llm-top-10/', kind: 'docs' }
    ]
  },
  'mlops': {
    knob: {
      label: { en: 'Training join' }, from: 2, to: 2, start: 0,
      options: [
        { label: { en: 'As of order time' }, caption: { en: 'Each order gets the courier average that existed when it was placed: honest training data.' },
          do: [{ label: 'train', text: 'training job', sub: 'as-of join on order time' }, { state: 'train', s: 'ok' },
            { rows: 'tPIT', set: [{ c: ['#5001', 'Mon 19:00', '31 min', 'as of Mon'], t: 'new' }, { c: ['#5002', 'Wed 12:00', '28 min', 'as of Wed'], t: 'new' }], mark: [0, 1] },
            { metric: 'fix', v: { en: 'point-in-time join' }, tone: 'ok' }] },
        { label: { en: 'Latest value' }, caption: { en: 'Both orders get today\'s average, computed after they were delivered: the future leaks into training.' },
          do: [{ label: 'train', text: 'training job', sub: 'joined on the latest value' }, { state: 'train', s: 'err' },
            { rows: 'tPIT', set: [{ c: ['#5001', 'Mon 19:00', '26 min', 'today: leak'], t: 'bad' }, { c: ['#5002', 'Wed 12:00', '26 min', 'today: leak'], t: 'bad' }], mark: [0, 1] },
            { metric: 'fix', v: { en: 'leakage!' }, tone: 'err' }] }
      ]
    },
    sources: [
      { title: 'Chip Huyen: Designing Machine Learning Systems (2022)', url: 'https://huyenchip.com/books/', kind: 'book' },
      { title: 'Google: Rules of Machine Learning (Zinkevich)', url: 'https://developers.google.com/machine-learning/guides/rules-of-ml', kind: 'docs' },
      { title: 'Sculley et al.: Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)', url: 'https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems', kind: 'paper' }
    ]
  },
  'llm-evals': {
    knob: {
      label: { en: 'Judge' }, from: 5, to: 5, start: 1,
      options: [
        { label: { en: 'Always PASS' }, caption: { en: '95% agreement, yet it catches none of the 5 bad outputs.' },
          do: [{ state: 'judge', s: 'err' },
            { rows: 'tTPR', set: [{ c: ['always PASS', '95%', '0%', '100%'], t: 'bad' }, ['our judge', '94%', '80%', '95%']], mark: [0] },
            { metric: 'signal', v: { en: 'TPR 0%, TNR 100%' }, tone: 'err' }] },
        { label: { en: 'Our judge' }, caption: { en: 'Catches 4 of 5 bad and passes 90 of 95 good: lower agreement, far more useful.' },
          do: [{ state: 'judge', s: 'ok' },
            { rows: 'tTPR', set: [['always PASS', '95%', '0%', '100%'], { c: ['our judge', '94%', '80%', '95%'], t: 'new' }], mark: [1] },
            { metric: 'signal', v: { en: 'TPR 80%, TNR 95%' } }] },
        { label: { en: 'Strict judge' }, caption: { en: 'Catches all 5 bad but fails 15 good ones: TPR 100%, TNR 84%, agreement 85%. Too noisy to gate deploys.' },
          do: [{ state: 'judge', s: 'warn' },
            { rows: 'tTPR', set: [['always PASS', '95%', '0%', '100%'], { c: ['strict judge', '85%', '100%', '84%'], t: 'hot' }], mark: [1] },
            { metric: 'signal', v: { en: 'TPR 100%, TNR 84%' }, tone: 'warn' }] }
      ]
    },
    sources: [
      { title: 'Chip Huyen: AI Engineering (2025), evaluation chapters', url: 'https://huyenchip.com/books/', kind: 'book' },
      { title: 'NIST AI Risk Management Framework and Generative AI Profile', url: 'https://www.nist.gov/itl/ai-risk-management-framework', kind: 'docs' },
      { title: 'OWASP Top 10 for LLM Applications 2025', url: 'https://genai.owasp.org/llm-top-10/', kind: 'docs' },
      { title: 'Stanford CS336: Language Modeling from Scratch (Spring 2026), evaluation', url: 'https://cs336.stanford.edu/', kind: 'docs' }
    ]
  }
});
