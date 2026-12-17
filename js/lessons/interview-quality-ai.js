/* Interview tab: Quality and AI. Trick questions from docs/lesson-audit.md; comparison tables arrive with each lesson's Phase 3 upgrade.
   Trick questions are FSRS cards keyed by position: append new ones, never reorder or delete. */
DE_INTERVIEW({
  'data-quality': {
    tricks: [
      { q: 'Test vs monitor?', a: 'Tests catch the failures you predicted and wrote rules for; monitors catch the ones you didn\'t.' },
      { q: 'Every row passes every rule, but revenue is down 90%. Which check catches it?', a: 'A volume or distribution monitor.' },
      { q: 'Who should own a data contract?', a: 'The producing team, enforced in their CI before a change ships.' }
    ]
  },
  'governance-security': {
    tricks: [
      { q: 'Is a SHA-256 hash of an email anonymous?', a: 'No. Anyone with a list of emails can hash them and match. It is pseudonymous at best; use HMAC with a secret key or tokenization.' },
      { q: 'How do you delete a customer from Kafka for privacy rules?', a: 'A compacted topic plus a tombstone, short retention, or crypto-shredding (delete the per-customer key).' },
      { q: 'Masking vs tokenization?', a: 'Masking hides the value when it is read; tokenization replaces it with a token that can be reversed only through a vault.' }
    ]
  },
  'mcp-ai': {
    tricks: [
      { q: 'Does the MCP 2026-07-28 spec still have sessions?', a: 'No. The core is stateless: each request carries its protocol version and capabilities in `_meta`.' },
      { q: 'Tool calling vs MCP?', a: 'Tool calling is how a model asks to call a function; MCP is the protocol that serves those tools from any system to any host.' },
      { q: 'How do you stop prompt injection hidden in table data?', a: 'Data never grants permissions: least-privilege credentials, and human approval for writes.' },
      { q: 'Workflow vs agent?', a: 'A workflow follows code paths you defined; an agent lets the model choose its next step. Start with the simplest one that works.' }
    ]
  },
  'ai-workflow': {
    tricks: [
      { q: 'Does temperature 0 make an LLM deterministic?', a: 'Mostly, but it is not guaranteed. Validate outputs against a schema.' },
      { q: 'When is an LLM the wrong tool in a pipeline?', a: 'When a deterministic rule or SQL can do the job.' },
      { q: 'Who owns AI-written SQL in production?', a: 'You do. Review and tests decide whether it ships.' }
    ]
  },
  'ai-data-pipelines': {
    tricks: [
      { q: 'Vector search can\'t find error code E-4012. Why?', a: 'Embeddings blur exact tokens. Add BM25 keyword search (hybrid retrieval).' },
      { q: 'Where do you enforce document permissions in RAG?', a: 'In the retrieval filter, never in the prompt.' },
      { q: 'You switched embedding models. Can old and new vectors share one index?', a: 'No. Re-embed everything into a new index, then swap over.' }
    ]
  }
});
