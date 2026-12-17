/* Module 06 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'data-quality': {
    knob: {
      label: { en: 'When the uniqueness check fails' },
      from: 3,
      start: 0,
      options: [
        { label: { en: 'Block (error)' }, caption: { en: 'Nothing reaches gold, so the CFO keeps yesterday\'s correct numbers while the team fixes the load.' },
          do: [{ hide: ['quar', 'eq'] }, { show: ['alert', 'ea'] }, { state: 'chk', s: 'err' }, { state: 'gold', s: 'warn' },
            { flow: 'ea', tone: 'err', label: 'uniqueness failed' },
            { metric: 'pub', v: { en: 'blocked' }, tone: 'err' }, { metric: 'trust', v: { en: 'protected' }, tone: 'ok' }] },
        { label: { en: 'Warn only' }, caption: { en: 'All rows publish with a note to the team; 214 duplicate orders inflate the CFO\'s revenue.' },
          do: [{ hide: ['quar', 'eq'] }, { show: ['alert', 'ea'] }, { state: 'chk', s: 'warn' }, { state: 'gold', s: 'err' },
            { flow: 'ea', tone: 'err', label: 'warning: 214 dupes' }, { flow: 'e3', tone: 'err', label: 'all rows', delay: 700 },
            { metric: 'pub', v: { en: 'yes (with dupes)' }, tone: 'warn' }, { metric: 'trust', v: { en: 'at risk' }, tone: 'err' }] },
        { label: { en: 'Quarantine' }, caption: { en: '214 bad rows go aside with their reason; clean rows publish and the team is alerted.' },
          do: [{ show: ['quar', 'eq', 'alert', 'ea'] }, { state: 'chk', s: 'ok' }, { state: 'gold', s: 'ok' },
            { flow: 'eq', tone: 'err', label: '214 dupes' }, { flow: 'e3', label: 'clean rows', delay: 700 },
            { metric: 'pub', v: { en: 'yes (clean)' }, tone: 'ok' }, { metric: 'trust', v: { en: 'high' }, tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Reis & Housley: Fundamentals of Data Engineering (O\'Reilly 2022), undercurrents chapters', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'dbt docs: data tests', kind: 'docs' }
    ]
  },

  'governance-security': {
    knob: {
      label: { en: 'Who runs the query' },
      from: 3,
      start: 1,
      options: [
        { label: { en: 'No policies' }, caption: { en: 'Without tags and policies, select star returns every phone and national ID to anyone.' },
          do: [{ show: ['direct'] }, { state: 'pol', s: '' }, { flow: 'direct', tone: 'err', label: 'SELECT *' },
            { rows: 'tV', set: [{ c: ['Sara A.', '0551112233', '1098765432', 'Riyadh'], t: 'bad' }, { c: ['Omar K.', '0559001100', '1023344556', 'Jeddah'], t: 'bad' }] },
            { metric: 'access', v: { en: 'everyone' }, tone: 'err' }] },
        { label: { en: 'Analyst' }, caption: { en: 'The masking policy on the PII tag stars the phone and hides the national ID.' },
          do: [{ hide: ['direct'] }, { state: 'pol', s: 'ok' }, { flow: 'p2', tone: 'ok', label: 'masked' },
            { rows: 'tV', set: [{ c: ['Sara A.', '055*****33', '••••••••••', 'Riyadh'], t: 'new' }, { c: ['Omar K.', '055*****00', '••••••••••', 'Jeddah'], t: 'new' }] },
            { metric: 'access', v: { en: 'support only' }, tone: 'ok' }] },
        { label: { en: 'Riyadh analyst' }, caption: { en: 'A row policy adds city = Riyadh, so Omar\'s Jeddah row disappears, still masked.' },
          do: [{ hide: ['direct'] }, { state: 'pol', s: 'ok' }, { flow: 'p2', tone: 'ok', label: "city = 'Riyadh'" },
            { rows: 'tV', set: [{ c: ['Sara A.', '055*****33', '••••••••••', 'Riyadh'], t: 'new' }] },
            { metric: 'access', v: { en: 'support only' }, tone: 'ok' }] },
        { label: { en: 'Support agent' }, caption: { en: 'Support needs the real phone to call about late orders; the national ID stays hidden.' },
          do: [{ hide: ['direct'] }, { state: 'pol', s: 'ok' }, { flow: 'p3', tone: 'ok', label: 'full phone' },
            { rows: 'tV', set: [{ c: ['Sara A.', '0551112233', '••••••••••', 'Riyadh'], t: 'new' }, { c: ['Omar K.', '0559001100', '••••••••••', 'Jeddah'], t: 'new' }] },
            { metric: 'access', v: { en: 'support only' }, tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Reis & Housley: Fundamentals of Data Engineering (O\'Reilly 2022), security and data management undercurrents', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'NIST AI Risk Management Framework 1.0 and Generative AI Profile (NIST-AI-600-1, 2024)', url: 'https://www.nist.gov/itl/ai-risk-management-framework', kind: 'spec' }
    ]
  },

  'mcp-ai': {
    knob: {
      label: { en: 'Agent credentials' },
      from: 4,
      start: 1,
      options: [
        { label: { en: 'Read-only' }, caption: { en: 'It can query and read logs, but a person has to open the fix themselves.' },
          do: [{ state: 'gh', s: '' }, { flow: 'cW', tone: 'read', label: 'run_query (read)' },
            { note: 'mW', text: { en: 'read-only · PII masked · row limits' } },
            { metric: 'perm', v: { en: 'read-only' }, tone: 'ok' }] },
        { label: { en: 'Read + draft PR' }, caption: { en: 'It reads what it needs and opens a draft PR; review and CI decide the merge.' },
          do: [{ state: 'gh', s: 'ok' }, { flow: 'cG', tone: 'ok', label: 'draft PR' }, { flow: 'q', reverse: true, tone: 'ok', label: 'review + merge', delay: 800 },
            { note: 'mW', text: { en: 'read-only · PII masked · limits · audit log' } },
            { metric: 'perm', v: { en: 'least privilege' }, tone: 'ok' }] },
        { label: { en: 'Admin' }, caption: { en: 'One injected line in a log could now drop tables or deploy: OWASP calls this excessive agency.' },
          do: [{ state: 'gh', s: 'warn' }, { flow: 'sW', tone: 'err', label: 'write / drop / deploy' },
            { note: 'mW', text: { en: 'admin role · no approval step' } },
            { metric: 'perm', v: { en: 'admin' }, tone: 'err' }] }
      ]
    },
    sources: [
      { title: 'Model Context Protocol specification (revision 2026-07-28)', url: 'https://modelcontextprotocol.io/specification/latest', kind: 'spec' },
      { title: 'OWASP Top 10 for LLM Applications 2025', url: 'https://genai.owasp.org/llm-top-10/', kind: 'spec' },
      { title: 'NIST AI Risk Management Framework 1.0 and Generative AI Profile (NIST-AI-600-1, 2024)', url: 'https://www.nist.gov/itl/ai-risk-management-framework', kind: 'spec' }
    ]
  },

  'ai-workflow': {
    knob: {
      label: { en: 'What you give the AI' },
      from: 1,
      start: 2,
      options: [
        { label: { en: 'Prompt only' }, caption: { en: 'It guesses columns and the payments join, ships in 2 minutes, and revenue doubles.' },
          do: [{ hide: ['ctx', 'c', 'tests', 't', 'rev', 'r', 'p'] }, { show: ['direct'] }, { state: 'prod', s: 'err' },
            { flow: 'direct', tone: 'err', label: 'paste & ship' },
            { rows: 'tP', set: [['"write a pipeline for orders"']] },
            { metric: 'speed', v: '2 min', tone: 'ok' }, { metric: 'right', v: { en: 'no: revenue ×2' }, tone: 'err' }] },
        { label: { en: '+ real context' }, caption: { en: 'Invented columns go away, but with no plan or tests the payments join can still double revenue.' },
          do: [{ hide: ['tests', 't', 'rev', 'r', 'p'] }, { show: ['ctx', 'c', 'direct'] }, { state: 'prod', s: 'warn' },
            { flow: 'c', tone: 'read', label: 'schemas + conventions' }, { flow: 'direct', tone: 'err', label: 'paste & ship', delay: 700 },
            { rows: 'tP', set: [['real schemas (via MCP / dbt project)'], ['CLAUDE.md: naming, layers, rules'], ['an existing model as an example']] },
            { metric: 'speed', v: { en: 'about 5 min' }, tone: 'ok' }, { metric: 'right', v: { en: 'columns ok, grain unchecked' }, tone: 'warn' }] },
        { label: { en: '+ plan, tests, review' }, caption: { en: 'Tests and review catch the fan-out; about 25 minutes, and revenue matches the source.' },
          do: [{ hide: ['direct'] }, { show: ['ctx', 'c', 'tests', 't', 'rev', 'r', 'p'] }, { state: 'tests', s: 'ok' }, { state: 'prod', s: 'ok' },
            { flow: 't', label: 'dbt build' }, { flow: 'p', tone: 'ok', delay: 700 },
            { rows: 'tP', set: [['real schemas (via MCP / dbt project)'], ['CLAUDE.md: naming, layers, rules'], ['a plan first, one model at a time'], ['dbt tests + reconciliation']] },
            { metric: 'speed', v: '25 min', tone: 'ok' }, { metric: 'right', v: { en: 'yes' }, tone: 'ok' }] }
      ]
    },
    sources: [
      { title: 'Anthropic: Building effective agents (Dec 2024)', url: 'https://www.anthropic.com/engineering/building-effective-agents', kind: 'docs' },
      { title: 'Chip Huyen: AI Engineering (O\'Reilly 2025)', url: 'https://huyenchip.com/books/', kind: 'book' },
      { title: 'OWASP Top 10 for LLM Applications 2025', url: 'https://genai.owasp.org/llm-top-10/', kind: 'spec' }
    ]
  },

  'ai-data-pipelines': {
    knob: {
      label: { en: 'Chunk size' },
      from: 3,
      start: 1,
      options: [
        { label: { en: '~50 words' }, caption: { en: 'About 8 times more chunks; the 45-minute rule gets split from its refund, so answers lose context.' },
          do: [{ note: 'prep', text: { en: '~50 words · headings lost' } },
            { rows: 'tR', set: [{ c: ['refund-policy.md', 'Late > 45 min:', '…'], t: 'bad' }, ['refund-policy.md', 'delivery fee refunded…', '…'], ['help/late-orders', 'How to request…', '…']] },
            { metric: 'chunks', v: { en: 'about 67,000' }, tone: 'warn' }, { metric: 'answer', v: { en: 'fragments, context lost' }, tone: 'warn' }] },
        { label: { en: '~400 words' }, caption: { en: 'Each chunk holds one rule with its heading; the refund rule comes back whole.' },
          do: [{ note: 'prep', text: { en: '~400 words · 50-word overlap · keep heading' } },
            { rows: 'tR', set: [{ c: ['refund-policy.md', 'Late > 45 min: delivery fee refunded…', '0.89'], t: 'new' }, ['help/late-orders', 'How to request compensation…', '0.81'], ['ticket #5521', 'Resolved: fee credited to wallet', '0.77']] },
            { metric: 'chunks', v: '8,400', tone: 'ok' }, { metric: 'answer', v: { en: 'grounded + cited' }, tone: 'ok' }] },
        { label: { en: 'Whole article' }, caption: { en: 'About one chunk per article; the refund rule is buried among other topics, so search gets vague.' },
          do: [{ note: 'prep', text: { en: 'one chunk per article' } },
            { rows: 'tR', set: [{ c: ['refund-policy.md', 'Refunds, returns, payments, wallet… (whole page)', '…'], t: 'bad' }, ['help/late-orders', 'Late orders, tracking, drivers… (whole page)', '…']] },
            { metric: 'chunks', v: { en: 'about 1,200 + tickets' }, tone: 'warn' }, { metric: 'answer', v: { en: 'vague' }, tone: 'warn' }] }
      ]
    },
    sources: [
      { title: 'Chip Huyen: AI Engineering (O\'Reilly 2025), RAG chapter', url: 'https://huyenchip.com/books/', kind: 'book' },
      { title: 'Sculley et al.: Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)', url: 'https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems', kind: 'paper' },
      { title: 'OWASP Top 10 for LLM Applications 2025', url: 'https://genai.owasp.org/llm-top-10/', kind: 'spec' }
    ]
  }
});
