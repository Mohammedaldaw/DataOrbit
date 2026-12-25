window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 06 · AI foundations (added in the 2026-12 upgrade). The data engineer's view of ML and LLMs.
   Running example: the food delivery app in Riyadh. English only.
   Numbers marked "example" in table titles are illustrative, chosen to make the arithmetic visible. */

/* ============ ML basics and metrics ============ */
DE_LESSONS.push({
  id: 'ml-basics', module: 'ai-foundations', order: 1, icon: 'chart', view: 'board',
  title: { en: 'How a computer learns from examples (machine learning)' },
  level: 'Beginner', minutes: 2, tags: ['machine learning', 'supervised', 'regression', 'classification', 'overfitting', 'train test split', 'leakage', 'precision', 'recall', 'f1', 'imbalance'],
  steps: [
    { title: { en: 'Will this order be late?' }, short: { en: 'The question' } },
    { title: { en: 'Features and a label' }, short: { en: 'Features' } },
    { title: { en: 'Guess, check, change' }, short: { en: 'Learning' } },
    { title: { en: 'Learned by heart' }, short: { en: 'Overfitting' } },
    { title: { en: 'Hide some orders' }, short: { en: 'The test' } },
    { title: { en: 'You told it the answer' }, short: { en: 'Leakage' } },
    { title: { en: 'Ninety nine percent' }, short: { en: 'Accuracy' } },
    { title: { en: 'Two better questions' }, short: { en: 'Precision, recall' } },
    { title: { en: 'What hurts more?' }, short: { en: 'Choose' } }
  ],
  deep: [
    { h: 'The checklist interviewers expect', body: `<table><tr><th>Topic</th><th>The short answer</th></tr>
      <tr><td>Bias vs variance</td><td>Underfitting is high bias (too simple); overfitting is high variance (too sensitive to the training sample)</td></tr>
      <tr><td>Fixing overfitting</td><td>More data, fewer features, regularization (L1 drives weights to zero, L2 shrinks them), early stopping, simpler model</td></tr>
      <tr><td>Bagging vs boosting</td><td>Bagging (random forest) trains trees in parallel on resamples and reduces variance; boosting (gradient boosting) trains them in sequence on the errors and reduces bias</td></tr>
      <tr><td>Loss vs metric</td><td>The loss is what training minimizes (log loss); the metric is what the business judges (recall at a fixed precision)</td></tr>
      <tr><td>Cross-validation</td><td>Rotate the validation fold; for time series use forward-chaining folds, never shuffled ones</td></tr>
      <tr><td>Logistic regression</td><td>Despite the name, a classifier: it outputs a probability</td></tr></table>` },
    { h: 'Leakage, the data engineer\'s share of ML', body: `<ul><li><b>Target leakage:</b> a feature that is a consequence of the label (delivered_at, refund_issued).</li>
      <li><b>Temporal leakage:</b> random splits on time-ordered data, or aggregates computed over the whole history (a 30-day average that includes days after the order).</li>
      <li><b>Preprocessing leakage:</b> scalers, encoders or imputers fitted before the split. Fit on train, apply to validation and test.</li>
      <li><b>Group leakage:</b> the same customer in train and test. Split by customer (group split) when the model will meet new customers.</li>
      <li><b>Duplicates</b> across splits, common after retried loads. Dedupe first.</li></ul>
      <p>The fix is the same as in feature stores: build every training row with values as of its own timestamp.</p>` },
    { h: 'Metrics cheat sheet', body: `<table><tr><th>Metric</th><th>Use when</th></tr>
      <tr><td>Precision</td><td>False alarms are expensive (blocking a good customer)</td></tr>
      <tr><td>Recall</td><td>Misses are expensive (letting fraud through)</td></tr>
      <tr><td>F1</td><td>You need one number and both errors matter; it tracks the worse of the two</td></tr>
      <tr><td>ROC-AUC</td><td>Ranking quality across thresholds with balanced classes</td></tr>
      <tr><td>PR-AUC</td><td>Ranking quality when positives are rare; ROC-AUC looks flattering there</td></tr>
      <tr><td>MAE vs RMSE</td><td>MAE is the average miss in minutes; RMSE punishes big misses more</td></tr></table>` }
  ],
  quiz: [
    { q: '1% of orders are fraud. A model always predicts "not fraud". Its accuracy?', a: ['1%', '50%', '99%', '0%'], c: 2, why: 'It is right on every legitimate order, and catches no fraud: accuracy hides it.' },
    { q: 'The model flags 200 orders; 80 are fraud, out of 100 fraud orders in total. Precision and recall?', a: ['80% and 40%', '40% and 80%', '40% and 40%', '80% and 80%'], c: 1, why: 'Precision = 80 ÷ 200; recall = 80 ÷ 100.' },
    { q: 'You predict delivery delays from 2025 orders. How should you split?', a: ['Random 80/20', 'By time: train on earlier months, test on later ones', 'By restaurant name', 'No split needed'], c: 1, why: 'Random splits let future patterns leak into training.' },
    { q: 'Train error 2%, validation error 27%. What is happening?', a: ['Underfitting', 'Overfitting', 'Data drift', 'Nothing'], c: 1, why: 'The model memorized the training set and does not generalize.' },
    { q: 'Which feature leaks for a "will this order be late?" model scored at order time?', a: ['distance_km', 'restaurant_open_orders at order time', 'courier_rating_after_delivery', 'hour_of_day'], c: 2, why: 'It only exists after the outcome.' }
  ],
  rules: ['<b>Ask what is known at prediction time</b> for every feature.', '<b>Split by time</b> for anything time-ordered.', '<b>Fit preprocessing on train only.</b>', '<b>Never report accuracy alone</b> on imbalanced data.', '<b>Pick the threshold by cost</b>, not by default 0.5.'],
  interview: 'Supervised learning fits a function from labelled examples: regression for numbers, classification for classes via a probability and a threshold. Training minimizes a loss with gradient descent; overfitting shows as low training but high validation error, fixed with more data, regularization or a simpler model. As a data engineer my main job is honest data: time-based splits, no target or temporal leakage, preprocessing fitted on train only. For metrics, accuracy misleads on imbalanced data, so I use precision and recall, choose the threshold from the cost of false alarms vs misses, and prefer PR-AUC when positives are rare.'
});

