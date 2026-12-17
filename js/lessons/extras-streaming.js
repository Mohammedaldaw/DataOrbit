/* Module 05 streaming knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'batch-stream': {
    knob: {
      label: { en: 'How fresh the number must be' },
      from: 3,
      start: 2,
      options: [
        { label: { en: 'By tomorrow' },
          caption: { en: 'A nightly batch job is enough: complete data, cheap to run, and a rerun fixes bugs.' },
          do: [{ flow: 'b2', tone: 'read' }, { flow: 'b3', delay: 700 },
            { metric: 'mode', v: 'batch' }, { metric: 'lat', v: { en: 'hours' }, tone: 'warn' }, { metric: 'cost', v: { en: 'low' }, tone: 'ok' }] },
        { label: { en: 'Within minutes' },
          caption: { en: 'Micro-batch, like Spark Structured Streaming, processes whatever arrived every minute or so.' },
          do: [{ flow: 's1', count: 2, gap: 400 }, { flow: 's2', delay: 900 },
            { metric: 'mode', v: 'micro-batch' }, { metric: 'lat', v: { en: 'minutes' } }, { metric: 'cost', v: { en: 'medium' } }] },
        { label: { en: 'Within seconds' },
          caption: { en: 'Surge pricing needs streaming: an always-on Flink job, with on-call, state and late events.' },
          do: [{ flow: 's1', count: 3, gap: 300 }, { flow: 's2', count: 3, gap: 300, delay: 700 }, { flow: 's3', count: 2, gap: 500, delay: 1400 },
            { metric: 'mode', v: 'streaming' }, { metric: 'lat', v: { en: 'seconds' }, tone: 'ok' }, { metric: 'cost', v: { en: 'higher' }, tone: 'warn' }] }
      ]
    },
    sources: [
      { title: 'Akidau et al.: The Dataflow Model (PVLDB 8, 2015)', url: 'https://research.google/pubs/the-dataflow-model-a-practical-approach-to-balancing-correctness-latency-and-cost-in-massive-scale-unbounded-out-of-order-data-processing/', kind: 'paper' },
      { title: 'Apache Spark 4.3.0 docs: Structured Streaming programming guide', url: 'https://spark.apache.org/docs/latest/streaming/index.html', kind: 'docs' },
      { title: 'Apache Flink 2.3 docs', url: 'https://nightlies.apache.org/flink/flink-docs-stable/', kind: 'docs' }
    ]
  },

  'kafka': {
    knob: {
      label: { en: 'Consumers in the group' },
      from: 4,
      start: 1,
      options: [
        { label: { en: '1' },
          caption: { en: 'One consumer reads all three partitions, so lag climbs to about 4,200 messages.' },
          do: [{ hide: ['c1', 'r0', 'r1'] }, { show: ['c2', 'x0', 'x1', 'r2'] }, { state: 'c1', s: '' },
            { label: 'c1', text: 'consumer A1', sub: 'not running' }, { label: 'c2', text: 'consumer A2', sub: 'reads P0, P1, P2' },
            { flow: 'x0', tone: 'read', count: 2 }, { flow: 'x1', tone: 'read', count: 2, delay: 300 }, { flow: 'r2', tone: 'read', delay: 600 },
            { metric: 'lag', v: { en: '4,200 msgs' }, tone: 'warn' }] },
        { label: { en: '2' },
          caption: { en: 'Two consumers split three partitions, two and one, as in the story.' },
          do: [{ hide: ['x0', 'x1'] }, { show: ['c1', 'c2', 'r0', 'r1', 'r2'] }, { state: 'c1', s: '' },
            { label: 'c1', text: 'consumer A1', sub: 'reads P0, P1' }, { label: 'c2', text: 'consumer A2', sub: 'reads P2' },
            { flow: 'r0', tone: 'read', count: 2 }, { flow: 'r1', tone: 'read', count: 2, delay: 200 }, { flow: 'r2', tone: 'read', count: 2, delay: 400 },
            { metric: 'lag', v: { en: '9 msgs' }, tone: 'ok' }] },
        { label: { en: '3' },
          caption: { en: 'One partition each: three busy consumers, the most a classic group can use here.' },
          do: [{ hide: ['x0', 'x1'] }, { show: ['c1', 'c2', 'r0', 'r1', 'r2'] }, { state: 'c1', s: '' },
            { label: 'c1', text: 'consumers A1, A3', sub: 'A1 reads P0 · A3 reads P1' }, { label: 'c2', text: 'consumer A2', sub: 'reads P2' },
            { flow: 'r0', tone: 'read', count: 2 }, { flow: 'r1', tone: 'read', count: 2 }, { flow: 'r2', tone: 'read', count: 2 },
            { metric: 'lag', v: { en: 'low' }, tone: 'ok' }] },
        { label: { en: '4' },
          caption: { en: 'Classic group: three partitions keep at most three consumers busy, so one idles. Share groups lift this.' },
          do: [{ hide: ['x0', 'x1'] }, { show: ['c1', 'c2', 'r0', 'r1', 'r2'] }, { state: 'c1', s: '' },
            { label: 'c1', text: 'consumers A1, A3', sub: 'A1 reads P0 · A3 reads P1' }, { label: 'c2', text: 'consumers A2, A4', sub: 'A2 reads P2 · A4 idle' },
            { flow: 'r0', tone: 'read', count: 2 }, { flow: 'r1', tone: 'read', count: 2 }, { flow: 'r2', tone: 'read', count: 2 },
            { metric: 'lag', v: { en: 'low' }, tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Apache Kafka 4.4 docs: Design', url: 'https://kafka.apache.org/44/design/design/', kind: 'docs' },
      { title: 'Apache Kafka 4.4 docs: Producer configs', url: 'https://kafka.apache.org/44/configuration/producer-configs/', kind: 'docs' },
      { title: 'KIP-932: Queues for Kafka (share groups)', url: 'https://cwiki.apache.org/confluence/display/KAFKA/KIP-932%3A+Queues+for+Kafka', kind: 'spec' },
      { title: 'Kreps, Narkhede, Rao: Kafka, a distributed messaging system for log processing (NetDB 2011)', url: 'https://www.odbms.org/2011/01/kafka-a-distributed-messaging-system-for-log-processing/', kind: 'paper' }
    ]
  },

  'windows-watermarks': {
    knob: {
      label: { en: 'Watermark delay' },
      from: 4,
      start: 2,
      options: [
        { label: { en: '0 s' },
          caption: { en: 'No waiting: the window closes at 412 and the 20 s late order goes to the side output.' },
          do: [{ show: ['side', 'e4'] }, { flow: 'e4', label: '20 s late', tone: 'err' }, { state: 'side', s: 'warn' },
            { metric: 'wm', v: { en: 'max event time' } },
            { rows: 'tW', set: [{ c: ['10:00–10:01', '412', 'closed, 1 late'], t: 'bad' }, ['10:01–10:02', '388', 'open']], mark: [0] }] },
        { label: { en: '10 s' },
          caption: { en: 'Ten seconds is shorter than the 20 s delay, so the tunnel order still misses its window.' },
          do: [{ show: ['side', 'e4'] }, { flow: 'e4', label: '20 s late', tone: 'err' }, { state: 'side', s: 'warn' },
            { metric: 'wm', v: { en: 'max event time − 10 s' } },
            { rows: 'tW', set: [{ c: ['10:00–10:01', '412', 'closed, 1 late'], t: 'bad' }, ['10:01–10:02', '388', 'open']], mark: [0] }] },
        { label: { en: '30 s' },
          caption: { en: 'Thirty seconds covers the 20 s delay: the order counts and the window is final at 413.' },
          do: [{ flow: 'eT', tone: 'err', dur: 1600 }, { flow: 'e3', tone: 'ok', delay: 1200 }, { state: 'side', s: '' },
            { metric: 'wm', v: { en: 'max event time − 30 s' } },
            { rows: 'tW', set: [{ c: ['10:00–10:01', '413', 'final ✓'], t: 'new' }, ['10:01–10:02', '388', 'open']], mark: [0] }] },
        { label: { en: '2 min' },
          caption: { en: 'The order counts, but every minute waits about two extra minutes before its number is final.' },
          do: [{ flow: 'eT', tone: 'err', dur: 1600 }, { state: 'side', s: '' },
            { metric: 'wm', v: { en: 'max event time − 2 min' }, tone: 'warn' },
            { rows: 'tW', set: [{ c: ['10:00–10:01', '413', 'open until ~10:03'], t: 'hot' }, ['10:01–10:02', '388', 'open']], mark: [0] }] }
      ]
    },
    sources: [
      { title: 'Apache Flink 2.3 docs: Timely stream processing (event time and watermarks)', url: 'https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/', kind: 'docs' },
      { title: 'Akidau et al.: The Dataflow Model (PVLDB 8, 2015)', url: 'https://research.google/pubs/the-dataflow-model-a-practical-approach-to-balancing-correctness-latency-and-cost-in-massive-scale-unbounded-out-of-order-data-processing/', kind: 'paper' },
      { title: 'Akidau, Chernyak, Lax: Streaming Systems (O\'Reilly, 2018)', kind: 'book' }
    ]
  },

  'delivery-semantics': {
    knob: {
      label: { en: 'Order of operations' },
      from: 1,
      start: 0,
      options: [
        { label: { en: 'Commit, then credit' },
          caption: { en: 'At-most-once: a crash after the commit loses the credit, so the customer gets 0 SAR.' },
          do: [{ flow: 'c' }, { flow: 'o', label: 'commit', delay: 700 }, { state: 'cons', s: 'err' }, { state: 'db', s: '' },
            { metric: 'sem', v: 'at-most-once' }, { metric: 'wallet', v: '0 SAR ✗', tone: 'err' },
            { rows: 'tL', set: [['1. commit offset', 'done'], { c: ['2. crash before credit', 'cashback lost'], t: 'bad' }] }] },
        { label: { en: 'Credit, then commit' },
          caption: { en: 'At-least-once: a crash before the commit replays P-77, so the customer gets 20 SAR.' },
          do: [{ state: 'cons', s: '' }, { state: 'db', s: '' }, { flow: 'c' }, { flow: 'w', label: '+10', delay: 700 }, { flow: 'c', label: 'again', delay: 1600 }, { flow: 'w', label: '+10', delay: 2300 },
            { metric: 'sem', v: 'at-least-once' }, { metric: 'wallet', v: '20 SAR ✗', tone: 'err' },
            { rows: 'tL', set: [['1. credit +10', 'done'], { c: ['2. crash before commit', 'offset not saved'], t: 'bad' }, { c: ['3. restart, read P-77 again', 'credit +10 again'], t: 'bad' }] }] },
        { label: { en: 'Credit with ID check, then commit' },
          caption: { en: 'The replayed P-77 hits the unique event ID and is skipped, so the wallet stays at 10 SAR.' },
          do: [{ state: 'cons', s: '' }, { flow: 'c', label: 'P-77 again' }, { flow: 'w', label: 'already processed', tone: 'ok', delay: 800 }, { state: 'db', s: 'ok' },
            { metric: 'sem', v: { en: 'effectively once' } }, { metric: 'wallet', v: '10 SAR ✓', tone: 'ok' },
            { rows: 'tL', set: [['BEGIN'], ['INSERT processed_events (P-77) -- unique'], ['UPDATE wallet SET balance = balance + 10'], { c: ['COMMIT · duplicate → skip', '10 SAR ✓'], t: 'new' }] }] }
      ]
    },
    sources: [
      { title: 'Apache Kafka 4.4 docs: Design (message delivery semantics)', url: 'https://kafka.apache.org/44/design/design/', kind: 'docs' },
      { title: 'Apache Kafka 4.4 docs: Producer configs (enable.idempotence, acks)', url: 'https://kafka.apache.org/44/configuration/producer-configs/', kind: 'docs' },
      { title: 'Apache Spark 4.3.0 docs: Structured Streaming programming guide', url: 'https://spark.apache.org/docs/latest/streaming/index.html', kind: 'docs' }
    ]
  }
});
