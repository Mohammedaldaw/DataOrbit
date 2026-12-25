/* Module 06 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'data-quality': {
    knob: {
      label: { en: 'What the gate sees' },
      from: 7,
      options: [
        { label: { en: 'Orders came twice' }, caption: { en: 'Stop: the boss keeps yesterday\'s number.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Three bad rows' }, caption: { en: 'Put them on the side and let the good ones through.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'Too few orders' }, caption: { en: 'Every row is perfect, so compare with last Tuesday.' }, play: [[5, 0], [6, 0]] }
      ]
    },
    sources: [
      { title: 'Reis & Housley: Fundamentals of Data Engineering (O\'Reilly 2022), undercurrents chapters', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'dbt docs: data tests', kind: 'docs' }
    ]
  },

  'governance-security': {
    knob: {
      label: { en: 'Who is asking' },
      from: 7,
      options: [
        { label: { en: 'Everybody sees everything' }, caption: { en: 'Phone numbers and IDs, on the first day.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'An analyst' }, caption: { en: 'The phone is stars.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Support' }, caption: { en: 'The same table, with the real number.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'The Jeddah team' }, caption: { en: 'Only the rows from Jeddah.' }, play: [[4, 0], [5, 0]] }
      ]
    },
    sources: [
      { title: 'Reis & Housley: Fundamentals of Data Engineering (O\'Reilly 2022), security and data management undercurrents', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'NIST AI Risk Management Framework 1.0 and Generative AI Profile (NIST-AI-600-1, 2024)', url: 'https://www.nist.gov/itl/ai-risk-management-framework', kind: 'spec' }
    ]
  },

  'mcp-ai': {
    knob: {
      label: { en: 'What it may do' },
      from: 7,
      options: [
        { label: { en: 'No access' }, caption: { en: 'It can\'t see your data, so it guesses.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'Three small servers' }, caption: { en: 'Jobs, data and code, each with a list of what it can do.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'A person decides' }, caption: { en: 'It sends the fix, and somebody presses the button.' }, play: [[6, 0], [7, 0]] },
        { label: { en: 'An order hidden in the data' }, caption: { en: 'It stays text.' }, play: [[7, 0], [8, 0]] }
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
      label: { en: 'How you ask' },
      from: 8,
      options: [
        { label: { en: 'Just ask' }, caption: { en: 'It never saw your tables, and every order is counted twice.' }, play: [[0, 0], [2, 0]] },
        { label: { en: 'Show it first' }, caption: { en: 'Real tables, your rules and one good example.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'Let tests decide' }, caption: { en: 'Is every order there once? Does the total match?' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'Read it yourself' }, caption: { en: 'Twenty minutes, and the number is right.' }, play: [[5, 0], [6, 0]] }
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
      label: { en: 'What the bot gets' },
      from: 8,
      options: [
        { label: { en: 'Nothing' }, caption: { en: 'It just sounded sure: a full refund.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'The three closest pieces' }, caption: { en: 'The real rule: the delivery fee comes back.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'A changed rule' }, caption: { en: 'Cut the page again and replace the old pieces.' }, play: [[7, 0], [8, 0]] }
      ]
    },
    sources: [
      { title: 'Chip Huyen: AI Engineering (O\'Reilly 2025), RAG chapter', url: 'https://huyenchip.com/books/', kind: 'book' },
      { title: 'Sculley et al.: Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)', url: 'https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems', kind: 'paper' },
      { title: 'OWASP Top 10 for LLM Applications 2025', url: 'https://genai.owasp.org/llm-top-10/', kind: 'spec' }
    ]
  }
});