/* ============ Embeddings and vector search ============ */
DE_LESSONS.push({
  id: 'vector-search', module: 'ai-foundations', order: 7, icon: 'search', view: 'board',
  title: { en: 'Search by meaning (embeddings)' },
  level: 'Intermediate', minutes: 2, tags: ['embeddings', 'cosine similarity', 'vector search', 'ann', 'ivf', 'hnsw', 'product quantization', 'recall@k', 'pgvector', 'filters'],
  steps: [
    { title: { en: 'Not one word matches' }, short: { en: 'The problem' } },
    { title: { en: 'A map of meaning' }, short: { en: 'Embeddings' } },
    { title: { en: 'Who is closest?' }, short: { en: 'Closest' } },
    { title: { en: 'One model, one map' }, short: { en: 'One model' } },
    { title: { en: 'Check them all' }, short: { en: 'Exact' } },
    { title: { en: 'Look in the closest groups' }, short: { en: 'IVF' } },
    { title: { en: 'Walk to the neighbor' }, short: { en: 'HNSW' } },
    { title: { en: 'How much do you miss?' }, short: { en: 'Recall' } },
    { title: { en: 'Draw the map again' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Similarity measures', body: `<table><tr><th>Measure</th><th>Looks at</th><th>Note</th></tr>
      <tr><td>Cosine</td><td>The angle only</td><td>Ignores vector length; the default for text</td></tr>
      <tr><td>Dot product</td><td>Angle and length</td><td>Equals cosine when vectors are normalized to length 1, and is cheaper</td></tr>
      <tr><td>Euclidean (L2)</td><td>Straight-line distance</td><td>On normalized vectors it ranks results the same way as cosine</td></tr></table>
      <p>Embeddings come from encoder models trained so that related pairs (a question and its answer, a caption and its image) end up close. The word2vec idea (skip-gram predicts context words from a word; CBOW predicts a word from its context) is the ancestor of today's sentence embeddings.</p>` },
    { h: 'ANN indexes in practice', body: `<ul><li><b>IVF</b> clusters vectors with k-means; the query scans the <code>nprobe</code> nearest clusters. More probes, more recall, more time. Clusters go stale as data drifts, so rebuild.</li>
      <li><b>HNSW</b> builds a multi-layer proximity graph. <code>M</code> (links per node) and <code>ef_construction</code> set build cost and quality; <code>ef_search</code> trades recall for latency at query time. Inserts are incremental; memory is the cost.</li>
      <li><b>Product quantization</b> splits each vector into sub-vectors and stores a short code for each, cutting memory many times at some loss of accuracy; often combined with IVF.</li>
      <li><b>pgvector</b> offers HNSW (no training step) and IVFFlat (build after loading data, since its lists come from the data). Good enough for many teams before a dedicated vector database.</li></ul>` },
    { h: 'Filters, freshness and re-embedding', body: `<ul><li><b>Pre-filter vs post-filter:</b> filtering after the top-k can return too few results; filtering inside the search (or partitioning the index by tenant) keeps k results and enforces access rules.</li>
      <li><b>Freshness:</b> new documents need embedding and indexing; track a content hash so unchanged chunks are not re-embedded.</li>
      <li><b>Model changes:</b> vectors from a new model are not comparable with old ones. Build a second index, backfill, compare recall on a golden query set, then switch reads (blue-green).</li></ul>` }
  ],
  quiz: [
    { q: 'Vectors are normalized to length 1. Which gives the same ranking as cosine similarity?', a: ['Only cosine', 'Dot product and Euclidean distance', 'Manhattan only', 'None'], c: 1, why: 'On unit vectors, dot product equals cosine and L2 distance is a monotonic function of it.' },
    { q: 'You switch to a better embedding model. What must happen to stored vectors?', a: ['Nothing', 'Re-embed everything with the new model', 'Normalize them again', 'Only new documents use it'], c: 1, why: 'Vectors from different models live in different spaces.' },
    { q: 'Why can IVF miss the true nearest neighbour?', a: ['It is random', 'The neighbour may sit in a cluster the query did not probe', 'It uses cosine', 'It compresses text'], c: 1, why: 'IVF only scans the nearest few clusters.' },
    { q: 'How do you know an ANN index is good enough?', a: ['It is fast', 'Compare its top-k with exact search on sample queries (recall@k)', 'The vendor says so', 'Index size'], c: 1, why: 'Recall@k against brute force is the standard check.' },
    { q: 'Main cost of HNSW compared with IVF?', a: ['Lower recall', 'More memory and slower builds', 'No incremental inserts', 'Needs labels'], c: 1, why: 'The graph links add memory; queries are fast and recall high.' }
  ],
  rules: ['<b>One embedding model</b> for documents and queries, recorded with each vector.', '<b>Normalize</b> and use dot product or cosine.', '<b>Measure recall@k</b> against exact search before trusting an index.', '<b>Filter inside the search</b>, never only after it.', '<b>Re-embed blue-green</b> when the model changes.'],
  interview: 'An embedding maps text to a vector so that similar meanings point in similar directions; we compare with cosine or, on normalized vectors, the cheaper dot product. Exact search compares the query with every vector, which does not scale, so we use approximate nearest neighbour indexes: IVF clusters vectors and scans the nearest clusters, HNSW walks a layered graph and is fast with high recall but memory hungry, and product quantization compresses vectors at some recall cost. I validate with recall@k against exact search, enforce permissions inside the search, and version the embedding model so a model change triggers a full blue-green re-embed.'
});

/* ============ Transformers, attention, tokenization ============ */
DE_LESSONS.push({
  id: 'transformers', module: 'ai-foundations', order: 3, icon: 'layers', view: 'board',
  title: { en: 'How an LLM reads your words (tokens and attention)' },
  level: 'Intermediate', minutes: 2, tags: ['transformer', 'attention', 'self-attention', 'tokenization', 'bpe', 'positional encoding', 'rope', 'causal mask', 'bert', 'gpt', 'context length'],
  steps: [
    { title: { en: 'What was ready?' }, short: { en: 'The question' } },
    { title: { en: 'Cut it into tokens' }, short: { en: 'Tokens' } },
    { title: { en: 'Numbers and a place' }, short: { en: 'Position' } },
    { title: { en: 'Who matters to me?' }, short: { en: 'Attention' } },
    { title: { en: 'Again and again' }, short: { en: 'Layers' } },
    { title: { en: 'Only look back' }, short: { en: 'Next token' } },
    { title: { en: 'Twice as long, four times the work' }, short: { en: 'The price' } },
    { title: { en: 'Why it won' }, short: { en: 'Why it won' } },
    { title: { en: 'That\'s a transformer' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Attention in one formula', body: `<p><code>Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V</code> (Vaswani et al., 2017). Each token's query is compared with every key; dividing by √d keeps the scores from growing with the vector size and saturating the softmax; the weights then mix the values. Multi-head attention runs several of these on smaller projections and concatenates them.</p>
      <ul><li><b>Positions:</b> the original paper added fixed sinusoidal encodings; later models learned them; most open-weight models now use rotary position embeddings (RoPE).</li>
      <li><b>Masks:</b> decoders apply a causal mask so position <i>i</i> attends only to positions ≤ <i>i</i>.</li>
      <li><b>Cost:</b> attention is O(n²) in sequence length. FlashAttention computes exact attention with far less memory traffic; it does not change the O(n²) work.</li></ul>` },
    { h: 'Tokenization quirks that matter to engineers', body: `<ul><li><b>Byte-level BPE</b> starts from the 256 byte values and merges frequent pairs, so any input can be encoded.</li>
      <li><b>Token counts differ by language and by tokenizer.</b> Measure with the model's tokenizer rather than using a words-per-token rule.</li>
      <li><b>Spelling, arithmetic and whitespace oddities</b> often trace back to how text was split into tokens.</li>
      <li><b>Chunk sizes, context limits and prices</b> are all in tokens; a pipeline that budgets in characters will overflow.</li></ul>` },
    { h: 'Which architecture for which job', body: `<table><tr><th>Job</th><th>Typical model</th></tr>
      <tr><td>Embeddings for search and RAG</td><td>Encoder (BERT-style) or a dedicated embedding model</td></tr>
      <tr><td>Classify tickets or reviews</td><td>A small fine-tuned encoder, or an LLM with a fixed label list</td></tr>
      <tr><td>Chat, generation, tool use</td><td>Decoder-only LLM</td></tr>
      <tr><td>Translation, summarization</td><td>Encoder-decoder, or a decoder-only LLM</td></tr></table>` }
  ],
  quiz: [
    { q: 'Why divide by √d in attention?', a: ['To normalize the output length', 'To keep dot products from growing with dimension and saturating the softmax', 'To add positions', 'To make it causal'], c: 1, why: 'Large scores push softmax towards one-hot, which hurts gradients.' },
    { q: 'Context grows from 4,000 to 8,000 tokens. Attention pairs grow by…', a: ['2×', '4×', '8×', '16×'], c: 1, why: 'Pairs grow with the square of the length.' },
    { q: 'Which family produces embeddings for search?', a: ['Decoder-only', 'Encoder-only (BERT-style)', 'RNN', 'Tokenizers'], c: 1, why: 'Encoders see the whole input both ways and output a representation.' },
    { q: 'What does the causal mask do?', a: ['Hides personal data', 'Lets each token attend only to earlier tokens', 'Removes stop words', 'Shrinks the vocabulary'], c: 1, why: 'So the model learns to predict the next token without seeing it.' },
    { q: 'You budget chunks at 500 words. Why can this break?', a: ['Words are fine', 'Limits are in tokens, and tokens per word vary by text and tokenizer', 'Chunks must be 512 bytes', 'Embeddings ignore length'], c: 1, why: 'Count with the model\'s tokenizer.' }
  ],
  rules: ['<b>Budget in tokens</b>, measured with the model\'s tokenizer.', '<b>Long context costs quadratically</b> in attention: retrieve, do not stuff.', '<b>Encoders for embeddings</b>, decoders for generation.', '<b>Same tokenizer, same model</b>: never mix them.'],
  interview: 'A transformer turns text into tokens with a subword tokenizer such as byte-level BPE, maps each token to a vector plus position information (RoPE in most open models), and passes them through stacked layers of multi-head self-attention and feed-forward networks. Attention computes softmax of QK-transpose over root d times V, so each token mixes information from the tokens it finds relevant. Decoder-only chat models add a causal mask and learn next-token prediction; encoders like BERT see both directions and are used for embeddings. Attention is quadratic in context length, which is why long contexts are costly, and transformers beat RNNs because training is parallel and long-range links are direct.'
});

/* ============ LLM training ============ */
DE_LESSONS.push({
  id: 'llm-training', module: 'ai-foundations', order: 4, icon: 'gear', view: 'board',
  title: { en: 'How an LLM is trained' },
  level: 'Intermediate', minutes: 4, tags: ['pretraining', 'next token prediction', 'chinchilla', 'sft', 'rlhf', 'dpo', 'fine-tuning', 'lora', 'qlora', 'distillation', 'training data'],
  steps: [
    { title: { en: 'A model that knows nothing' }, short: { en: 'Noise' } },
    { title: { en: 'Hide the last word' }, short: { en: 'Guess' } },
    { title: { en: 'How wrong was it?' }, short: { en: 'The loss' } },
    { title: { en: 'One tiny push' }, short: { en: 'A push' } },
    { title: { en: 'Stage one: the internet' }, short: { en: 'Pretraining' } },
    { title: { en: 'Why guessing teaches so much' }, short: { en: 'Why it works' } },
    { title: { en: 'Clean the text first' }, short: { en: 'The data' } },
    { title: { en: 'It writes, but does not help' }, short: { en: 'Base model' } },
    { title: { en: 'Stage two: good answers' }, short: { en: 'Fine tuning' } },
    { title: { en: 'Stage three: which is better?' }, short: { en: 'Preferences' } },
    { title: { en: 'Test it, then freeze it' }, short: { en: 'Test' } },
    { title: { en: 'Your own small extra' }, short: { en: 'LoRA' } },
    { title: { en: 'Three stages, one trick' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'The papers behind the stages', body: `<table><tr><th>Idea</th><th>Key result</th></tr>
      <tr><td>Chinchilla (Hoffmann et al., 2022)</td><td>For a fixed compute budget, scale parameters and tokens together: about 20 tokens per parameter. Chinchilla (70B, 1.4T tokens) beat larger models trained on less data. Many recent models train on far more tokens than this, accepting extra training cost for a smaller, cheaper model at inference.</td></tr>
      <tr><td>InstructGPT (Ouyang et al., 2022)</td><td>SFT then RLHF; labelers preferred the 1.3B InstructGPT model's outputs over the 175B GPT-3's.</td></tr>
      <tr><td>DPO (Rafailov et al., 2023)</td><td>Optimizes the policy directly on preference pairs, with no separate reward model and no RL loop.</td></tr>
      <tr><td>LoRA (Hu et al., 2021); QLoRA (Dettmers et al., 2023)</td><td>Train low-rank update matrices with the base frozen; QLoRA keeps the frozen base in 4-bit precision so large models fit on one GPU.</td></tr></table>` },
    { h: 'Fine-tuning is mostly data engineering', body: `<ul><li><b>Format:</b> chat-template JSONL (system, user, assistant turns) that matches the target model's template exactly.</li>
      <li><b>Curation:</b> deduplicate, remove PII and secrets, balance the classes of requests, drop contradictory examples.</li>
      <li><b>Splits:</b> hold out an evaluation set by conversation or customer, never by row, so near-duplicates do not leak.</li>
      <li><b>Lineage:</b> version the dataset with the adapter, so any model can be traced back to the exact rows it saw.</li>
      <li><b>Distillation:</b> a large model labels or answers many inputs; a smaller model is trained on those outputs to do one task cheaply.</li></ul>` },
    { h: 'Base vs instruct vs reasoning models', body: `<p>A <b>base</b> model continues text and is mostly used for further training. An <b>instruct</b> (chat) model has been through SFT and preference tuning. Newer <b>reasoning</b> models add reinforcement learning on tasks with checkable answers, such as maths and code, so they learn to work through steps before answering; details vary by lab and change quickly, so treat specifics as perishable.</p>` }
  ],
  quiz: [
    { q: 'Why does pretraining scale to trillions of tokens?', a: ['Humans label every token', 'Labels come free: the next token in the text is the target', 'It uses small data', 'It skips GPUs'], c: 1, why: 'Self-supervised next-token prediction needs no human labels.' },
    { q: 'Chinchilla\'s compute-optimal rule of thumb is roughly…', a: ['2 tokens per parameter', '20 tokens per parameter', '200 tokens per parameter', 'Parameters do not matter'], c: 1, why: 'About 20 tokens per parameter; Chinchilla itself was 70B on 1.4T tokens.' },
    { q: 'DPO differs from RLHF because it…', a: ['Needs no preference data', 'Learns directly from preference pairs without a reward model or RL loop', 'Only works on base models', 'Adds facts'], c: 1, why: 'It folds the reward model into a direct loss on pairs.' },
    { q: 'LoRA reduces fine-tuning cost by…', a: ['Training all weights faster', 'Freezing the base and training small low-rank adapter matrices', 'Deleting layers', 'Using fewer tokens'], c: 1, why: 'Only the adapters get gradients and optimizer state.' },
    { q: 'The assistant does not know this week\'s new menu items. Best fix?', a: ['Fine-tune weekly', 'Retrieve the menu at question time (RAG)', 'Raise the temperature', 'Pretrain again'], c: 1, why: 'Changing facts belong in retrieval; fine-tuning shapes behaviour.' }
  ],
  rules: ['<b>Facts: retrieve.</b> Behaviour: prompt first, then fine-tune.', '<b>LoRA before full fine-tuning</b>; QLoRA when memory is tight.', '<b>Version training data</b> with the model it produced.', '<b>Hold out by conversation or customer</b>, never by row.', '<b>Strip PII before training</b>: models can repeat what they saw.'],
  interview: 'LLMs are trained in stages. Pretraining is self-supervised next-token prediction over trillions of tokens, which produces a base model; Chinchilla suggests about 20 tokens per parameter is compute-optimal, though many models now train longer. Supervised fine-tuning on curated chat examples makes it follow instructions, and preference tuning aligns it, either with RLHF (a reward model plus PPO) or DPO, which learns directly from preference pairs. To adapt a model we usually use LoRA or QLoRA instead of full fine-tuning. Fine-tuning changes behaviour and format; facts that change belong in RAG. And most of the work is data engineering: dedup, PII removal, mixing, decontamination and versioned splits.'
});

/* ============ Inference and prompting ============ */
DE_LESSONS.push({
  id: 'llm-inference', module: 'ai-foundations', order: 5, icon: 'bot', view: 'board',
  title: { en: 'How an LLM writes its answer' },
  level: 'Intermediate', minutes: 2, tags: ['inference', 'prefill', 'decode', 'kv cache', 'context window', 'lost in the middle', 'temperature', 'top-p', 'prompting', 'structured output', 'batch api', 'prompt caching'],
  steps: [
    { title: { en: 'One token at a time' }, short: { en: 'One by one' } },
    { title: { en: 'Read, then write' }, short: { en: 'Two parts' } },
    { title: { en: 'Keep notes' }, short: { en: 'KV cache' } },
    { title: { en: 'One window for everything' }, short: { en: 'The window' } },
    { title: { en: 'Safe or surprising?' }, short: { en: 'Temperature' } },
    { title: { en: 'Say exactly what you want' }, short: { en: 'The prompt' } },
    { title: { en: 'You pay for tokens' }, short: { en: 'The cost' } },
    { title: { en: 'Check what comes back' }, short: { en: 'The check' } },
    { title: { en: 'One more step' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Serving metrics and levers', body: `<table><tr><th>Metric</th><th>Driven by</th><th>Levers</th></tr>
      <tr><td>Time to first token (TTFT)</td><td>Prefill: prompt length, compute</td><td>Shorter prompts, prompt caching, faster hardware</td></tr>
      <tr><td>Inter-token latency</td><td>Decode: memory bandwidth, KV cache size</td><td>Quantization, smaller models, speculative decoding</td></tr>
      <tr><td>Throughput</td><td>How many requests share the GPU</td><td>Continuous batching and paged KV memory (the vLLM paper reports 2 to 4× higher throughput at similar latency)</td></tr>
      <tr><td>Cost</td><td>Input and output tokens</td><td>Batch interfaces, caching, shorter outputs, smaller models</td></tr></table>` },
    { h: 'Sampling settings', body: `<ul><li><b>Temperature</b> divides the logits before the softmax: below 1 sharpens the distribution, above 1 flattens it; 0 means always take the top token (greedy).</li>
      <li><b>Top-k</b> samples only from the k most likely tokens; <b>top-p</b> (nucleus) from the smallest set whose probabilities add up to p.</li>
      <li>Even at temperature 0, outputs are not guaranteed identical across runs or versions; pin the model version and log outputs.</li></ul>` },
    { h: 'Prompting patterns', body: `<table><tr><th>Pattern</th><th>When</th></tr>
      <tr><td>Zero-shot with clear rules</td><td>Simple, well-defined tasks</td></tr>
      <tr><td>Few-shot examples</td><td>Labels or formats the model keeps getting wrong</td></tr>
      <tr><td>Structured output (JSON schema)</td><td>Anything a pipeline will parse</td></tr>
      <tr><td>Reason first, answer last</td><td>Multi-step problems; keep the reasoning out of the parsed field</td></tr>
      <tr><td>Retrieval in the prompt (RAG)</td><td>Answers that depend on your own, changing facts</td></tr></table>
      <p>Long prompts suffer from "lost in the middle" (Liu et al., 2023): facts placed mid-context are used less reliably than those near the start or end, so rank and trim retrieved context.</p>` }
  ],
  quiz: [
    { q: 'Which phase determines time to first token?', a: ['Decode', 'Prefill', 'Sampling', 'Tokenization only'], c: 1, why: 'Prefill processes the whole prompt before the first output token.' },
    { q: 'What does the KV cache store?', a: ['The final answers', 'Keys and values of earlier tokens, so each step computes only the new token', 'User sessions', 'Embeddings for RAG'], c: 1, why: 'It avoids recomputing attention inputs for past tokens.' },
    { q: 'A pipeline extracts fields from invoices. Which temperature?', a: ['0', '0.9', '1.5', 'Random per row'], c: 0, why: 'Extraction wants the most likely answer, consistently.' },
    { q: 'The context window is 8,192 tokens. Prompt plus documents is 7,500. Max answer length?', a: ['8,192', 'About 692 tokens', 'Unlimited', '7,500'], c: 1, why: 'The window counts input and output together.' },
    { q: 'Cheapest way to enrich a million reviews overnight?', a: ['Real-time calls at temperature 1', 'A batch interface with a cached shared prefix and short outputs', 'The largest model', 'One giant prompt'], c: 1, why: 'Batch pricing plus caching plus short outputs cut cost the most.' }
  ],
  rules: ['<b>Temperature 0 and a JSON schema</b> for anything a pipeline parses.', '<b>Budget the context window</b>: input plus output.', '<b>Put key facts at the start or end</b>, and trim retrieved context.', '<b>Batch and cache</b> for offline jobs.', '<b>Validate every output</b> like untrusted input, and log the prompt version.'],
  interview: 'An LLM generates one token at a time: prefill processes the whole prompt in parallel and is compute-bound, which sets time to first token; decode emits one token per step and is memory-bandwidth-bound. The KV cache stores past keys and values so each step only computes the new token, at the cost of GPU memory that grows with context and batch, which paged attention in vLLM manages. The context window covers input and output, and facts in the middle of long prompts are used less reliably. Temperature, top-k and top-p control sampling; for pipelines I use temperature 0, a JSON schema, few-shot examples when needed, a batch interface with prompt caching, and validate every output.'
});

/* ============ Feature stores and MLOps ============ */
DE_LESSONS.push({
  id: 'mlops', module: 'ai-foundations', order: 11, icon: 'dag', view: 'board',
  title: { en: 'Keeping a model working after launch (MLOps)' },
  level: 'Intermediate', minutes: 2, tags: ['feature store', 'point-in-time join', 'online store', 'offline store', 'training-serving skew', 'model registry', 'canary', 'shadow', 'drift', 'retraining', 'mlops'],
  steps: [
    { title: { en: 'From your laptop to the app' }, short: { en: 'The problem' } },
    { title: { en: 'Three kinds of numbers' }, short: { en: 'Features' } },
    { title: { en: 'Two places' }, short: { en: 'Feature store' } },
    { title: { en: 'As it was that day' }, short: { en: 'That day' } },
    { title: { en: 'Written twice' }, short: { en: 'Skew' } },
    { title: { en: 'In the shadow first' }, short: { en: 'The release' } },
    { title: { en: 'The world changes' }, short: { en: 'Drift' } },
    { title: { en: 'Train it again' }, short: { en: 'Retrain' } },
    { title: { en: 'One small box' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Feature store concepts', body: `<table><tr><th>Concept</th><th>Meaning</th></tr>
      <tr><td>Entity</td><td>The key features hang off: courier_id, restaurant_id</td></tr>
      <tr><td>Feature view</td><td>A named set of features with a source, an event timestamp and a TTL</td></tr>
      <tr><td>Point-in-time join</td><td>For each training row, the latest feature value at or before its timestamp (and within the TTL). Feast's <code>get_historical_features</code> does this.</td></tr>
      <tr><td>Materialization</td><td>Copying the latest values from the offline store into the online store on a schedule</td></tr>
      <tr><td>On-demand feature</td><td>Computed at request time from request data, like distance</td></tr></table>
      <p>"Feature store vs a warehouse table?" A table can hold features; a feature store adds point-in-time retrieval, an online copy with millisecond reads, and one shared definition for training and serving.</p>` },
    { h: 'Rollouts and drift detection', body: `<ul><li><b>Shadow:</b> the new model scores live traffic, results logged, never served. <b>Canary:</b> a small share of real traffic. <b>A/B:</b> a controlled split measured on a business metric. <b>Blue-green:</b> two full environments, switch traffic at once.</li>
      <li><b>Registry:</b> MLflow uses model versions with movable aliases such as <code>models:/eta@champion</code>.</li>
      <li><b>Drift statistics:</b> population stability index (PSI), Kolmogorov-Smirnov, Jensen-Shannon divergence on input features. A PSI above 0.2 is a common rule of thumb for a meaningful shift.</li>
      <li><b>Delayed labels:</b> true delivery times arrive within an hour; fraud labels can take weeks. Monitor inputs and output distributions until labels catch up.</li></ul>` },
    { h: 'Hidden technical debt', body: `<p>Sculley et al. (NeurIPS 2015) showed that in real ML systems the model code is a small part of the whole; the rest is data collection, feature extraction, configuration, serving, and monitoring, and debt accumulates in data dependencies and feedback loops. Google's Rules of ML make the same point practically: get the pipeline right before the model, and log features at serving time.</p>` }
  ],
  quiz: [
    { q: 'Why use a point-in-time join to build training data?', a: ['It is faster', 'So each row only uses feature values known at that row\'s time', 'To save storage', 'To dedupe'], c: 1, why: 'Joining the latest values leaks future information into training.' },
    { q: 'Online store vs offline store?', a: ['Same data, different vendors', 'Online: latest value per key, millisecond reads for serving; offline: full history for training', 'Online is for training', 'Offline is a cache'], c: 1, why: 'Two access patterns, one definition.' },
    { q: 'Training SQL excludes cancelled orders; the serving code includes them. This is…', a: ['Concept drift', 'Training-serving skew', 'Label shift', 'Overfitting'], c: 1, why: 'The same feature means different things in training and serving.' },
    { q: 'Inputs look the same, but the same distance now takes longer. This is…', a: ['Data drift', 'Concept drift', 'Leakage', 'Skew'], c: 1, why: 'P(Y|X) changed: the relationship itself shifted.' },
    { q: 'Safest first step for a new model version?', a: ['Replace the old model', 'Shadow it on live traffic, then a small canary', 'Ask users', 'Retrain again'], c: 1, why: 'Shadow and canary catch problems before full exposure.' }
  ],
  rules: ['<b>Point-in-time joins</b> for every training set.', '<b>One feature definition</b> for training and serving; log served features.', '<b>Shadow, then canary</b>, then promote with an alias.', '<b>Monitor inputs</b> until labels arrive, then error too.', '<b>Retraining is a pipeline</b>: versioned, tested, triggered.'],
  interview: 'A production ML system is mostly data plumbing. Features are computed in batch, streaming or on demand; a feature store keeps an offline store with full history for training and an online store with the latest value per entity for millisecond serving, kept in sync by materialization. Training sets are built with point-in-time joins so each row only sees values known at its timestamp, which prevents leakage. The classic failure is training-serving skew, avoided with one shared definition and logging served features. Models go through a registry, shadow and canary rollouts, and are monitored for data drift and concept drift, with retraining on a schedule or on triggers.'
});

/* ============ LLM evaluation ============ */
DE_LESSONS.push({
  id: 'llm-evals', module: 'ai-foundations', order: 10, icon: 'check', view: 'board',
  title: { en: 'Is the LLM any good? (evaluation)' },
  level: 'Intermediate', minutes: 2, tags: ['evals', 'error analysis', 'golden dataset', 'llm as judge', 'tpr', 'tnr', 'offline evaluation', 'online evaluation', 'benchmarks', 'contamination'],
  steps: [
    { title: { en: 'One sentence changed' }, short: { en: 'The problem' } },
    { title: { en: 'You can\'t just compare' }, short: { en: 'Why it\'s hard' } },
    { title: { en: 'Start by reading' }, short: { en: 'Read' } },
    { title: { en: 'Turn it into a test' }, short: { en: 'The eval set' } },
    { title: { en: 'Check it with code' }, short: { en: 'Code checks' } },
    { title: { en: 'Ask another model' }, short: { en: 'The judge' } },
    { title: { en: 'Check the judge' }, short: { en: 'Judge the judge' } },
    { title: { en: 'Before and after' }, short: { en: 'Before, after' } },
    { title: { en: 'Minutes, not a week' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'An eval workflow that works', body: `<ol><li><b>Error analysis:</b> read 20 to 50 real outputs, write open notes, then group them into failure categories.</li>
      <li><b>Pick evaluators per category:</b> code checks where the answer is checkable; an LLM judge with one narrow criterion where it is not.</li>
      <li><b>Label a sample by hand</b> and measure each judge against it with TPR (failures caught) and TNR (passes passed), on held-out labels.</li>
      <li><b>Build the golden set</b> from real, reviewed cases, versioned with the prompt and model.</li>
      <li><b>Gate deploys</b> on the golden set in CI; watch online signals after.</li>
      <li><b>Loop:</b> every production failure becomes a new case.</li></ol>` },
    { h: 'Judge pitfalls', body: `<ul><li><b>Raw agreement misleads</b> when failures are rare: an always-PASS judge agrees 95% of the time at a 5% failure rate and catches nothing (Husain and Shankar make this point in their evals guidance).</li>
      <li><b>Biases</b> documented for LLM judges (Zheng et al., 2023): position bias in pairwise comparisons, verbosity bias, and self-enhancement towards the judge's own model family.</li>
      <li><b>Pointwise vs pairwise:</b> pass/fail per output is easier to act on; pairwise "A or B?" suits comparing two versions, with the order swapped to cancel position bias.</li>
      <li><b>1-to-10 scores</b> drift and are hard to calibrate; binary pass/fail with a reason is easier to validate.</li></ul>` },
    { h: 'RAG-specific metrics', body: `<table><tr><th>Stage</th><th>Metric</th><th>Asks</th></tr>
      <tr><td>Retrieval</td><td>recall@k, MRR, nDCG</td><td>Did the right chunks come back, and how high?</td></tr>
      <tr><td>Generation</td><td>Faithfulness (groundedness)</td><td>Is every claim supported by the retrieved context?</td></tr>
      <tr><td>Generation</td><td>Answer relevance</td><td>Does it answer the question asked?</td></tr>
      <tr><td>End to end</td><td>Task success</td><td>Did the customer's problem get solved?</td></tr></table>` }
  ],
  quiz: [
    { q: 'First step when building evals for a new assistant?', a: ['Pick a public benchmark', 'Read real outputs and categorize the failures', 'Write a 1-to-10 judge', 'Fine-tune'], c: 1, why: 'Error analysis tells you what to measure.' },
    { q: '5% of outputs are bad. A judge always says PASS. Its agreement with humans?', a: ['5%', '50%', '95%', '100%'], c: 2, why: 'High agreement, zero failures caught: use TPR and TNR.' },
    { q: 'Which check should be code, not an LLM judge?', a: ['Is the tone empathetic?', 'Does the generated SQL run?', 'Is the answer helpful?', 'Is it polite?'], c: 1, why: 'Anything exactly checkable should be checked exactly.' },
    { q: 'Why can a model score high on a public benchmark yet fail your task?', a: ['Benchmarks are always wrong', 'They measure general skill and may be contaminated; your task and data differ', 'Temperature', 'Tokenization'], c: 1, why: 'Build task-specific evals.' },
    { q: 'Where should a new production failure go?', a: ['A slide deck', 'Into the golden set as a new case', 'Nowhere', 'The training set only'], c: 1, why: 'The set grows where the system is weak.' }
  ],
  rules: ['<b>Read outputs before choosing metrics.</b>', '<b>Code checks first</b>; judges only for judgement calls.', '<b>Validate judges with TPR and TNR</b>, never raw agreement.', '<b>Gate every prompt or model change</b> on the golden set.', '<b>Every production failure becomes a test case.</b>'],
  interview: 'I start with error analysis: read a few dozen real outputs, categorize the failures, and let that decide the metrics. Checkable things get code checks, like schema validity, cited documents existing or generated SQL running. Judgement calls get an LLM judge with one narrow pass-or-fail criterion, which I validate against human labels using true positive and true negative rates, because raw agreement looks great when failures are rare. The cases live in a versioned golden set grown from production failures and run in CI before every change; after deploy I watch online signals like thumbs down and escalations. Public benchmarks are no substitute: they are general and may be contaminated.'
});

/* ============ What is an LLM ============ */
DE_LESSONS.push({
  id: 'what-is-llm', module: 'ai-foundations', order: 2, icon: 'bot', view: 'board',
  title: { en: 'What is an LLM?' },
  level: 'Beginner', minutes: 3, tags: ['llm', 'large language model', 'chatgpt', 'claude', 'gemini', 'next word', 'token', 'hallucination', 'context window', 'chatbot'],
  steps: [
    { title: { en: 'What is in there?' }, short: { en: 'The question' } },
    { title: { en: 'It guesses the next word' }, short: { en: 'Guess' } },
    { title: { en: 'One word, then one more' }, short: { en: 'Repeat' } },
    { title: { en: 'It read a lot' }, short: { en: 'Reading' } },
    { title: { en: 'Large. Language. Model.' }, short: { en: 'The name' } },
    { title: { en: 'Likely is not true' }, short: { en: 'Made up' } },
    { title: { en: 'What it cannot know' }, short: { en: 'Limits' } },
    { title: { en: 'Give it the facts' }, short: { en: 'Help it' } },
    { title: { en: 'It has no memory' }, short: { en: 'Memory' } },
    { title: { en: 'Where to use it' }, short: { en: 'Use it' } },
    { title: { en: 'One sentence' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Words people mix up', body: `<table><tr><th>Word</th><th>What it means</th></tr>
      <tr><td>AI</td><td>The whole field: any machine that does something we would call clever</td></tr>
      <tr><td>Machine learning</td><td>The part of AI where the rule is learned from examples instead of written by hand</td></tr>
      <tr><td>LLM</td><td>A machine learning model that learned from text to predict the next token</td></tr>
      <tr><td>Chatbot (ChatGPT, Claude, Gemini)</td><td>A product around an LLM: a chat window, instructions, tools, sometimes saved notes about you</td></tr>
      <tr><td>Agent</td><td>An LLM in a loop with tools: it decides on a step, a program runs it, and the result goes back in</td></tr></table>` },
    { h: 'What happens to your message', body: `<ol><li>The app joins its own instructions, the chat so far and your message into one text.</li><li>The text is cut into tokens, often parts of words.</li><li>The model gives every token it knows a chance of being next.</li><li>One is picked. A setting called temperature decides how often it is not the top one.</li><li>The token is added, and the model runs again, until it picks a special token that means stop.</li></ol><p>How the text is read is in <a href="#/lesson/transformers">How an LLM reads your words</a>, and what this costs is in <a href="#/lesson/llm-inference">How an LLM writes its answer</a>.</p>` },
    { h: 'Why it makes things up', body: `<p>During training the model is rewarded for a likely continuation. A page that says "I do not know" is rare, and a confident answer is common. So a gap in its knowledge comes out as a confident sentence. Giving it the source text, asking it to quote the source, and checking the answer with code all reduce the problem. None of them removes it.</p>` }
  ],
  quiz: [
    { q: 'What does an LLM do at every step?', a: ['Looks up the answer in a database', 'Gives each possible next token a chance, and one is picked', 'Searches the web', 'Runs a set of rules people wrote'], c: 1, why: 'Everything it writes is made one token at a time from those chances.' },
    { q: 'It names a restaurant that does not exist, with opening hours. Why?', a: ['It is broken', 'It writes what is likely, and nothing checks whether it is true', 'Someone put it in the training data', 'The internet was down'], c: 1, why: 'A likely sentence and a true sentence are different things.' },
    { q: 'You ask about orders from this morning. What makes a correct answer possible?', a: ['A larger model', 'Putting the orders in the question, or a tool that can query them', 'Asking more politely', 'A lower temperature'], c: 1, why: 'The model never saw your data, so it has to be given at question time.' },
    { q: 'You send your fifth message in a chat. What does the model receive?', a: ['Only the fifth message', 'The whole chat again, as far as it fits', 'A summary it saved by itself', 'Nothing new'], c: 1, why: 'The model keeps nothing between calls. The app sends the history each time.' },
    { q: 'Which job should not go to an LLM alone?', a: ['Sorting support messages', 'Adding up last month\'s sales', 'Summarizing a long report', 'Drafting a query'], c: 1, why: 'A sum has one right answer. A database computes it, and the model can explain it.' }
  ],
  rules: ['<b>It predicts text.</b> It does not look things up unless you give it a way to.', '<b>Give it the facts</b> in the question, or a tool that fetches them.', '<b>Check what it says</b> when a mistake costs something.', '<b>Numbers come from SQL</b>, words can come from the model.'],
  interview: 'An LLM is a neural network trained on a very large amount of text to predict the next token. When it answers, it gives every possible token a probability, one is picked and added to the text, and the same step runs again until the answer is finished. What it knows is stored in billions of parameters, not as saved documents, so it can write a likely sentence that is false, which is called a hallucination. It also knows nothing after its training date and nothing about private data. In practice I give it the facts at question time, through retrieval or a tool, and I use it for language work such as summarizing, classifying or drafting, while exact numbers come from a query.'
});

/* ============ Run an LLM on your own computer ============ */
DE_LESSONS.push({
  id: 'local-llm', module: 'ai-foundations', order: 6, icon: 'server', view: 'board',
  title: { en: 'Run an LLM on your own computer' },
  level: 'Intermediate', minutes: 3, tags: ['local llm', 'ollama', 'lm studio', 'llama.cpp', 'gguf', 'quantization', 'vram', 'gpu', 'open weights', 'privacy', 'on premise', 'localhost'],
  steps: [
    { title: { en: 'Nothing leaves the building' }, short: { en: 'Why' } },
    { title: { en: 'One file, one program' }, short: { en: 'Two things' } },
    { title: { en: 'Does it fit?' }, short: { en: 'Size' } },
    { title: { en: 'Round the numbers' }, short: { en: 'Quantize' } },
    { title: { en: 'Which memory?' }, short: { en: 'Speed' } },
    { title: { en: 'One line' }, short: { en: 'Run it' } },
    { title: { en: 'It is also an API' }, short: { en: 'API' } },
    { title: { en: 'A real job for it' }, short: { en: 'A job' } },
    { title: { en: 'The first surprise' }, short: { en: 'Context' } },
    { title: { en: 'The second surprise' }, short: { en: 'Quality' } },
    { title: { en: 'When is it worth it?' }, short: { en: 'When' } },
    { title: { en: 'Three questions' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Try it in ten minutes', body: `<ol><li>Install Ollama from <code>ollama.com</code>.</li><li>Start a chat. The first time it downloads the model: <pre><code>ollama run llama3.1</code></pre></li><li>See whether it runs on the graphics card or on the processor: <pre><code>ollama ps</code></pre></li><li>Call it from Python, with the client you would use for OpenAI: <pre><code>from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")
answer = client.chat.completions.create(
    model="llama3.1",
    messages=[{"role": "user", "content": "Food, courier or payment? 'My pizza was cold.' One word."}],
)
print(answer.choices[0].message.content)</code></pre></li></ol><p>The key is required by the client and ignored by Ollama.</p>` },
    { h: 'What fits where', body: `<table><tr><th>Model size</th><th>16-bit</th><th>About 4-bit</th><th>Where it runs well</th></tr>
      <tr><td>3 billion</td><td>6 GB</td><td>about 2 GB</td><td>Most laptops</td></tr><tr><td>8 billion</td><td>16 GB</td><td>about 5 GB</td><td>A graphics card with 8 GB, or a Mac with 16 GB</td></tr><tr><td>70 billion</td><td>140 GB</td><td>about 43 GB</td><td>A workstation with 48 GB of graphics memory or more</td></tr></table>
      <p>These are the weights alone. The context needs memory on top, and it grows with every token you allow.</p>` },
    { h: 'Which program for what', body: `<table><tr><th>Program</th><th>Good for</th></tr><tr><td>Ollama</td><td>One command to start, and an API for your scripts</td></tr><tr><td>LM Studio</td><td>A window with buttons, to try models without a terminal</td></tr><tr><td>llama.cpp</td><td>The engine many of these tools are built on. Every setting is yours to change</td></tr><tr><td>vLLM</td><td>A server for many users at once, on real graphics cards</td></tr></table><p>The file format you will meet is GGUF. A name such as <code>Q4_K_M</code> says how the numbers were rounded: about four bits each.</p>` },
    { h: 'Local does not mean safe by itself', body: `<ul><li>By default Ollama answers only on your own machine. If you open it to the network, put a login in front of it: it has none of its own.</li><li>The answers can hold the same private data as the questions, so protect the results table and the logs too.</li><li>Pin the model version you tested. A newer download can answer differently.</li></ul>` }
  ],
  quiz: [
    { q: 'A model has 8 billion parameters at 2 bytes each. How much memory do the weights need?', a: ['2 GB', '4 GB', '16 GB', '80 GB'], c: 2, why: '8 billion times 2 bytes is 16 billion bytes, about 16 GB.' },
    { q: 'What does quantization do?', a: ['Removes layers', 'Stores each number with fewer bits, so the model gets smaller', 'Trains the model again', 'Makes the context longer'], c: 1, why: 'At about four bits, 16 GB becomes about 5 GB, with a small loss of quality.' },
    { q: 'The model answers, but very slowly. The first thing to check?', a: ['The internet connection', 'Whether all of it fits in the graphics memory', 'The temperature', 'The question'], c: 1, why: 'If a part of the model runs from normal memory, every token waits for the slow part.' },
    { q: 'It ignores the start of a long document. The most likely reason?', a: ['It is tired', 'The document is longer than the context limit, so the start was cut off', 'The model is too large', 'The file is damaged'], c: 1, why: 'Local programs keep the default limit low to save memory. Raise it, or send smaller pieces.' },
    { q: 'Which job fits a small local model best?', a: ['Legal advice', 'Sorting ten thousand private complaints into five groups', 'Planning a data platform', 'Proving a theorem'], c: 1, why: 'Simple, repeated, and private: the three reasons to stay local.' }
  ],
  rules: ['<b>Size first:</b> parameters times bytes, plus room for the context.', '<b>About four bits</b> is the usual place to start.', '<b>Keep all of it in graphics memory</b>, or take a smaller model.', '<b>Check the context limit</b> before you blame the model.', '<b>Test on your own examples</b>, not on a leaderboard.'],
  interview: 'I run a model locally when the data may not leave, when there is no network, or when there are many small and simple jobs. First I check whether it fits: parameters times bytes per parameter, plus memory for the context. An 8 billion parameter model needs about 16 GB at 16 bits and about 5 GB at 4 bits, which is quantization, and the quality loss is usually small. Speed depends mostly on whether the whole model sits in GPU memory. A tool such as Ollama downloads the model and serves an OpenAI-compatible API on localhost, so existing code needs little more than a new base address. I watch the context limit, because long input is silently cut, and I test on my own examples before I choose it over a hosted model.'
});
