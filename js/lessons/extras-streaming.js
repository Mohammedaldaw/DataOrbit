/* Module 05 streaming knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'batch-stream': {
    knob: {
      label: { en: 'When the work happens' },
      from: 7,
      options: [
        { label: { en: 'Once a night' }, caption: { en: 'Cheap and calm, and the report is ready in the morning.' }, play: [[1, 0], [3, 0]] },
        { label: { en: 'At once' }, caption: { en: 'The price changes in seconds, and the job never sleeps.' }, play: [[3, 0], [5, 0]] },
        { label: { en: 'Every minute' }, caption: { en: 'In between: collect for a minute, then work on it.' }, play: [[5, 0], [6, 0]] }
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
      label: { en: 'Try it' },
      from: 9,
      options: [
        { label: { en: 'Checkout calls everyone' }, caption: { en: 'One slow team makes everybody wait.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'Write it down once' }, caption: { en: 'Everyone reads when they\'re ready.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'The same key' }, caption: { en: 'Placed, paid and delivered stay in order.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'A reader crashes' }, caption: { en: 'Another one opens at the bookmark and continues.' }, play: [[5, 0], [6, 0]] }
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
      label: { en: 'How long you wait' },
      from: 8,
      options: [
        { label: { en: 'No waiting' }, caption: { en: 'The box closes at once, and Sara\'s order is missing.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Two minutes' }, caption: { en: 'The box stays open a little, and her order is counted.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'An hour late' }, caption: { en: 'It goes on the side, and tonight\'s batch job adds it.' }, play: [[7, 0], [8, 0]] }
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
      label: { en: 'Where it crashes' },
      from: 7,
      options: [
        { label: { en: 'Bookmark first' }, caption: { en: 'Omar gets nothing, and nobody notices.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'Money first' }, caption: { en: 'Omar gets four dollars.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Remember the number' }, caption: { en: 'It comes back, it\'s in the list, and it\'s skipped.' }, play: [[4, 0], [6, 0]] }
      ]
    },
    sources: [
      { title: 'Apache Kafka 4.4 docs: Design (message delivery semantics)', url: 'https://kafka.apache.org/44/design/design/', kind: 'docs' },
      { title: 'Apache Kafka 4.4 docs: Producer configs (enable.idempotence, acks)', url: 'https://kafka.apache.org/44/configuration/producer-configs/', kind: 'docs' },
      { title: 'Apache Spark 4.3.0 docs: Structured Streaming programming guide', url: 'https://spark.apache.org/docs/latest/streaming/index.html', kind: 'docs' }
    ]
  }
});
