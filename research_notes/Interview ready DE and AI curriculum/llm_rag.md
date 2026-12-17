# Foundation-level LLM, Transformer and RAG concepts for data engineers (interview + AI pipelines)

Scope note: Foundation-to-intermediate, aimed at data engineer / AI engineer interviews and at building AI data pipelines. Each section has (1) a concept checklist and the "difference / when to use" follow-ups, and (2) the 3-6 best sources. URLs marked [verified] showed up in this session's searches. URLs marked [canonical] are stable arXiv IDs or official pages I know well but did not fetch this session; spot-check before publishing. Note: Anthropic docs moved from docs.anthropic.com to docs.claude.com and then platform.claude.com. Old links usually redirect, but link to platform.claude.com.

Cross-cutting "best overall" sources (cited in several sections below):
- Hugging Face LLM Course: free, Apache-2 licensed. It covers Transformers, Datasets, Tokenizers, fine-tuning and building reasoning models. It is planned as about 6-8 hours a week per chapter and gives no certificate — [HF LLM Course](https://huggingface.co/learn/llm-course/chapter1/1) [verified]
- Chip Huyen, *AI Engineering* (O'Reilly, Dec 2024, 534 pp; paid). Covers building apps on foundation models. Ch.1 compares AI engineering with ML engineering, Ch.10 covers architecture and user feedback, and there is an inference-optimization chapter — [O'Reilly listing](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) [verified]. Her companion repo of free resources: [github.com/chiphuyen/aie-book](https://github.com/chiphuyen/aie-book) [canonical]
- Andrej Karpathy, Neural Networks: Zero to Hero (free YouTube + code) — [karpathy.ai/zero-to-hero.html](https://karpathy.ai/zero-to-hero.html) [canonical]
- Stanford CS336 "Language Modeling from Scratch" (Liang and Hashimoto; free lectures on YouTube, Spring 2025 archive; a Spring 2026 offering exists). Covers tokenization, GPU kernels, parallelism, scaling laws, data, evaluation and RL — [cs336.stanford.edu/spring2025](https://cs336.stanford.edu/spring2025) [verified]; [cs336.stanford.edu](https://cs336.stanford.edu) [verified]. This is deeper than a DE needs. Treat it as a stretch resource.
- Eugene Yan, "Patterns for Building LLM-based Systems & Products". Seven patterns: Evals, RAG, Fine-tuning, Caching, Guardrails, Defensive UX, User Feedback. He argues evals are the main thing that separates serious teams — [eugeneyan.com/writing/llm-patterns](https://eugeneyan.com/writing/llm-patterns/) [verified]
- "What We Learned from a Year of Building with LLMs" (Yan, Husain, Shankar et al., O'Reilly Radar, free) — [Part I](https://oreilly.com/radar/what-we-learned-from-a-year-of-building-with-llms-part-i/) [verified]

---

## 1. Tokenization (BPE, tokens vs words, cost/context impact)

### Takeaway
LLMs read and bill by subword tokens, not words or characters. Tokenization explains pricing, context limits, multilingual cost gaps, and odd failures with arithmetic, spelling and whitespace in code. Karpathy's tokenizer lecture plus a hands-on tokenizer playground are the best way to learn it.

### Cited Findings
Concept checklist:
- BPE (Byte-Pair Encoding) builds subword units by repeatedly merging the most frequent adjacent symbol pair. Sennrich et al. introduced it for neural MT — [Sennrich et al. 2015](https://arxiv.org/abs/1508.07909) [canonical]
- Byte-level BPE (GPT-2 onward) starts from the 256 byte values, so no input is ever "unknown". The lecture covers bytes, Unicode/UTF-8, iterative merging, special tokens, and how GPT-2 and GPT-4 tokenizers differ — [Karpathy "Let's build the GPT Tokenizer" (2h13m, Feb 20 2024)](https://www.youtube.com/watch?v=zduSFxRajkE) [canonical URL; video verified via [Simon Willison](https://simonwillison.net/2024/Feb/20/lets-build-the-gpt-tokenizer/)]; code: [minbpe](https://github.com/karpathy/minbpe) [verified via lecture.md]
- Karpathy's lecture notes trace many LLM quirks back to tokenization: weak spelling and string reversal, worse non-English performance, weak arithmetic, Python whitespace handling, and "SolidGoldMagikarp"-style glitch tokens — [minbpe lecture.md](https://raw.githubusercontent.com/karpathy/minbpe/master/lecture.md) [verified]
- A free text/code version of the lecture (fast.ai, Oct 2025) — [fast.ai post](https://fast.ai/posts/2025-10-16-karpathy-tokenizers) [verified]
- Related algorithms interviewers name: WordPiece (BERT) and SentencePiece/Unigram (T5, Llama). Hugging Face Course chapter 6 on Tokenizers builds BPE, WordPiece and Unigram — [HF LLM Course ch.6](https://huggingface.co/learn/llm-course/chapter6/1) [canonical]

Interview follow-ups (difference / when):
- Tokens vs words: an English rule of thumb is about 0.75 words per token (about 4 characters). Non-English text and code often need more tokens per word, so they cost more and fill the context faster — [OpenAI "What are tokens"](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them) [canonical]
- Why it matters for a DE: (a) cost estimates for batch embedding/LLM jobs equal token count × price; (b) chunk sizes are set in tokens and must match the embedding model's max input; (c) the tokenizer must match the model, because a mismatch gives wrong counts. The tokenizer is a separate stage with its own training set — [minbpe lecture.md](https://raw.githubusercontent.com/karpathy/minbpe/master/lecture.md) [verified]

Best sources:
1. Karpathy, "Let's build the GPT Tokenizer" (free video + Colab + minbpe). Hands-down the clearest treatment — links above.
2. Hugging Face LLM Course, Tokenizers chapter (free, code-first) — [HF course](https://huggingface.co/learn/llm-course/chapter6/1)
3. Tiktokenizer playground (free, visual; see how text splits into tokens) — [tiktokenizer.vercel.app](https://tiktokenizer.vercel.app) [canonical]; OpenAI [tiktoken](https://github.com/openai/tiktoken) for counting tokens in pipelines [canonical]
4. Sennrich et al. BPE paper (short, foundational) — [arXiv 1508.07909](https://arxiv.org/abs/1508.07909)

### Inferences
- For DE Academy, the lesson's business case is cost: "estimate the cost of embedding 10M support tickets". That ties tokenization to batch pipeline sizing.
- Expect the question "why does an LLM miscount the r's in strawberry?" The answer is tokenization.

### Gaps
- I did not verify current per-language token-inflation figures for 2026 tokenizers (e.g., o200k-style vocabularies). Measure them with tiktoken rather than quoting a number.

---

## 2. Transformers and attention

### Takeaway
Core interview set: self-attention (softmax(QKᵀ/√d)V), multi-head attention, positional encoding (sinusoidal → learned → RoPE), the three architecture families (encoder-only BERT, decoder-only GPT, encoder-decoder T5), and why transformers replaced RNNs (parallel training plus direct long-range connections). Learning path: 3Blue1Brown for intuition, Alammar for diagrams, Karpathy for code, the paper for reference.

### Cited Findings
Concept checklist:
- The original Transformer (Vaswani et al. 2017) drops recurrence and relies entirely on attention. It is an encoder-decoder with multi-head scaled dot-product attention, sinusoidal positional encodings and position-wise feed-forward layers. It trained faster than RNN/CNN MT models — [Attention Is All You Need, arXiv 1706.03762](https://arxiv.org/abs/1706.03762) [canonical]
- Q/K/V intuition: each token emits a query ("what am I looking for"), a key ("what I contain") and a value ("what I pass on"). Attention scores are query·key dot products, softmaxed into weights over values. Multiple heads learn different relations. 3Blue1Brown Ch.6 (Apr 2024, about 26 min) covers Q/K/V matrices, score computation, masking and multi-head attention. Simon Willison called it the clearest explanation of the topic he had seen anywhere — [3Blue1Brown lesson](https://www.3blue1brown.com/lessons/attention) [verified]; [Simon Willison](https://simonwillison.net/2024/Apr/11/3blue1brown) [verified]
- Causal (masked) self-attention in decoders stops tokens from attending to future positions. This is what makes next-token-prediction training possible — [Alammar, Illustrated GPT-2](https://jalammar.github.io/illustrated-gpt2/) [canonical]
- Positional encoding: attention is permutation-invariant, so position must be injected. Options are sinusoidal (original), learned absolute (GPT-2/BERT) and rotary/RoPE (most modern open LLMs) — [RoPE / RoFormer, arXiv 2104.09864](https://arxiv.org/abs/2104.09864) [canonical]
- Encoder-only (BERT, bidirectional, masked-LM) suits classification and embeddings — [BERT arXiv 1810.04805](https://arxiv.org/abs/1810.04805) [canonical]. Encoder-decoder (T5) suits seq2seq such as translation and summarization — [T5 arXiv 1910.10683](https://arxiv.org/abs/1910.10683) [canonical]. Decoder-only (GPT family) is used for generation and is the dominant LLM architecture.
- Self-attention cost grows quadratically with sequence length (O(n²) memory/compute). That is why long context is expensive. FlashAttention is an IO-aware exact attention algorithm that cuts memory traffic — [FlashAttention arXiv 2205.14135](https://arxiv.org/abs/2205.14135) [canonical]

Interview follow-ups:
- Why transformers beat RNNs: RNNs process tokens one at a time, so training can't parallelize across the sequence, and gradients struggle over long distances (vanishing gradients, partly fixed by LSTM). Attention links any two positions in one step and parallelizes on GPUs — [Vaswani et al.](https://arxiv.org/abs/1706.03762)
- Why divide by √d_k: it keeps dot products from growing with dimension and saturating the softmax — [Vaswani et al.](https://arxiv.org/abs/1706.03762)
- Encoder vs decoder, and which to use for embeddings for RAG: encoder-style (bidirectional) models are the classic embedding choice. Use decoder-only models for generation.
- Self-attention vs cross-attention: in cross-attention, queries come from the decoder and keys/values from the encoder output (encoder-decoder only) — [Alammar, Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) [canonical]

Best sources:
1. 3Blue1Brown Deep Learning Ch.5-7 (free; best visual intuition) — [3blue1brown.com/lessons/attention](https://www.3blue1brown.com/lessons/attention) [verified]
2. Jay Alammar, The Illustrated Transformer and The Illustrated GPT-2 (free; classic diagrams; also used in MIT/Stanford courses) — [illustrated-transformer](https://jalammar.github.io/illustrated-transformer/), [illustrated-gpt2](https://jalammar.github.io/illustrated-gpt2/) [canonical]. Alammar and Grootendorst's book *Hands-On Large Language Models* (O'Reilly 2024, paid) extends these visuals.
3. Karpathy, "Let's build GPT: from scratch, in code, spelled out" (free; builds a decoder-only transformer in about 2h) — [YouTube](https://www.youtube.com/watch?v=kCc8FmEb1nY) [canonical]; part of [Zero to Hero](https://karpathy.ai/zero-to-hero.html)
4. Vaswani et al. 2017 paper (free; the reference) — [arXiv 1706.03762](https://arxiv.org/abs/1706.03762)
5. Stanford CS224N (free lectures/slides; NLP with deep learning, covers attention and transformers rigorously) — [web.stanford.edu/class/cs224n](https://web.stanford.edu/class/cs224n/) [canonical]; Stanford CS25 "Transformers United" (free seminar talks by researchers) — [web.stanford.edu/class/cs25](https://web.stanford.edu/class/cs25/) [canonical]
6. Transformer Explainer (Georgia Tech Polo Club; free interactive in-browser GPT-2 visualization) — [poloclub.github.io/transformer-explainer](https://poloclub.github.io/transformer-explainer/) [canonical]

### Inferences
- For DE interviews, the expected depth is roughly: explain Q/K/V in plain words, write the attention formula, name the three families with an example model each, and explain the quadratic cost and how it relates to context-window pricing. Deriving backprop through attention is not expected.

### Gaps
- No 2026 survey of which positional schemes current frontier models use (closed models don't publish this). Keep the RoPE claim to "most open-weight models".

---

## 3. LLM training: pretraining, scaling laws, fine-tuning, alignment, distillation

### Takeaway
Know the pipeline end to end: pretraining (self-supervised next-token prediction on trillions of tokens) → supervised fine-tuning / instruction tuning → preference alignment (RLHF with a reward model + PPO, or DPO directly on preference pairs) → optional distillation into smaller models. Scaling laws: loss improves predictably with parameters, data and compute, and Chinchilla showed data should scale alongside parameters. For DEs, the practical part is that fine-tuning is a data-pipeline problem (curation, formatting, dedup, PII), and LoRA/QLoRA make it cheap.

### Cited Findings
Concept checklist:
- Pretraining objective: predict the next token (causal LM), self-supervised on raw text. Data quality, dedup and filtering are major levers. CS336 covers data, scaling laws, parallelism and RL — [CS336](https://cs336.stanford.edu/spring2025) [verified]
- Scaling laws (Kaplan et al. 2020): loss follows power laws in model size, dataset size and compute — [arXiv 2001.08361](https://arxiv.org/abs/2001.08361) [canonical]. Chinchilla (Hoffmann et al. 2022): for compute-optimal training, scale parameters and tokens about equally, roughly 20 tokens per parameter. Many earlier models were undertrained — [arXiv 2203.15556](https://arxiv.org/abs/2203.15556) [canonical]
- Full fine-tuning updates every weight. It is expensive and risks catastrophic forgetting.
- LoRA freezes the base weights and trains low-rank update matrices, cutting trainable parameters by orders of magnitude with comparable quality — [LoRA arXiv 2106.09685](https://arxiv.org/abs/2106.09685) [canonical]. QLoRA fine-tunes LoRA adapters on a 4-bit quantized base, which makes a single-GPU fine-tune of large models feasible — [QLoRA arXiv 2305.14314](https://arxiv.org/abs/2305.14314) [canonical]. PEFT is the umbrella term; HF's `peft` library implements it — [HF PEFT docs](https://huggingface.co/docs/peft/index) [canonical]
- Instruction tuning / SFT trains on (instruction, response) pairs so a base model follows instructions. RLHF (InstructGPT): SFT → train a reward model on human rankings → optimize the policy with PPO against the reward model. The 1.3B InstructGPT was preferred over the 175B GPT-3 — [InstructGPT arXiv 2203.02155](https://arxiv.org/abs/2203.02155) [canonical]
- DPO skips the separate reward model and RL loop. It optimizes directly on preference pairs (chosen vs rejected) with a classification-style loss, which makes it simpler and more stable — [DPO arXiv 2305.18290](https://arxiv.org/abs/2305.18290) [canonical]
- The HF LLM Course has newer chapters on fine-tuning LLMs, curating datasets and building reasoning models (DeepSeek-R1 style) — [HF blog "llm-course"](https://huggingface.co/blog/llm-course) [verified]
- Distillation trains a small "student" to match a large "teacher's" outputs or soft probabilities — [Hinton et al. 2015, arXiv 1503.02531](https://arxiv.org/abs/1503.02531) [canonical]

Interview follow-ups:
- Pretraining vs fine-tuning: pretraining gives general knowledge and language ability. Fine-tuning shapes behavior, format and domain style. Fine-tuning is a poor way to inject fresh facts; use RAG for that (see section 5).
- Full FT vs LoRA: use LoRA by default (cheap, swappable adapters per tenant/task, small artifacts). Choose full FT only with big budgets and large domain shifts — [LoRA paper](https://arxiv.org/abs/2106.09685)
- RLHF vs DPO: RLHF needs a reward model plus RL (complex and unstable). DPO needs only preference pairs, so it is easier to run — [DPO paper](https://arxiv.org/abs/2305.18290)
- Base model vs instruct/chat model: a base model only completes text. An instruct model has gone through SFT and preference tuning — [InstructGPT](https://arxiv.org/abs/2203.02155)

Best sources:
1. Hugging Face LLM Course, fine-tuning chapters (free, hands-on with TRL/PEFT) — [HF course](https://huggingface.co/learn/llm-course/chapter1/1) [verified]
2. Chip Huyen, *AI Engineering*, chapters on finetuning and dataset engineering (paid) — [O'Reilly](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) [verified]; her free blog post on RLHF — [huyenchip.com/2023/05/02/rlhf.html](https://huyenchip.com/2023/05/02/rlhf.html) [canonical]
3. Karpathy, "Deep Dive into LLMs like ChatGPT" (free, 3.5h general-audience walk through pretraining → SFT → RL) — [YouTube](https://www.youtube.com/watch?v=7xTGNNLPyMI) [canonical]
4. Papers: InstructGPT, LoRA, QLoRA, DPO, Chinchilla (free arXiv; links above)
5. Stanford CS336 (free; deep, for the curious) — [cs336.stanford.edu](https://cs336.stanford.edu) [verified]
6. Maxime Labonne's open LLM Course roadmap (free GitHub; curated fine-tuning/quantization notebooks) — [HF blog mlabonne/llm-course](https://huggingface.co/blog/mlabonne/llm-course) [verified]

### Inferences
- Angle for DE Academy: "fine-tuning is 80% data engineering". Building an instruction dataset means sourcing, dedup, PII scrubbing, train/eval split and format conversion to chat templates (JSONL). This plays directly to DE strengths.

### Gaps
- I did not verify any 2026 frontier lab's exact post-training recipe (RLAIF, GRPO-style RL for reasoning). Mention GRPO/RL-for-reasoning only as "newer methods" unless a source is added.

---

## 4. Inference: context window, KV cache, sampling, latency vs throughput, quantization, hallucination

### Takeaway
Inference concepts DEs get asked about: context window (input + output token budget), the KV cache (stores past keys/values so each new token doesn't recompute the prefix, and dominates GPU memory), sampling knobs (temperature, top-k, top-p), latency (time-to-first-token, tokens/sec) vs throughput (batching, vLLM's PagedAttention), quantization (8/4-bit to save memory), and hallucination (fluent but unsupported output, mitigated with grounding/RAG and evaluation).

### Cited Findings
Concept checklist:
- Context window = maximum tokens of prompt plus generated output. Long contexts cost more and models use the middle poorly: performance is highest when relevant information sits at the start or end and degrades in the middle ("lost in the middle") — [Liu et al. 2023, arXiv 2307.03172](https://arxiv.org/abs/2307.03172) [canonical]
- KV cache: during autoregressive decoding, earlier tokens' keys/values are cached so only the new token is computed. Cache memory grows with sequence length × batch. vLLM's PagedAttention manages it in pages like OS virtual memory, which cuts fragmentation and raises throughput 2-4x vs prior systems — [vLLM / PagedAttention arXiv 2309.06180](https://arxiv.org/abs/2309.06180) [canonical]
- Prefill (process the whole prompt in parallel, which is compute-bound) vs decode (one token at a time, which is memory-bandwidth-bound). This is why time-to-first-token and inter-token latency are separate metrics. Chip Huyen's book has an inference-optimization chapter — [AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) [verified, chapter existence]
- Prompt caching: providers cache a repeated prompt prefix, which cuts cost and latency for long system prompts and documents — [Anthropic prompt caching docs](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) [canonical]
- Sampling: temperature rescales logits (0 ≈ greedy/deterministic, higher = more random). Top-k keeps the k most likely tokens. Top-p (nucleus) keeps the smallest set whose cumulative probability ≥ p — [Holtzman et al. 2019 "Curious Case of Neural Text Degeneration", arXiv 1904.09751](https://arxiv.org/abs/1904.09751) [canonical]; HF blog "How to generate text" — [huggingface.co/blog/how-to-generate](https://huggingface.co/blog/how-to-generate) [canonical]
- Quantization stores weights in lower precision (FP16 → INT8/INT4), trading small quality loss for memory and speed. Examples: GPTQ/AWQ/GGUF formats. QLoRA showed 4-bit NF4 works even for fine-tuning — [QLoRA](https://arxiv.org/abs/2305.14314) [canonical]
- Hallucination: Lilian Weng's post (Jul 2024) frames extrinsic hallucination as output not grounded in training data or world knowledge. She argues models must be factual and say when they don't know, and covers causes (pretraining data, fine-tuning on new knowledge), detection and mitigations such as RAG — [Weng, Extrinsic Hallucinations in LLMs](https://lilianweng.github.io/posts/2024-07-07-hallucination/) [verified via tag page](https://lilianweng.github.io/tags/factuality)

Interview follow-ups:
- Latency vs throughput: batching more requests raises throughput (tokens/sec across users) but can raise per-request latency. Interactive chat favors low TTFT. Offline batch enrichment (a DE use case) favors throughput, so use batch APIs or large batches — [vLLM paper](https://arxiv.org/abs/2309.06180)
- Temperature vs top-p: temperature changes the shape of the whole distribution, while top-p truncates the tail. Use temperature near 0 for extraction/classification in pipelines (reproducibility), higher for creative text — [HF how-to-generate](https://huggingface.co/blog/how-to-generate)
- Bigger context window vs RAG: long context is simpler, but cost scales with tokens and recall in the middle degrades. RAG costs less per query and scales to corpora far beyond any window — [Lost in the Middle](https://arxiv.org/abs/2307.03172)

Best sources:
1. Chip Huyen, *AI Engineering* (inference optimization chapter; paid) — [O'Reilly](https://www.oreilly.com/library/view/ai-engineering/9781098166298/)
2. vLLM paper + docs (free) — [arXiv 2309.06180](https://arxiv.org/abs/2309.06180), [docs.vllm.ai](https://docs.vllm.ai) [canonical]
3. Hugging Face blog "How to generate text" (free; decoding strategies with code) — [link](https://huggingface.co/blog/how-to-generate)
4. Lilian Weng, Extrinsic Hallucinations in LLMs (free; thorough survey) — [lilianweng.github.io](https://lilianweng.github.io/posts/2024-07-07-hallucination/)
5. Lost in the Middle paper (free; short, very citable in interviews) — [arXiv 2307.03172](https://arxiv.org/abs/2307.03172)

### Inferences
- Deterministic settings (temperature 0, structured output) are the "pipeline-grade" default DEs should know. Even temperature 0 is not guaranteed bit-identical across runs because of batching/hardware nondeterminism. That point is widely discussed, but I didn't source it this session.

### Gaps
- I didn't verify current 2026 context-window sizes per vendor. They change frequently, so link to vendor model pages instead of quoting numbers.

---

## 5. Prompting, and the prompt vs RAG vs fine-tuning decision

### Takeaway
Know zero-shot vs few-shot, chain-of-thought, system prompts, structured output (JSON schema / constrained decoding), and above all the decision ladder: start with prompting → add RAG when the model lacks knowledge (private, fresh or large corpora) → fine-tune when the problem is behavior, format, style or latency/cost rather than knowledge. Official vendor guides are the best sources.

### Cited Findings
Concept checklist:
- Zero-shot (instruction only) vs few-shot (instruction plus worked examples in the prompt). GPT-3 showed that in-context few-shot learning emerges at scale — [Brown et al. 2020, arXiv 2005.14165](https://arxiv.org/abs/2005.14165) [canonical]
- Chain-of-thought: prompting for intermediate reasoning steps improves multi-step reasoning in large models — [Wei et al. 2022, arXiv 2201.11903](https://arxiv.org/abs/2201.11903) [canonical]. Modern "reasoning" models do this internally (extended thinking).
- System prompt: sets role, rules and context for the whole conversation, separate from user turns. Anthropic's prompt engineering guide covers clarity, examples (multishot), letting the model think, XML tags, role prompting, prefilling and chaining — [Anthropic prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview) [canonical]
- Structured output: constrain the model to a JSON schema so a pipeline can parse it reliably — [OpenAI Structured Outputs guide](https://platform.openai.com/docs/guides/structured-outputs) [canonical]; Anthropic structured outputs / tool-use-as-schema — [Anthropic docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) [canonical]
- Eugene Yan places RAG, fine-tuning, caching and guardrails on a performance-vs-cost/risk spectrum and a data-to-user spectrum — [LLM patterns](https://eugeneyan.com/writing/llm-patterns/) [verified]

Interview follow-ups ("prompt vs RAG vs fine-tune"):
- Prompting: fastest and cheapest, no infrastructure. Use it first, always.
- RAG: use it when answers depend on private, fresh or frequently changing data, when citations are needed, or when per-user access control matters. Knowledge updates are just re-indexing — [Lewis et al. 2020 RAG paper](https://arxiv.org/abs/2005.11401) [canonical]
- Fine-tuning: use it for consistent format/tone, domain jargon, narrow classification, or to make a smaller model as good as a larger prompted one (cost/latency). It is weak for adding or updating facts, which go stale and can't be cited — [LoRA](https://arxiv.org/abs/2106.09685); [Huyen AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/)
- They combine: a fine-tuned model can still use RAG.

Best sources:
1. Anthropic prompt engineering docs and interactive tutorial (free) — [docs](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview); [GitHub anthropics/prompt-eng-interactive-tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial) [canonical]
2. OpenAI prompting and structured outputs guides (free) — [platform.openai.com/docs/guides/prompt-engineering](https://platform.openai.com/docs/guides/prompt-engineering) [canonical]
3. Lilian Weng, "Prompt Engineering" (free survey) — [lilianweng.github.io/posts/2023-03-15-prompt-engineering](https://lilianweng.github.io/posts/2023-03-15-prompt-engineering/) [canonical]
4. Eugene Yan, LLM patterns (free) — [link](https://eugeneyan.com/writing/llm-patterns/) [verified]
5. DeepLearning.AI "ChatGPT Prompt Engineering for Developers" (free short course) — [deeplearning.ai/short-courses](https://deeplearning.ai/short-courses/) [verified catalog]

### Inferences
- A clean interview answer pattern: "Is it a knowledge problem or a behavior problem? Knowledge → RAG. Behavior → prompt first, then fine-tune."

### Gaps
- None material. Vendor doc URLs are restructured often, so recheck them at publish time.

---

## 6. RAG: ingestion, chunking, embeddings, vector DBs, ANN indexes, hybrid search, reranking, filtering, freshness, ACL, evaluation

### Takeaway
RAG is the most DE-heavy AI topic: it is an ETL pipeline (load → parse → clean → chunk → embed → index, with incremental updates) plus a retrieval service (hybrid BM25+vector → metadata/ACL filter → rerank with a cross-encoder → generate with citations), measured by retrieval metrics (recall@k, precision, MRR/nDCG) and generation metrics (faithfulness, answer relevance; RAGAS). Know ANN index trade-offs: HNSW (fast, high recall, memory-heavy, incremental), IVF (cluster-based, cheaper, needs training and rebuilds), PQ (compression).

### Cited Findings
Foundations:
- The original RAG (Lewis et al. 2020) combines a parametric seq2seq model with a non-parametric dense index (Wikipedia via DPR). It improved knowledge-intensive QA and gave updatable knowledge plus provenance — [arXiv 2005.11401](https://arxiv.org/abs/2005.11401) [canonical]

Ingestion and chunking:
- Strategies: fixed-size token windows with overlap; recursive/structure-aware splitting (headings, paragraphs, code blocks); semantic chunking; parent-child / small-to-big retrieval. A 2025 evaluation of advanced chunking strategies (late chunking vs contextual retrieval) — [arXiv 2504.19754](https://arxiv.org/pdf/2504.19754) [verified]
- Anthropic Contextual Retrieval prepends an LLM-generated, chunk-specific context to each chunk before embedding and BM25 indexing. Baseline top-20 retrieval failure rate was 5.7%. Contextual embeddings alone cut it to 3.7% (-35%), contextual embeddings plus contextual BM25 to 2.9% (-49%), and adding reranking gave -67%. Prompt caching keeps the cost down — [Anthropic, Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) [verified]; cookbook — [platform.claude.com cookbook](https://platform.claude.com/cookbook/capabilities-contextual-embeddings-guide) [verified]. Caveat: one critique argues the gains shrink for teams already running hybrid search plus reranking — [Medium/Almond AI](https://medium.com/almond-ai/responding-to-anthropics-contextual-retrieval-for-rag-apps-why-context-is-not-all-you-need-af503985aa55) [verified; opinion]

Embeddings:
- Bi-encoders embed query and document separately into vectors and compare them with cosine/dot product, so documents can be pre-computed and indexed. Compare models on the MTEB leaderboard — [MTEB on HF](https://huggingface.co/spaces/mteb/leaderboard) [canonical]. Pipeline rules: the same model must be used for query and documents, and changing models means re-embedding the whole corpus. Anthropic found the embedding model choice mattered, with Gemini and Voyage embeddings doing particularly well — [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) [verified]

ANN indexes:
- HNSW: a multi-layer proximity graph searched greedily from sparse top layers down. Logarithmic-ish search with high recall — [Malkov & Yashunin, arXiv 1603.09320](https://arxiv.org/abs/1603.09320) [canonical]; Pinecone's HNSW guide (with Faiss IndexHNSWFlat and parameter effects) — [pinecone.io/learn/hnsw](https://pinecone.io/learn/hnsw) [verified]
- IVF partitions vectors into clusters (k-means). A query searches only the nearest `nprobe` clusters. PQ splits vectors into sub-vectors and quantizes each to a codebook. Pinecone reports PQ can cut memory about 97% with a reported 5.5x speedup in their tests. IVF+PQ is often combined (IVF narrows the scope, PQ compresses) — [Pinecone PQ](https://www.pinecone.io/learn/series/faiss/product-quantization/) [verified]; [Pinecone composite indexes](https://pinecone.io/learn/composite-indexes) [verified]; full series — [Pinecone Faiss series](https://www.pinecone.io/learn/series/faiss/) [verified]
- pgvector HNSW vs IVFFlat: HNSW gives a better speed-recall trade-off and needs no training step. Tuning knobs are `m`, `ef_construction` and `ef_search` — [Neon docs](https://neon.com/docs/ai/ai-vector-search-optimization) [verified]. IVFFlat builds faster with a smaller index (one Tembo benchmark: about 128s vs about 4,065s build, about 2.8x smaller), but should be created after data is loaded, uses `lists`/`probes`, and loses recall as data drifts, so rebuild it periodically — [DigitalOcean pgvector best practices](https://docs.digitalocean.com/products/vector-databases/postgresql/concepts/vector-search/) [verified]; [Tembo index posts](https://tembo.io/blog/tags/indexes) [verified; vendor benchmark]. A 2026 paper found IVFFlat can beat HNSW under some filtered-search conditions — [arXiv 2602.11443](https://arxiv.org/pdf/2602.11443) [verified]. Official: [pgvector README](https://github.com/pgvector/pgvector) [canonical]

Vector databases (positioning, for "which would you pick"):
- pgvector: a Postgres extension. Vectors live next to relational data, with SQL joins/filters, ACID, and existing backups and RLS. Good default when you already run Postgres and have up to tens of millions of vectors — [pgvector](https://github.com/pgvector/pgvector) [canonical]
- Pinecone: fully managed, serverless SaaS. No ops, with namespaces and metadata filtering — [pinecone.io docs](https://docs.pinecone.io) [canonical]
- Weaviate: open-source/managed, with built-in hybrid (BM25+vector) search and modules. Used in the DeepLearning.AI RAG course — [weaviate.io docs](https://weaviate.io/developers/weaviate) [canonical]; [DeepLearning.AI RAG course](https://www.deeplearning.ai/courses/retrieval-augmented-generation-rag) [verified]
- Milvus: open-source, distributed, built for billion-scale. Many index types (HNSW, IVF_PQ, DiskANN, GPU) — [milvus.io docs](https://milvus.io/docs) [canonical]
- Also commonly named: Qdrant, Elasticsearch/OpenSearch kNN, LanceDB, and vector support in Databricks/Snowflake/BigQuery.

Hybrid search and reranking:
- BM25 (lexical) catches exact terms (IDs, SKUs, error codes, names) that embeddings miss. Vectors catch paraphrase and semantics. Fuse the two with Reciprocal Rank Fusion or weighted scores — [Anthropic Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) [verified]. Eugene Yan argues "the humble BM25" plus query boosting goes a long way — [AI Engineer Summit talk](https://eugeneyan.com/speaking/ai-eng-summit) [verified]
- Reranking: retrieve the top-N (e.g., 100-150) cheaply, then a cross-encoder scores each (query, chunk) pair jointly and keeps the top-K (e.g., 20). Anthropic tested a Cohere reranker this way — [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) [verified]. Bi-encoder vs cross-encoder: bi-encoders are fast and precomputable but less accurate. Cross-encoders are accurate but must run per query-document pair, so they work only as a second stage — [SBERT docs on cross-encoders](https://www.sbert.net/examples/applications/cross-encoder/README.html) [canonical]. ColBERT (late interaction) sits in between — [arXiv 2004.12832](https://arxiv.org/abs/2004.12832) [canonical]

Metadata filtering, freshness, access control (DE-specific):
- Metadata filtering: store source, date, tenant, doc_type and ACL with each chunk. Pre-filter (filter then ANN) vs post-filter (ANN then filter, which can return too few results). Filtered ANN performance is an active research area — [arXiv 2602.11443](https://arxiv.org/pdf/2602.11443) [verified]
- Freshness/updates: incremental ingestion via CDC or modified timestamps, a content hash per chunk to skip re-embedding unchanged text, deletes/tombstones when source docs are removed, versioned re-index when the embedding model changes (blue/green index). HNSW handles inserts incrementally while IVFFlat needs periodic rebuilds — [DigitalOcean pgvector](https://docs.digitalocean.com/products/vector-databases/postgresql/concepts/vector-search/) [verified]
- Access control: enforce document permissions at retrieval time (filter by the user's groups/tenant, or Postgres row-level security with pgvector) so the LLM never sees chunks the user can't read. Never rely on the prompt to hide data.

Evaluation:
- Retrieval metrics: recall@k (did the relevant chunk make the top-k?), precision@k, MRR, nDCG. Anthropic measured "recall@20 failure rate" — [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) [verified]
- RAGAS (Es et al. 2023) does reference-free RAG eval with LLM judges — [arXiv 2309.15217](https://arxiv.org/abs/2309.15217) [canonical]; [docs.ragas.io](https://docs.ragas.io) [canonical]. Faithfulness = claims supported by the retrieved context / total claims in the answer (0-1). Context precision = proportion of relevant chunks in the retrieved set (rank-weighted precision@k). Context recall = fraction of reference/ground-truth content covered by retrieved context — [NVIDIA NeMo RAG metrics docs](https://docs.nvidia.com/nemo-platform/latest/documentation/evaluate-models/metrics/rag-metrics) [verified]. Version caveat: RAGAS v0.2+ renamed fields (user_input, response, retrieved_contexts, reference) — [arXiv 2601.22025](https://arxiv.org/pdf/2601.22025) [verified]
- Faithfulness vs answer relevance: faithful means grounded in the context. Relevant means it addresses the question. An answer can be faithful but irrelevant, or relevant but hallucinated.

Interview follow-ups:
- Chunk size trade-off: small chunks give precise retrieval but lose context. Large chunks keep context but dilute the embedding and cost more tokens. Mitigate with overlap, parent-child retrieval or contextual retrieval — [Anthropic](https://www.anthropic.com/news/contextual-retrieval)
- HNSW vs IVF vs PQ: HNSW for low-latency, high-recall, frequently-updated data that fits in memory. IVF for large, mostly static data with cheaper builds. PQ when memory is the constraint (billions of vectors), accepting some recall loss — [Pinecone Faiss series](https://www.pinecone.io/learn/series/faiss/) [verified]; [pgvector sources above]
- pgvector vs dedicated vector DB: start with pgvector if you're already on Postgres (one system, joins, ACID, RLS). Move to a dedicated DB at large scale, very high QPS, or when you need built-in hybrid search or multi-tenant features. Pinecone = no ops. Milvus = self-hosted massive scale.
- Why hybrid: exact-match terms (product codes, error strings) — [Anthropic](https://www.anthropic.com/news/contextual-retrieval); [Yan](https://eugeneyan.com/speaking/ai-eng-summit)
- Why rerank: it fixes ordering so the top few chunks fit the context, which also counters "lost in the middle" — [Lost in the Middle](https://arxiv.org/abs/2307.03172)

Best sources:
1. Anthropic, "Introducing Contextual Retrieval" + cookbook (free; best single practical write-up with numbers) — [link](https://www.anthropic.com/news/contextual-retrieval) [verified]
2. Pinecone Learning Center: Faiss series (HNSW, IVF, PQ, composite indexes), vector DB and RAG guides (free) — [pinecone.io/learn/series/faiss](https://www.pinecone.io/learn/series/faiss/) [verified]
3. DeepLearning.AI "Retrieval Augmented Generation (RAG)" course by Zain Hasan (Coursera; updated Jul 23 2026; about 26h; keyword/semantic/hybrid search, chunking, query parsing, Weaviate, Arize Phoenix monitoring; free to audit, paid certificate). Also short courses "Vector Databases: from Embeddings to Applications", "Retrieval Optimization: Tokenization to Vector Quantization" (Qdrant) and "Building and Evaluating Advanced RAG" (free) — [deeplearning.ai RAG course](https://www.deeplearning.ai/courses/retrieval-augmented-generation-rag) [verified]; [short courses](https://deeplearning.ai/short-courses/) [verified]
4. Papers: Lewis et al. RAG (2005.11401), HNSW (1603.09320), RAGAS (2309.15217), Lost in the Middle (2307.03172) — free; links above
5. pgvector README + Neon/Supabase pgvector guides (free; most relevant for DEs on Postgres) — [github.com/pgvector/pgvector](https://github.com/pgvector/pgvector); [Neon](https://neon.com/docs/ai/ai-vector-search-optimization) [verified]
6. Chip Huyen, *AI Engineering*, RAG and agents chapter (paid) — [O'Reilly](https://www.oreilly.com/library/view/ai-engineering/9781098166298/)

### Inferences
- RAG should be the flagship AI module in DE Academy because it maps onto DE skills: batch vs streaming ingestion (CDC into an index), idempotent upserts, schema/metadata design, backfills when the embedding model changes, data quality checks on parsed text, and ACL propagation.
- Business cases: internal knowledge-base search, support-ticket deflection, contract/policy Q&A with citations, product catalog semantic search (hybrid essential for SKUs).

### Gaps
- No neutral, current (2026) benchmark comparing pgvector vs Pinecone vs Weaviate vs Milvus. Vendor benchmarks conflict and the one cited above (Tembo) is vendor-run. Recommend positioning by use case, not by numbers.
- I did not fetch the official RAGAS docs this session. Metric definitions come from NVIDIA docs plus papers.

---

## 7. Agents and tool use: function calling, MCP, agent loops, guardrails

### Takeaway
Function/tool calling: the model emits a structured call (name + JSON args), your code executes it and returns the result. An agent is a loop of model → tool call → observation → model until done (ReAct pattern). MCP standardizes how apps expose tools, resources and prompts to any LLM client; its current spec revision is 2026-07-28 (stateless core). Anthropic's distinction between workflows (predefined code paths) and agents (model-directed), plus "use the simplest thing that works", is the expected senior answer. Guardrails = input/output validation, permissioning and human-in-the-loop.

### Cited Findings
Concept checklist:
- Tool/function calling: the developer supplies tool schemas (JSON Schema), the model returns a tool_use/function_call, the app executes it and sends the result back — [Anthropic tool use docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview) [canonical]; [OpenAI function calling](https://platform.openai.com/docs/guides/function-calling) [canonical]
- ReAct interleaves reasoning traces and actions (tool calls) with observations — [Yao et al. 2022, arXiv 2210.03629](https://arxiv.org/abs/2210.03629) [canonical]. Weng's agents post frames an agent as LLM "brain" + planning + memory + tool use — [Weng, LLM Powered Autonomous Agents (Jun 2023)](https://lilianweng.github.io/posts/2023-06-23-agent/) [verified via tag page](https://lilianweng.github.io/tags/agent)
- Workflows vs agents: workflows orchestrate LLMs and tools "through predefined code paths" (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer). In agents, the LLM dynamically directs its own process and tool use. Start with the simplest solution and add complexity only when needed — [Anthropic, Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) [verified]
- MCP: an open protocol for connecting LLM apps (hosts/clients) to servers that expose tools, resources and prompts — [modelcontextprotocol.io](https://modelcontextprotocol.io) [canonical]. Latest stable revision 2026-07-28: removes the session handshake (stateless core, with protocol version and capabilities carried per request in `_meta`), adds SEP-2468 issuer validation against OAuth mix-up attacks, adds a formal deprecation policy, and deprecates Roots, Sampling and Logging — [MCP blog 2026-07-28](https://blog.modelcontextprotocol.io/posts/2026-07-28/) [verified]; [spec 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) [verified]; [Anthropic, Bringing MCP 2026-07-28 to Claude](https://claude.com/blog/bringing-mcp-2026-07-28-to-claude) [verified]. A Microsoft guide states the next revisions follow a March/September cadence (2027-03-30, 2027-09-28) per SEP-3398. Unconfirmed on the official site — [Microsoft MCP Azure security guide](https://microsoft.github.io/mcp-azure-security-guide/whats-new/) [verified; secondary]. MCP is now under the Agentic AI Foundation (Linux Foundation) — [aaif.io](https://aaif.io/blog/mcp-2026-changes-the-rules) [verified, page exists]
- Guardrails: validate inputs (prompt-injection detection, PII), constrain outputs (schema validation, content filters), apply least-privilege tools, require human approval for irreversible actions, and log everything. Eugene Yan lists guardrails and defensive UX as core patterns — [LLM patterns](https://eugeneyan.com/writing/llm-patterns/) [verified]

Interview follow-ups:
- Function calling vs MCP: function calling is a model-API feature (per-request tool schemas). MCP is a client-server protocol that packages tools/resources once so any MCP-capable host can discover and use them. It is the integration layer, and it uses tool calling underneath.
- Workflow vs agent, when to use each: workflow for well-defined, predictable tasks (most data pipelines). Agent for open-ended tasks where the steps can't be predetermined, accepting more cost, latency and error compounding — [Anthropic](https://www.anthropic.com/engineering/building-effective-agents)
- Prompt injection: untrusted content (web pages, documents, retrieved chunks) can carry instructions. Mitigate by treating tool outputs as data, limiting tool permissions, and confirming before side effects — [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) [canonical]
- DE angle: text-to-SQL agents over a warehouse (read-only role, row limits, query cost caps, semantic layer), MCP servers exposing data catalogs.

Best sources:
1. Anthropic, "Building effective agents" (free; the reference essay) — [link](https://www.anthropic.com/engineering/building-effective-agents) [verified]
2. modelcontextprotocol.io docs and spec + MCP blog (free) — [spec](https://modelcontextprotocol.io/specification/2026-07-28) [verified]
3. DeepLearning.AI "MCP: Build Rich-Context AI Apps with Anthropic" (free short course) — [short courses catalog](https://deeplearning.ai/short-courses/) [verified]
4. Anthropic and OpenAI tool-use/function-calling docs (free) — links above
5. Lilian Weng, "LLM Powered Autonomous Agents" (free; conceptual) — [link](https://lilianweng.github.io/posts/2023-06-23-agent/)
6. Hugging Face Agents Course (free) — [huggingface.co/learn/agents-course](https://huggingface.co/learn/agents-course) [canonical]
7. OWASP Top 10 for LLM Applications (free; security/guardrails) — [genai.owasp.org](https://genai.owasp.org/llm-top-10/) [canonical]

### Inferences
- MCP changed a lot in 2026 (stateless core). DE Academy content should describe MCP concepts (hosts, clients, servers, tools, resources, prompts) and link to the spec version rather than bake in transport details.

### Gaps
- I didn't confirm whether a newer MCP release candidate exists after 2026-11-26. Check the MCP blog before publishing.

---

## 8. LLM evaluation: benchmarks, LLM-as-judge, golden datasets, offline vs online

### Takeaway
Public benchmarks (MMLU, GSM8K, HumanEval, SWE-bench, Chatbot Arena) compare general models but say little about your app, and they suffer from contamination and saturation. Application eval = error analysis on real traces → a golden dataset → code-based checks for deterministic criteria plus LLM-as-judge for subjective ones, with the judge validated against human labels (TPR/TNR, not raw accuracy). Run it offline in CI before release and online in production (A/B tests, user feedback, sampled judge scoring).

### Cited Findings
Concept checklist:
- Error analysis comes first: manually review about 20-50 outputs after significant changes. Husain and Shankar call it the most important eval activity — [Husain & Shankar, AI Evals FAQ](https://hamel.dev/blog/posts/evals-faq/) [verified]
- LLM-as-judge must be validated against human experts using TPR/TNR. Raw agreement misleads: with a 5% error rate, a judge that always says "Pass" gets 95% agreement and catches nothing. Give the judge the source text it needs. Use code-based evals for deterministic failures and judges for subjective cases — [AI Evals FAQ](https://hamel.dev/blog/posts/evals-faq/) [verified]
- LLM-as-judge research: strong LLM judges (GPT-4) reached over 80% agreement with human preferences, similar to human-human agreement. Known biases are position, verbosity and self-enhancement — [Zheng et al. 2023 "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena", arXiv 2306.05685](https://arxiv.org/abs/2306.05685) [canonical]
- Eugene Yan: evals are the first of his seven patterns and the differentiator for serious teams — [LLM patterns](https://eugeneyan.com/writing/llm-patterns/) [verified]
- Benchmarks: MMLU (knowledge, multiple choice), GSM8K (grade-school math), HumanEval (code), SWE-bench (real GitHub issues), LMArena/Chatbot Arena (crowd pairwise Elo). Caveats are training-data contamination and saturation. Chip Huyen's *AI Engineering* devotes chapters to evaluation methodology and evaluating AI systems — [AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) [verified, book]; [LMArena](https://lmarena.ai) [canonical]
- Golden dataset: curated inputs with expected outputs or grading criteria, versioned like code, grown from production failures, and covering edge cases and adversarial inputs — [AI Evals FAQ](https://hamel.dev/blog/posts/evals-faq/) [verified]
- RAG-specific eval: see section 6 (recall@k, faithfulness, RAGAS).

Interview follow-ups:
- Offline vs online: offline = fixed golden set, run in CI on every prompt/model change (regression testing). Online = production signals such as thumbs up/down, task completion, A/B tests, guardrail trigger rates, and sampled traces scored by judges. You need both — [Yan, LLM patterns (user feedback pattern)](https://eugeneyan.com/writing/llm-patterns/) [verified]
- Reference-based vs reference-free: compare to a gold answer (exact match, BLEU/ROUGE, semantic similarity), or judge quality without one (faithfulness to context, rubric scoring).
- Pairwise vs pointwise judging: pairwise (A vs B) is more reliable for comparisons, but you must swap positions to cancel position bias — [Zheng et al.](https://arxiv.org/abs/2306.05685)
- Why not just public benchmarks: they don't reflect your data, task or failure modes, and they may be contaminated.

Best sources:
1. Hamel Husain & Shreya Shankar, "AI Evals FAQ" (free; PDF dated 2025-07-31). They also run a paid Maven course — [hamel.dev/blog/posts/evals-faq](https://hamel.dev/blog/posts/evals-faq/) [verified]
2. Eugene Yan, LLM patterns (evals section) and his posts on LLM-evaluators (free) — [eugeneyan.com](https://eugeneyan.com/writing/llm-patterns/) [verified]
3. Chip Huyen, *AI Engineering*, evaluation chapters (paid) — [O'Reilly](https://www.oreilly.com/library/view/ai-engineering/9781098166298/)
4. Zheng et al. MT-Bench / LLM-as-judge paper (free) — [arXiv 2306.05685](https://arxiv.org/abs/2306.05685)
5. Pragmatic Engineer, "A pragmatic guide to LLM evals" with Hamel Husain (partly paywalled) — [newsletter.pragmaticengineer.com/p/evals](https://newsletter.pragmaticengineer.com/p/evals) [verified]
6. DeepLearning.AI "Building and Evaluating Advanced RAG" / evaluation short courses (free) — [short courses](https://deeplearning.ai/short-courses/) [verified]

### Inferences
- Evals map directly onto DE data-quality thinking: a golden dataset is a test fixture, judges are data-quality checks, online eval is observability. DE Academy can frame LLM evals as "dbt tests for AI".

### Gaps
- I didn't verify which public benchmarks are considered current/unsaturated in late 2026 (MMLU and GSM8K are widely regarded as saturated for frontier models). Avoid quoting leaderboard numbers.

---

## Suggested learning order for DE Academy (synthesis)
1. Tokenization (Karpathy tokenizer video + tiktokenizer) → 2. Transformers (3Blue1Brown → Alammar → Karpathy "Let's build GPT") → 3. Training pipeline overview (Karpathy "Deep Dive into LLMs" + HF course fine-tuning) → 4. Inference concepts (Huyen ch. inference; vLLM) → 5. Prompting and the prompt/RAG/fine-tune decision (Anthropic/OpenAI docs) → 6. RAG deep module (Contextual Retrieval, Pinecone Faiss series, pgvector, DeepLearning.AI RAG course, RAGAS) → 7. Agents and MCP (Building effective agents, MCP spec, DL.AI MCP course) → 8. Evals (Husain/Shankar FAQ, Yan). The one paid book worth recommending as a spine is Chip Huyen's *AI Engineering*. Everything else in the core path is free.
