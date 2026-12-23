/* Knobs and sources for the lessons added in the 2026-12 upgrade (docs/build-spec.md section 3). */
DE_EXTRAS({
  'sql-patterns': {
    knob: {
      label: { en: 'The question' },
      from: 7,
      options: [
        { label: { en: 'Top few' }, caption: { en: 'Rank inside each city, then keep rank one and two.' }, play: [[1, 1], [1, 4]] },
        { label: { en: 'Copies' }, caption: { en: 'Number the rows for each order, newest first, and keep number one.' }, play: [[2, 1], [3, 0]] },
        { label: { en: 'Streaks' }, caption: { en: 'Take the day number away from the date: days in a row give the same answer.' }, play: [[3, 1], [4, 0]] },
        { label: { en: 'Sessions' }, caption: { en: 'A gap over thirty minutes starts a new visit.' }, play: [[4, 1], [5, 0]] },
        { label: { en: 'Coming back' }, caption: { en: '420 of the 1,000 new customers ordered again: 42 percent.' }, play: [[5, 1], [6, 0]] }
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
      label: { en: 'How it joins' },
      from: 6,
      options: [
        { label: { en: 'Nested loop' }, caption: { en: 'Take one order, look up its restaurant, then the next one.' }, play: [[1, 1], [2, 0]] },
        { label: { en: 'Hash join' }, caption: { en: 'Restaurants go into numbered boxes, and each order goes straight to its box.' }, play: [[2, 1], [3, 0]] },
        { label: { en: 'Merge join' }, caption: { en: 'Both lists are sorted, and two fingers walk down them once.' }, play: [[3, 1], [4, 0]] },
        { label: { en: 'Wrong guess' }, caption: { en: 'Planned for fifty orders, got forty eight thousand.' }, play: [[4, 1], [5, 0]] }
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
      label: { en: 'The dial' },
      from: 7,
      options: [
        { label: { en: 'Read uncommitted' }, caption: { en: 'Where a database allows it, a report can see money that never existed.' }, play: [[1, 1], [2, 0]] },
        { label: { en: 'Read committed' }, caption: { en: 'No dirty reads, but the answer can change while you are working.' }, play: [[2, 1], [3, 0]] },
        { label: { en: 'Repeatable read' }, caption: { en: 'You keep seeing the old version, but two good decisions can still break a rule.' }, play: [[4, 1], [5, 0]] },
        { label: { en: 'Serializable' }, caption: { en: 'The database sees the clash and stops one of them. That one tries again.' }, play: [[5, 1], [6, 0]] }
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
      label: { en: 'Which store' },
      from: 7,
      options: [
        { label: { en: 'Key value' }, caption: { en: 'One key, one value, straight back. It cannot search inside the carts.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'Document' }, caption: { en: 'The whole menu is one document, so the page is one read.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'Wide column' }, caption: { en: 'Courier and day pick the machine, and time keeps the rows sorted.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Graph' }, caption: { en: 'The links are stored, so you just follow them.' }, play: [[5, 0], [6, 0]] }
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
      label: { en: 'What they ask' },
      from: 8,
      options: [
        { label: { en: 'Is five minutes streaming?' }, caption: { en: 'A small batch every minute is enough, and cheaper.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'Do the sales match?' }, caption: { en: 'Merge on the order number, and rebuild the last three days.' }, play: [[6, 0], [7, 0]] },
        { label: { en: 'What if it breaks?' }, caption: { en: 'Three copies, a message, and the raw data to run again.' }, play: [[7, 0], [8, 0]] }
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
      label: { en: 'What goes wrong' },
      from: 8,
      options: [
        { label: { en: 'Learned by heart' }, caption: { en: 'Perfect on old orders, useless on tomorrow\'s.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'It knew the answer' }, caption: { en: 'The delivery time doesn\'t exist yet when the order comes in.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'Ninety nine percent' }, caption: { en: 'Always saying no is right 99 times, and catches nothing.' }, play: [[6, 0], [7, 0]] }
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
      label: { en: 'How it searches' },
      from: 8,
      options: [
        { label: { en: 'Compare words' }, caption: { en: 'Not one word matches, so it finds nothing.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'Check them all' }, caption: { en: 'Correct, but ten million comparisons for each search.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'Only the closest group' }, caption: { en: 'Much faster, but it can miss one across the border.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'Walk to the neighbor' }, caption: { en: 'Big jumps, then small steps, and a lot of memory.' }, play: [[6, 0], [7, 0]] }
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
      label: { en: 'What the word sees' },
      from: 8,
      options: [
        { label: { en: 'Only itself' }, caption: { en: '"it" could mean anything.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'Everyone else' }, caption: { en: 'It looks at courier, at ready, and most of all at order.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Only what came before' }, caption: { en: 'A chatbot guesses the next word, so it never looks forward.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'Twice as much text' }, caption: { en: 'Four times as many looks.' }, play: [[6, 0], [7, 0]] }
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
      label: { en: 'Which school' },
      from: 8,
      options: [
        { label: { en: 'Pretraining' }, caption: { en: 'Guess the next word, trillions of times.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'Fine tuning' }, caption: { en: 'Good conversations teach it to answer.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'Preference tuning' }, caption: { en: 'People pick the better of two answers.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'LoRA' }, caption: { en: 'Freeze the big model and train a small piece.' }, play: [[6, 0], [7, 0]] }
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
      label: { en: 'What you change' },
      from: 8,
      options: [
        { label: { en: 'Notes for every token' }, caption: { en: 'Only the new one is work, but the notes fill the memory.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'A low temperature' }, caption: { en: 'It takes the top word almost every time.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'Short answers, in a batch' }, caption: { en: 'You pay for tokens, and a batch is often half the price.' }, play: [[6, 0], [7, 0]] },
        { label: { en: 'A gate behind it' }, caption: { en: 'An answer that isn\'t allowed goes on the side.' }, play: [[7, 0], [8, 0]] }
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
      label: { en: 'What goes wrong' },
      from: 8,
      options: [
        { label: { en: 'Today\'s average for March' }, caption: { en: 'The model learns from the future.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Written twice' }, caption: { en: 'No error, just a model that\'s quietly worse.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'Release in steps' }, caption: { en: 'In the shadow, then five percent, then everybody.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'Ramadan' }, caption: { en: 'Everybody orders after sunset, and it gets worse.' }, play: [[6, 0], [7, 0]] }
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
      label: { en: 'How you check it' },
      from: 8,
      options: [
        { label: { en: 'Compare the text' }, caption: { en: 'The same answer in other words would fail.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'A rule for the answer' }, caption: { en: 'It has to say ten o\'clock.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Ask a judge' }, caption: { en: 'One clear question, pass or fail.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'A judge who always says pass' }, caption: { en: 'Right 95 times, and useless.' }, play: [[6, 0], [7, 0]] }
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
